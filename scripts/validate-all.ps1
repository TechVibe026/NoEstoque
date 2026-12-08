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
    foreach ($name in @('validate-frontend.ps1', 'validate-backend.ps1')) {
        if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot $name) -PathType Leaf)) {
            Write-Host "Validador ausente: $name."
            exit 1
        }
    }
    Push-Location -LiteralPath $root
    $entered = $true
    foreach ($name in @('validate-frontend.ps1', 'validate-backend.ps1')) {
        & (Join-Path $PSScriptRoot $name)
        $exitCode = $LASTEXITCODE
        if ($exitCode -ne 0) {
            Write-Host "Validacao interrompida em $name (codigo $exitCode)."
            exit $exitCode
        }
    }
    Write-Host 'Frontend e backend aprovados nesta execucao.'

    $exitCode = 0
} catch {
    # Do not echo exception details: external tools/configuration can contain secrets.
    Write-Host 'Falha ao executar a rotina. Confira os pre-requisitos no scripts/README.md.'
    $exitCode = 1
} finally {
    if ($entered) { Pop-Location }
}
exit $exitCode
