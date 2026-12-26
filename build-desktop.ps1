# Build from the project root after npm run build and python -m pip install pyinstaller
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
if (Test-Path -LiteralPath 'build/packager/PyInstaller') {
    $env:PYTHONPATH = (Resolve-Path -LiteralPath 'build/packager').Path
}
python -B desktop.py --verify
if ($LASTEXITCODE -ne 0) { throw 'Source application self-test failed' }
python -B -m PyInstaller --noconfirm --onefile --windowed --name Python-Circuit-0.21.0 --icon CircuitFlow.ico --add-data 'circuitflow/web:circuitflow/web' --add-data 'CircuitFlow.ico:.' --specpath . --workpath build/desktop-0210 desktop.py
if ($LASTEXITCODE -ne 0) { throw 'Application build failed' }
$check = Start-Process -FilePath (Resolve-Path -LiteralPath 'dist/Python-Circuit-0.21.0.exe').Path -WindowStyle Hidden -ArgumentList '--verify' -PassThru -Wait
if ($check.ExitCode -ne 0) { throw 'Embedded application self-test failed' }
Write-Output 'Portable application and local server verified.'
