$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$conf = Get-Content -Raw -LiteralPath (Join-Path $root 'src-tauri/tauri.conf.json') | ConvertFrom-Json
$version = [string]$conf.version
$exe = Join-Path $root 'src-tauri/target/release/clipmate.exe'

if (-not (Test-Path -LiteralPath $exe)) {
    Write-Host 'Release exe not found, building it first...'
    Push-Location (Join-Path $root 'src-tauri')
    try {
        npx tauri build
    } finally {
        Pop-Location
    }
}

$staging = Join-Path $env:TEMP ('clipmate-portable-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $staging | Out-Null

try {
    Copy-Item -LiteralPath $exe -Destination (Join-Path $staging 'clipmate.exe')
    Set-Content -LiteralPath (Join-Path $staging 'portable.txt') -Value 'ClipMate portable mode. Keep this file next to clipmate.exe.' -Encoding ascii

    $readme = @'
ClipMate Portable

RU: Распакуйте архив в любую папку и запустите clipmate.exe. Установка не требуется.
Данные хранятся в папке clipmate-data рядом с исполняемым файлом.
Чтобы перенести историю из установленной версии, скопируйте содержимое
%APPDATA%\clipmate\ в папку clipmate-data.

EN: Unpack the archive anywhere and run clipmate.exe. No installation is needed.
Data is stored in the clipmate-data folder next to the executable.
To move history from an installed copy, copy the contents of
%APPDATA%\clipmate\ into clipmate-data.
'@
    [IO.File]::WriteAllText((Join-Path $staging 'README.txt'), $readme, (New-Object Text.UTF8Encoding($false)))

    $bundleDir = Join-Path $root 'src-tauri/target/release/bundle'
    New-Item -ItemType Directory -Path $bundleDir -Force | Out-Null
    $zip = Join-Path $bundleDir "ClipMate_${version}_x64-portable.zip"
    if (Test-Path -LiteralPath $zip) {
        Remove-Item -LiteralPath $zip -Force
    }
    Compress-Archive -Path (Join-Path $staging '*') -DestinationPath $zip -CompressionLevel Optimal
    Write-Host $zip
} finally {
    Remove-Item -Recurse -Force -LiteralPath $staging
}
