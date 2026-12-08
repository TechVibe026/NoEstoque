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
    $backend = Join-Path $root 'backend'
    foreach ($relative in @('pom.xml', 'mvnw.cmd', '.mvn/wrapper/maven-wrapper.properties')) {
        if (-not (Test-Path -LiteralPath (Join-Path $backend $relative) -PathType Leaf)) {
            Write-Host "Pre-requisito ausente em backend: $relative."
            exit 1
        }
    }
    if (-not (Get-Command powershell.exe -CommandType Application -ErrorAction SilentlyContinue)) {
        Write-Host 'O Maven Wrapper deste projeto requer Windows PowerShell.'
        exit 1
    }
    if ($env:JAVA_HOME) {
        foreach ($binary in @('bin/java.exe', 'bin/javac.exe')) {
            if (-not (Test-Path -LiteralPath (Join-Path $env:JAVA_HOME $binary) -PathType Leaf)) {
                Write-Host 'JAVA_HOME deve apontar para um JDK valido (Java 21 ou superior).'
                exit 1
            }
        }
    } else {
        foreach ($command in @('java.exe', 'javac.exe')) {
            if (-not (Get-Command $command -CommandType Application -ErrorAction SilentlyContinue)) {
                Write-Host "Pre-requisito ausente: $command. Configure um JDK 21 ou superior."
                exit 1
            }
        }
    }
    Push-Location -LiteralPath $backend
    $entered = $true
    Write-Host 'Backend: Maven Wrapper verify (inclui testes; sem clean).'
    & '.\mvnw.cmd' --batch-mode --no-transfer-progress verify
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) { exit $exitCode }
    Write-Host 'Validacao do backend aprovada.'

    $exitCode = 0
} catch {
    # Do not echo exception details: external tools/configuration can contain secrets.
    Write-Host 'Falha ao executar a rotina. Confira os pre-requisitos no scripts/README.md.'
    $exitCode = 1
} finally {
    if ($entered) { Pop-Location }
}
exit $exitCode
