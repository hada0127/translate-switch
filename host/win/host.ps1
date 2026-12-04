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
$script:copies = @()
$script:files = @()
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
    if ($null -ne $script:cli) {
        if (-not $script:cli.HasExited) {
            & "$env:SystemRoot\System32\taskkill.exe" /PID $script:cli.Id /T /F *> $null
        }
        $script:cli.WaitForExit()
        foreach ($copy in $script:copies) { $copy.GetAwaiter().GetResult() }
        foreach ($file in $script:files) { $file.Dispose() }
        $script:copies = @(); $script:files = @()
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
    $psi.RedirectStandardInput = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.StandardInputEncoding = $utf8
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
    $script:cli = New-Object System.Diagnostics.Process
    $script:cli.StartInfo = $psi
    [void]$script:cli.Start()
    $script:files = @([IO.File]::Create((Join-Path $work 'out.raw')), [IO.File]::Create((Join-Path $work 'err.txt')))
    $script:copies = @($script:cli.StandardOutput.BaseStream.CopyToAsync($script:files[0]), $script:cli.StandardError.BaseStream.CopyToAsync($script:files[1]))
    $script:write = $script:cli.StandardInput.WriteAsync($prompt)
    $script:inputClosed = $false
}
function Monitor-Cli([int]$limit) {
    $timer = [Diagnostics.Stopwatch]::StartNew()
    do {
        Check-Disconnect
        if ($script:disconnected) { return 'disconnect' }
        if (-not $script:inputClosed -and $script:write.IsCompleted) {
            $script:write.GetAwaiter().GetResult()
            $script:cli.StandardInput.Close()
            $script:inputClosed = $true
        }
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
        $info = "os=win`n"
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
    if ($code -ne 0) {
        $kind = if ([IO.File]::ReadAllText((Join-Path $work 'err.txt')) -match 'not logged in|no_credential|please run /login|login required') { 'notLoggedIn' } else { 'cliError' }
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
