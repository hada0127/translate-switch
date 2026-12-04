# Windows PowerShell 5.1. One binary native message per process.
$ErrorActionPreference = 'Stop'
$HOST_VERSION = '1.0.0'
$CLAUDE_MODEL = 'sonnet'
$CODEX_MODEL = 'gpt-6.2-sol' # UNVERIFIED: optimal translation model.
$TIMEOUT_SEC = 90
$VERSION_TIMEOUT_SEC = 10
$MAX_OUT = 716800
$utf8 = New-Object System.Text.UTF8Encoding($false)
$dir = $PSScriptRoot
$tmpRoot = Join-Path $dir 'tmp'
$work = $null
$script:cli = $null
$script:job = [IntPtr]::Zero
$script:disconnected = $false
$engine = '-'
$inputStream = [Console]::OpenStandardInput()
$outputStream = [Console]::OpenStandardOutput()
$script:eof = $null
$eofBuffer = New-Object byte[] 1

function Log-Result([int]$code, [string]$kind) {
    [IO.File]::AppendAllText((Join-Path $dir 'host.log'), ('{0} {1} {2} {3}' -f [DateTime]::UtcNow.ToString('yyyy-MM-ddTHH:mm:ssZ'), $engine, $code, $kind) + "`n", $utf8)
}
function Check-Disconnect {
    while ($null -ne $script:eof -and $script:eof.IsCompleted) {
        if ($script:eof.GetAwaiter().GetResult() -eq 0) { $script:disconnected = $true; return }
        $script:eof = $inputStream.ReadAsync($eofBuffer, 0, 1)
    }
}
function Send-Message($message) {
    Check-Disconnect
    if ($script:disconnected) { return }
    $body = $utf8.GetBytes(($message | ConvertTo-Json -Compress))
    $header = [BitConverter]::GetBytes([uint32]$body.Length)
    $outputStream.Write($header, 0, 4)
    $outputStream.Write($body, 0, $body.Length)
    $outputStream.Flush()
}
function Stop-Cli {
    if ($script:job -ne [IntPtr]::Zero) {
        [CliJob]::Stop($script:job)
        $script:job = [IntPtr]::Zero
    }
    if ($null -ne $script:cli) {
        $script:cli.Dispose(); $script:cli = $null
    }
}
function Cleanup {
    Stop-Cli
    if ($work -and (Test-Path -LiteralPath $work)) { Remove-Item -LiteralPath $work -Recurse -Force }
}
function Fail-Request([string]$kind, [int]$code) {
    Cleanup
    Log-Result $code $kind
    Send-Message ([ordered]@{ v = 1; ok = $false; engine = $engine; kind = $kind; code = $code })
}
function Read-Exact([int]$length) {
    $bytes = New-Object byte[] $length
    $offset = 0
    while ($offset -lt $length) {
        $count = $inputStream.Read($bytes, $offset, $length - $offset)
        if ($count -eq 0) { throw 'badFrame' }
        $offset += $count
    }
    return ,$bytes
}
function Find-Cli([string]$stored, [string]$name) {
    if ($stored -and [IO.Path]::IsPathRooted($stored) -and (Test-Path -LiteralPath $stored -PathType Leaf)) { return $stored }
    foreach ($folder in $candidateDirs) {
        foreach ($suffix in @('.exe', '.cmd', '.bat')) {
            $candidate = Join-Path $folder ($name + $suffix)
            if (Test-Path -LiteralPath $candidate -PathType Leaf) { return $candidate }
        }
    }
    return ''
}
# Windows CRT quoting preserves empty arguments and embedded JSON quotes.
function Quote-Argument([string]$value) {
    return '"' + ([regex]::Replace([regex]::Replace($value, '(\\*)"', '$1$1\"'), '(\\+)$', '$1$1')) + '"'
}
function Start-Cli([string]$binary, [string[]]$cliArgs, [string]$prompt) {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.WorkingDirectory = $work
    foreach ($key in @($psi.EnvironmentVariables.Keys)) {
        if ($key -in @('ANTHROPIC_API_KEY', 'CLAUDE_CONFIG_DIR', 'CLAUDE_CODE_PLUGIN_DIRS') -or $key -like 'CLAUDE_CODE_*' -or $key -like 'ORCA_*') { $psi.EnvironmentVariables.Remove($key) }
    }
    $psi.EnvironmentVariables['PATH'] = ($candidateDirs -join ';') + ';' + $env:PATH
    $arguments = (@($cliArgs | ForEach-Object { Quote-Argument $_ }) -join ' ')
    if ([IO.Path]::GetExtension($binary) -in @('.cmd', '.bat')) {
        $psi.FileName = "$env:SystemRoot\System32\cmd.exe"
        $psi.Arguments = '/d /s /c "' + (Quote-Argument $binary) + ' ' + $arguments + '"'
    } else {
        $psi.FileName = $binary
        $psi.Arguments = $arguments
    }
    $inputFile = Join-Path $work 'in.txt'
    [IO.File]::WriteAllText($inputFile, $prompt, $utf8)
    $script:cli = [CliJob]::Start($psi, $inputFile, (Join-Path $work 'out.raw'), (Join-Path $work 'err.txt'), [ref]$script:job)
}
function Monitor-Cli([int]$limit) {
    $timer = [Diagnostics.Stopwatch]::StartNew()
    do {
        Check-Disconnect
        if ($script:disconnected) { return 'disconnect' }
        if ($script:cli.HasExited) { return 'exited' }
        if ($timer.Elapsed.TotalSeconds -ge $limit) { return 'timeout' }
        [void]$script:cli.WaitForExit(1000)
    } while ($true)
}

