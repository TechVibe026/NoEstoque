#requires -Version 5.1
[CmdletBinding()]
param([switch]$Fetch)

$ErrorActionPreference = 'Stop'
# Keep native exit codes available in PowerShell 7 as well as Windows PowerShell.
$PSNativeCommandUseErrorActionPreference = $false
$exitCode = 1
$entered = $false

try {
    $root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
    if (-not (Get-Command git.exe -CommandType Application -ErrorAction SilentlyContinue)) {
        Write-Host 'Pre-requisito ausente: Git.'
        exit 1
    }
    if (-not (Test-Path -LiteralPath (Join-Path $root '.git'))) {
        Write-Host 'A pasta scripts deve estar na raiz do repositorio Git.'
        exit 1
    }
    Push-Location -LiteralPath $root
    $entered = $true
    $gitRoot = & git.exe rev-parse --show-toplevel 2>$null
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) { exit $exitCode }
    if ([IO.Path]::GetFullPath($gitRoot) -ne $root) {
        Write-Host 'A raiz Git nao corresponde a pasta pai de scripts.'
        exit 1
    }
    Write-Host "Raiz: $root"
    & git.exe branch --show-current
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) { exit $exitCode }
    if ($Fetch) {
        Write-Host 'Atualizando somente referencias remotas de origin (fetch).'
        & git.exe fetch origin
        $exitCode = $LASTEXITCODE
        if ($exitCode -ne 0) { exit $exitCode }
    } else {
        Write-Host 'Sem fetch: comparacao com o remoto usa referencias locais conhecidas.'
    }
    & git.exe status --short --branch
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) { exit $exitCode }
    & git.exe --no-pager log -5 --oneline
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
