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
    & git.exe status --short --branch
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) { exit $exitCode }
    Write-Host 'Resumo de alteracoes nao preparadas:'
    & git.exe --no-pager diff --stat
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) { exit $exitCode }
    Write-Host 'Resumo de alteracoes preparadas:'
    & git.exe --no-pager diff --cached --stat
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) { exit $exitCode }
    # diff --check can include source lines; suppress them to protect local secrets.
    # Allow native stderr warnings in Windows PowerShell 5.1.
    $previousPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $null = & git.exe --no-pager diff --check 2>$null
    } finally {
        $ErrorActionPreference = $previousPreference
    }
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) {
        Write-Host 'Falha no diff --check. Revise manualmente as alteracoes nao preparadas.'
        exit $exitCode
    }
    # Allow native stderr warnings in Windows PowerShell 5.1.
    $previousPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $null = & git.exe --no-pager diff --cached --check 2>$null
    } finally {
        $ErrorActionPreference = $previousPreference
    }
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) {
        Write-Host 'Falha no diff --cached --check. Revise manualmente as alteracoes preparadas.'
        exit $exitCode
    }
    & git.exe --no-pager log -5 --oneline
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) { exit $exitCode }
    Write-Host 'Revisao Git concluida. Build e testes NAO foram executados por esta rotina.'
    Write-Host 'Revise manualmente docs/desenvolvimento/STATUS_ATUAL.md e HISTORICO_DESENVOLVIMENTO.md.'
    Write-Host 'Arquivos nao rastreados aparecem no status, mas nao entram no diff.'
    Write-Host 'Selecao de arquivos, commits, push e atualizacao do Trello continuam manuais.'

    $exitCode = 0
} catch {
    # Do not echo exception details: external tools/configuration can contain secrets.
    Write-Host 'Falha ao executar a rotina. Confira os pre-requisitos no scripts/README.md.'
    $exitCode = 1
} finally {
    if ($entered) { Pop-Location }
}
exit $exitCode
