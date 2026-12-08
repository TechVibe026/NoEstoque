#requires -Version 5.1
[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
# Keep native exit codes available in PowerShell 7 as well as Windows PowerShell.
$PSNativeCommandUseErrorActionPreference = $false
$exitCode = 1
$entered = $false

try {
    $root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
    foreach ($command in @('node.exe', 'npm.cmd')) {
        if (-not (Get-Command $command -CommandType Application -ErrorAction SilentlyContinue)) {
            Write-Host "Pre-requisito ausente: $command."
            exit 1
        }
    }
    $frontend = Join-Path $root 'frontend'
    if (-not (Test-Path -LiteralPath (Join-Path $frontend 'package.json') -PathType Leaf)) {
        Write-Host 'Nao foi encontrado frontend/package.json.'
        exit 1
    }
    if (-not (Test-Path -LiteralPath (Join-Path $frontend 'node_modules/.bin/ng.cmd') -PathType Leaf)) {
        Write-Host 'Dependencias do frontend ausentes. Revise a instalacao manual descrita no README.'
        exit 1
    }
    $package = Get-Content -LiteralPath (Join-Path $frontend 'package.json') -Raw | ConvertFrom-Json
    foreach ($name in @('start')) {
        if (-not $package.scripts.$name) {
            Write-Host "Script npm ausente: $name."
            exit 1
        }
    }
    Push-Location -LiteralPath $frontend
    $entered = $true
    Write-Host 'Iniciando frontend. Use Ctrl+C para encerrar.'
    & npm.cmd start
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) { exit $exitCode }

    $exitCode = 0
} catch {
    # Do not echo exception details: external tools/configuration can contain secrets.
    Write-Host 'Falha ao executar a rotina. Confira os pre-requisitos no scripts/README.md.'
    $exitCode = 1
} finally {
    if ($entered) { Pop-Location }
}
exit $exitCode