try {

    [void][IO.Directory]::CreateDirectory($tmpRoot)
    Get-ChildItem -LiteralPath $tmpRoot -Force | Where-Object { $_.LastWriteTimeUtc -lt [DateTime]::UtcNow.AddHours(-1) } | Remove-Item -Recurse -Force
    $work = Join-Path $tmpRoot ('req.' + [Guid]::NewGuid().ToString('N'))
    [void][IO.Directory]::CreateDirectory($work)
    # PowerShell 5.1's built-in C# compiler also keeps temporary files here.
    $savedTemp = $env:TEMP; $savedTmp = $env:TMP
    try {
        $env:TEMP = $work; $env:TMP = $work
# A suspended root cannot spawn children before assignment. Descendants remain in
# the job after the root exits. File-backed stdio avoids inherited-pipe EOF waits.
# Win32 contract: learn.microsoft.com/windows/win32/procthread/job-objects
Add-Type -TypeDefinition @"
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;
using System.IO;
using System.ComponentModel;
public static class CliJob {
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    struct Startup {
        public int cb; public string reserved, desktop, title;
        public int x, y, width, height, charsX, charsY, fill, flags;
        public short show, reservedSize; public IntPtr reservedBytes, input, output, error;
    }
    [StructLayout(LayoutKind.Sequential)]
    struct ProcessInfo { public IntPtr process, thread; public int pid, tid; }
    [StructLayout(LayoutKind.Sequential)]
    struct Accounting {
        public long user, kernel, periodUser, periodKernel;
        public uint faults, total, active, terminated;
    }
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    static extern IntPtr CreateJobObject(IntPtr attributes, string name);
    [DllImport("kernel32.dll", SetLastError = true)]
    static extern bool AssignProcessToJobObject(IntPtr job, IntPtr process);
    [DllImport("kernel32.dll", SetLastError = true)]
    static extern bool TerminateJobObject(IntPtr job, uint code);
    [DllImport("kernel32.dll", SetLastError = true)]
    static extern bool QueryInformationJobObject(IntPtr job, int info, out Accounting data, int size, IntPtr length);
    [DllImport("kernel32.dll", SetLastError = true)]
    static extern bool QueryInformationJobObject(IntPtr job, int info, IntPtr data, int size, IntPtr length);
    [DllImport("kernel32.dll", SetLastError = true)]
    static extern IntPtr OpenProcess(uint access, bool inherit, int pid);
    [DllImport("kernel32.dll")]
    static extern uint WaitForSingleObject(IntPtr handle, uint milliseconds);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    static extern bool CreateProcess(string application, StringBuilder command, IntPtr pa, IntPtr ta,
        bool inherit, uint flags, IntPtr environment, string cwd, ref Startup startup, out ProcessInfo info);
    [DllImport("kernel32.dll", SetLastError = true)]
    static extern bool SetHandleInformation(IntPtr handle, uint mask, uint flags);
    [DllImport("kernel32.dll", SetLastError = true)]
    static extern uint ResumeThread(IntPtr thread);
    [DllImport("kernel32.dll", SetLastError = true)]
    static extern bool TerminateProcess(IntPtr process, uint code);
    [DllImport("kernel32.dll")]
    static extern bool CloseHandle(IntPtr handle);
    static void Check(bool ok) { if (!ok) throw new Win32Exception(); }
    public static Process Start(ProcessStartInfo psi, string input, string output, string error, out IntPtr job) {
        job = CreateJobObject(IntPtr.Zero, null);
        Check(job != IntPtr.Zero);
        ProcessInfo info = new ProcessInfo();
        IntPtr environment = IntPtr.Zero;
        try {
            var keys = new System.Collections.Generic.List<string>();
            foreach (string key in psi.EnvironmentVariables.Keys) keys.Add(key);
            keys.Sort(StringComparer.OrdinalIgnoreCase);
            var block = new StringBuilder();
            foreach (string key in keys) block.Append(key).Append('=').Append(psi.EnvironmentVariables[key]).Append('\0');
            block.Append('\0');
            environment = Marshal.StringToHGlobalUni(block.ToString());
            using (var stdin = File.OpenRead(input))
            using (var stdout = File.Create(output))
            using (var stderr = File.Create(error)) {
                var si = new Startup(); si.cb = Marshal.SizeOf(si); si.flags = 0x100; // STARTF_USESTDHANDLES
                si.input = stdin.SafeFileHandle.DangerousGetHandle();
                si.output = stdout.SafeFileHandle.DangerousGetHandle();
                si.error = stderr.SafeFileHandle.DangerousGetHandle();
                foreach (var handle in new [] { si.input, si.output, si.error }) Check(SetHandleInformation(handle, 1, 1));
                // CREATE_SUSPENDED | CREATE_UNICODE_ENVIRONMENT | CREATE_NO_WINDOW
                Check(CreateProcess(psi.FileName, new StringBuilder("\"" + psi.FileName + "\" " + psi.Arguments),
                    IntPtr.Zero, IntPtr.Zero, true, 0x08000404, environment, psi.WorkingDirectory, ref si, out info));
                Check(AssignProcessToJobObject(job, info.process));
                var process = Process.GetProcessById(info.pid);
                // Retain a process handle even when the root exits immediately after resume.
                var processHandle = process.Handle;
                Check(ResumeThread(info.thread) != UInt32.MaxValue);
                return process;
            }
        } catch {
            if (info.process != IntPtr.Zero) TerminateProcess(info.process, 1);
            CloseHandle(job); job = IntPtr.Zero;
            throw;
        } finally {
            if (environment != IntPtr.Zero) Marshal.FreeHGlobal(environment);
            if (info.thread != IntPtr.Zero) CloseHandle(info.thread);
            if (info.process != IntPtr.Zero) CloseHandle(info.process);
        }
    }
    // SYNCHRONIZE handles to the job's current members (JobObjectBasicProcessIdList).
    static System.Collections.Generic.List<IntPtr> OpenMembers(IntPtr job) {
        var handles = new System.Collections.Generic.List<IntPtr>();
        for (int capacity = 64; ; capacity *= 2) {
            int size = 8 + IntPtr.Size * capacity;
            IntPtr list = Marshal.AllocHGlobal(size);
            try {
                if (!QueryInformationJobObject(job, 3, list, size, IntPtr.Zero)) {
                    if (Marshal.GetLastWin32Error() == 234) continue; // ERROR_MORE_DATA
                    throw new Win32Exception();
                }
                int count = Marshal.ReadInt32(list, 4);
                for (int i = 0; i < count; i++) {
                    IntPtr process = OpenProcess(0x00100000, false, (int)Marshal.ReadIntPtr(list, 8 + IntPtr.Size * i).ToInt64());
                    if (process != IntPtr.Zero) handles.Add(process);
                }
                return handles;
            } finally { Marshal.FreeHGlobal(list); }
        }
    }
    // ActiveProcesses reaches 0 while members are still closing their handles (measured on
    // Windows 11: deleting then failed with ERROR_SHARING_VIOLATION on inherited stdio files),
    // so also wait until each member's process object is signaled.
    public static void Stop(IntPtr job) {
        var members = OpenMembers(job);
        try {
            Check(TerminateJobObject(job, 1));
            var timer = Stopwatch.StartNew();
            while (true) {
                Accounting data;
                Check(QueryInformationJobObject(job, 1, out data, Marshal.SizeOf(typeof(Accounting)), IntPtr.Zero));
                if (data.active == 0) break;
                if (timer.ElapsedMilliseconds >= 5000) throw new TimeoutException();
                System.Threading.Thread.Sleep(20);
            }
            foreach (var process in members) {
                if (WaitForSingleObject(process, (uint)Math.Max(0, 5000 - timer.ElapsedMilliseconds)) != 0) throw new TimeoutException();
            }
            CloseHandle(job);
        } finally {
            foreach (var process in members) CloseHandle(process);
        }
    }
}
"@
    } finally { $env:TEMP = $savedTemp; $env:TMP = $savedTmp }

    $header = Read-Exact 4
    $length = [BitConverter]::ToUInt32($header, 0)
    if ($length -eq 0 -or $length -gt 1048576) { Log-Result -1 'badLength'; exit 0 }
    $request = $utf8.GetString((Read-Exact $length))
    $match = [regex]::Match($request, '^\{"engine":"(claude|codex|probe)","timeoutSec":([0-9]{1,3})([,}])')
    if (-not $match.Success -or [int]$match.Groups[2].Value -eq 0) { Log-Result -1 'badRequest'; exit 0 }
    $engine = $match.Groups[1].Value
    $timeout = [Math]::Min([int]$match.Groups[2].Value, $TIMEOUT_SEC)
    $script:eof = $inputStream.ReadAsync($eofBuffer, 0, 1)
    $candidateDirs = @((Join-Path $env:USERPROFILE '.local\bin'), (Join-Path $env:APPDATA 'npm'))
    $programs = Join-Path $env:LOCALAPPDATA 'Programs'
    if (Test-Path -LiteralPath $programs) { $candidateDirs += @(Get-ChildItem -LiteralPath $programs -Directory | ForEach-Object { $_.FullName }) }
    $paths = @{ CLAUDE = ''; CODEX = '' }
    $pathsFile = Join-Path $dir 'cli-paths.env'
    if (Test-Path -LiteralPath $pathsFile) {
        foreach ($line in [IO.File]::ReadAllLines($pathsFile)) {
            if ($line -cmatch '^(CLAUDE|CODEX)=(.*)$') { $paths[$Matches[1]] = $Matches[2] }
        }
    }
    $claude = Find-Cli $paths.CLAUDE 'claude'
    $codex = Find-Cli $paths.CODEX 'codex'
    if ($engine -eq 'probe') {
        $info = "os=win32`n"
        foreach ($name in @('claude', 'codex')) {
            $binary = if ($name -eq 'claude') { $claude } else { $codex }
            $version = ''
            if ($binary) {
                Start-Cli $binary @('--version') ''
                $status = Monitor-Cli $VERSION_TIMEOUT_SEC
                if ($status -eq 'disconnect') { Log-Result -1 'disconnect'; exit 0 }
                $code = if ($script:cli.HasExited) { $script:cli.ExitCode } else { -1 }
                Stop-Cli
                if ($status -eq 'exited' -and $code -eq 0) {
                    $bytes = [IO.File]::ReadAllBytes((Join-Path $work 'out.raw'))
                    $version = $utf8.GetString($bytes, 0, [Math]::Min(1024, $bytes.Length)).Replace("`r", ' ').Replace("`n", ' ')
                    $version = $version.TrimEnd(' ')
                }
            }
            $info += "$name=$binary`n${name}Version=$version`n"
        }
        Cleanup
        Log-Result 0 'ok'
        Send-Message ([ordered]@{ v = 1; ok = $true; engine = 'probe'; host = $HOST_VERSION; infoB64 = [Convert]::ToBase64String($utf8.GetBytes($info)) })
        exit 0
    }
    $binary = if ($engine -eq 'claude') { $claude } else { $codex }
    if (-not $binary) { Fail-Request 'noCli' -1; exit 0 }
    $prompt = 'The following JSON request has a "prompt" field containing your instructions and data. Follow only that field.' + "`n" + $request + "`n"
    if ($engine -eq 'claude') {
        $cliArgs = @('-p', '--tools', '', '--setting-sources', '', '--strict-mcp-config', '--mcp-config', '{"mcpServers":{}}', '--disable-slash-commands', '--no-session-persistence', '--output-format', 'json', '--model', $CLAUDE_MODEL)
        $outFile = Join-Path $work 'out.raw'
    } else {
        $outFile = Join-Path $work 'out.txt'
        $cliArgs = @('exec', '--sandbox', 'read-only', '--skip-git-repo-check', '--ephemeral', '--ignore-user-config', '--ignore-rules', '--disable', 'code_mode_host', '--disable', 'shell_tool', '--disable', 'unified_exec', '--disable', 'apps', '--disable', 'plugins', '--disable', 'hooks', '-m', $CODEX_MODEL, '-o', $outFile, '-')
    }
    Start-Cli $binary $cliArgs $prompt
    $status = Monitor-Cli $timeout
    if ($status -eq 'disconnect') { Log-Result -1 'disconnect'; exit 0 }
    if ($status -eq 'timeout') { Fail-Request 'timeout' -1; exit 0 }
    $code = $script:cli.ExitCode
    Stop-Cli
    $loginPattern = 'not logged in|no_credential|please run /login|login required'
    if ($engine -eq 'claude') {
        $output = [IO.File]::ReadAllText($outFile)
        if ($output -match '"api_error"\s*:\s*"no_credential"' -or
            ($output -match '"is_error"\s*:\s*true' -and $output -match $loginPattern)) {
            Fail-Request 'notLoggedIn' $code; exit 0
        }
    }
    if ($code -ne 0) {
        $errorOutput = [IO.File]::ReadAllText((Join-Path $work 'err.txt'))
        $kind = if ($errorOutput -match $loginPattern -or
            ($engine -eq 'codex' -and $errorOutput -match '(^|\D)401(\D|$)|unauthorized|missing bearer or basic authentication')) { 'notLoggedIn' } else { 'cliError' }
        Fail-Request $kind $code; exit 0
    }
    if (-not (Test-Path -LiteralPath $outFile)) { Fail-Request 'cliError' $code; exit 0 }
    if ((Get-Item -LiteralPath $outFile).Length -gt $MAX_OUT) { Fail-Request 'tooLarge' $code; exit 0 }
    $b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($outFile))
    Cleanup
    Log-Result $code 'ok'
    Send-Message ([ordered]@{ v = 1; ok = $true; engine = $engine; code = $code; stdoutB64 = $b64 })
} catch {
    # Never print exception text: CLI stderr and local details stay private.
    if ($null -eq $script:eof) { Log-Result -1 'badFrame' }
    elseif (-not $script:disconnected) { Fail-Request 'cliError' -1 }
} finally {
    Cleanup
}
exit 0
