<# :
@echo off
setlocal
set "TS_INSTALLER=%~f0"
powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -Command "& ([scriptblock]::Create([IO.File]::ReadAllText($env:TS_INSTALLER))) %*"
exit /b %errorlevel%
#>
param([switch]$Uninstall)
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false)
$dir = Join-Path $env:LOCALAPPDATA 'TranslateSwitch'
$key = 'HKCU:\Software\Google\Chrome\NativeMessagingHosts\com.translateswitch.cli'
$stage = $null
try {
    if ($Uninstall) {
        if (Test-Path -LiteralPath $key) { Remove-Item -LiteralPath $key -Recurse -Force }
        if (Test-Path -LiteralPath $dir) { Remove-Item -LiteralPath $dir -Recurse -Force }
        Write-Output 'Translate Switch CLI host removed.'
        exit 0
    }
    $extIds = '__EXT_IDS__' | ConvertFrom-Json
    $origins = @($extIds | ForEach-Object {
        if ($_ -cnotmatch '^[a-p]{32}$') { throw 'Invalid extension ID' }
        'chrome-extension://' + $_ + '/'
    })
    if ($origins.Count -eq 0) { throw 'Missing extension ID' }
    [void][IO.Directory]::CreateDirectory((Join-Path $dir 'tmp'))
    $stage = Join-Path $dir ('tmp\install.' + [Guid]::NewGuid().ToString('N'))
    [void][IO.Directory]::CreateDirectory($stage)
    $payload = @'
__HOST_PAYLOAD__
'@
    [IO.File]::WriteAllText((Join-Path $stage 'host.ps1'), $payload, $utf8)
    Move-Item -LiteralPath (Join-Path $stage 'host.ps1') -Destination (Join-Path $dir 'host.ps1') -Force
    [IO.File]::WriteAllText((Join-Path $dir 'host.bat'), "@echo off`r`npowershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File `"%~dp0host.ps1`"`r`n", [Text.Encoding]::ASCII)
    $paths = ''
    foreach ($name in @('claude', 'codex')) {
        $command = Get-Command ($name + '.exe'), ($name + '.cmd'), ($name + '.bat') -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
        $binary = if ($command) { $command.Source } else { '' }
        $paths += $name.ToUpperInvariant() + '=' + $binary + "`n"
    }
    [IO.File]::WriteAllText((Join-Path $dir 'cli-paths.env'), $paths, $utf8)
    if (-not (Test-Path -LiteralPath (Join-Path $dir 'host.log'))) { [IO.File]::WriteAllText((Join-Path $dir 'host.log'), '', $utf8) }
    $manifest = Join-Path $dir 'com.translateswitch.cli.json'
    $json = [ordered]@{ name = 'com.translateswitch.cli'; description = 'Translate Switch CLI host'; path = (Join-Path $dir 'host.bat'); type = 'stdio'; allowed_origins = $origins } | ConvertTo-Json -Compress
    [IO.File]::WriteAllText((Join-Path $stage 'manifest.json'), $json, $utf8)
    Move-Item -LiteralPath (Join-Path $stage 'manifest.json') -Destination $manifest -Force
    [void](New-Item -Path $key -Force)
    Set-Item -LiteralPath $key -Value $manifest

    # Binary streams; keep stdin open until the complete probe response arrives.
    $psi = New-Object Diagnostics.ProcessStartInfo
    $psi.FileName = 'powershell.exe'
    $psi.Arguments = '-NoProfile -NonInteractive -ExecutionPolicy Bypass -File "' + (Join-Path $dir 'host.ps1') + '"'
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.RedirectStandardInput = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $probe = New-Object Diagnostics.Process
    $probe.StartInfo = $psi
    [void]$probe.Start()
    $errors = $probe.StandardError.ReadToEndAsync()
    $body = $utf8.GetBytes('{"engine":"probe","timeoutSec":60}')
    $header = [BitConverter]::GetBytes([uint32]$body.Length)
    $probe.StandardInput.BaseStream.Write($header, 0, 4)
    $probe.StandardInput.BaseStream.Write($body, 0, $body.Length)
    $probe.StandardInput.BaseStream.Flush()
    $response = New-Object IO.MemoryStream
    $probe.StandardOutput.BaseStream.CopyTo($response)
    $probe.StandardInput.Close()
    $probe.WaitForExit()
    $bytes = $response.ToArray()
    $probe.Dispose(); $response.Dispose()
    if ($bytes.Length -lt 4 -or [BitConverter]::ToUInt32($bytes, 0) -ne $bytes.Length - 4) { throw 'Probe failed' }
    $message = $utf8.GetString($bytes, 4, $bytes.Length - 4) | ConvertFrom-Json
    if (-not $message.ok -or -not $message.infoB64) { throw 'Probe failed' }
    Write-Output 'Translate Switch CLI host installed (Chrome).'
    Write-Output ($utf8.GetString([Convert]::FromBase64String($message.infoB64)))
} catch {
    if ($Uninstall) {
        Write-Output 'Translate Switch removal failed.'
    } else {
        Write-Output 'Translate Switch installation failed.'
    }
    exit 1
} finally {
    if ($stage -and (Test-Path -LiteralPath $stage)) { Remove-Item -LiteralPath $stage -Recurse -Force }
}
