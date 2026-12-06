# Backend NoEstoque — ambiente local

Guia do card #05: configurar PostgreSQL, fornecer a credencial somente pela sessão
e executar as migrations Flyway. Execute os comandos abaixo no PowerShell, dentro
da pasta `backend` do repositório.

## Pré-requisitos

- JDK 21 ou superior compatível com o projeto; confira com `java -version`.
- PostgreSQL 17 instalado e em execução em `localhost:5432`.
- Usuário local com permissão para criar o banco e aplicar o schema.
- Maven Wrapper incluído no repositório (`mvnw.cmd`). A primeira execução pode
  precisar de acesso à internet para baixar o Maven e as dependências.

O ambiente validado usou PostgreSQL 17.11 e Java 22.0.2, compilando para Java 21.
O usuário `postgres` deste guia é destinado ao desenvolvimento local; permissões
da aplicação em produção precisam de configuração própria.

## 1. Preparar o banco

Abra o cliente PostgreSQL. Ajuste o caminho se a instalação estiver em outro local:

```powershell
$psqlPath = 'C:\Program Files\PostgreSQL\17\bin\psql.exe'
& $psqlPath -X -h localhost -U postgres -d postgres -W
```

A senha é solicitada pelo cliente, sem ser incluída na linha de comando.
No prompt SQL, consulte os bancos existentes:

```sql
\l
```

Crie somente os bancos que ainda não existirem:

```sql
CREATE DATABASE noestoque;
CREATE DATABASE noestoque_test;
\q
```

`noestoque` é o banco de desenvolvimento; `noestoque_test` é exclusivo para
validação. Não apague bancos ou tabelas para repetir o teste. Se o banco de teste
já tiver tabelas, a execução verificará as migrations existentes; para comprovar
novamente a criação do zero, use outro banco vazio e ajuste a URL da sessão.

## 2. Preparar a configuração de exemplo

```powershell
if (-not (Test-Path -LiteralPath .\application-local.properties)) {
    Copy-Item .\application-local.properties.example .\application-local.properties
}
git check-ignore -- application-local.properties
$env:SPRING_CONFIG_ADDITIONAL_LOCATION = 'file:./application-local.properties'
```

O arquivo real `application-local.properties` já é ignorado pelo `.gitignore` da
raiz. O `.example` é versionado e contém apenas valores locais e referência à
variável `POSTGRES_PASSWORD`. Mantenha essa referência: não escreva a senha no
arquivo, nem mesmo na cópia ignorada.

Esse nome de arquivo não é carregado automaticamente pelo profile `dev`; a variável
`SPRING_CONFIG_ADDITIONAL_LOCATION` acima o adiciona explicitamente. O Spring Boot
também não lê `.env` automaticamente neste projeto.

## 3. Informar a credencial e escolher o banco

Use uma sessão de terminal dedicada. Se `SPRING_DATASOURCE_PASSWORD` já estiver
definida, remova-a nessa sessão para que a referência `POSTGRES_PASSWORD` seja usada:

```powershell
Remove-Item Env:SPRING_DATASOURCE_PASSWORD -ErrorAction SilentlyContinue
$dbSecurePassword = Read-Host 'Senha do PostgreSQL' -AsSecureString
try {
    $env:POSTGRES_PASSWORD = [System.Net.NetworkCredential]::new('', $dbSecurePassword).Password
} finally {
    $dbSecurePassword.Dispose()
    Remove-Variable dbSecurePassword
}

$env:SPRING_DATASOURCE_URL = 'jdbc:postgresql://localhost:5432/noestoque_test'
$env:SPRING_DATASOURCE_USERNAME = 'postgres'
```

A URL acima seleciona o teste sem editar arquivos. Para desenvolvimento, altere
somente o nome final para `noestoque`. Não use `setx`, não imprima a variável da
senha e não a inclua em argumentos, logs ou commits.

## 4. Testar a conexão e iniciar

O exemplo abaixo verifica o mesmo banco selecionado no passo anterior. Se escolher
outro nome, ajuste também `-d` nos comandos psql.

```powershell
try {
    $env:PGPASSWORD = $env:POSTGRES_PASSWORD
    try {
        & $psqlPath -X -w -h localhost -U postgres -d noestoque_test -v ON_ERROR_STOP=1 -c 'SELECT current_database(), current_user; SELECT tablename FROM pg_tables WHERE schemaname = ''public'' ORDER BY tablename;'
        if ($LASTEXITCODE -ne 0) { throw 'Conexao PostgreSQL falhou; backend nao iniciado.' }
    } finally {
        Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    }

    .\mvnw.cmd spring-boot:run '-Dspring-boot.run.profiles=dev'
} finally {
    Remove-Item Env:POSTGRES_PASSWORD, Env:PGPASSWORD, Env:SPRING_DATASOURCE_URL, Env:SPRING_DATASOURCE_USERNAME, Env:SPRING_CONFIG_ADDITIONAL_LOCATION -ErrorAction SilentlyContinue
}
```

Em banco vazio, a consulta inicial não deve listar tabelas de `public`. O Flyway
deve validar e aplicar V1–V5. A aplicação deve mostrar `Started NoestoqueApplication`.
Em banco já migrado, espere versão 5 e nenhuma migration pendente. A mensagem
`BUILD SUCCESS` isolada não comprova a inicialização da aplicação.

Em outro terminal, confirme o endpoint enquanto a aplicação estiver em execução:

```powershell
Invoke-RestMethod http://127.0.0.1:8080/api/v1/health
```

Espere `status: UP` e `application: NoEstoque API`. Encerre com `Ctrl+C` no terminal
do backend; o bloco `finally` remove as variáveis usadas. Fechar a sessão dedicada
também descarta as variáveis de ambiente dessa sessão.

## 5. Conferir o histórico Flyway

Após encerrar o backend, conecte usando o prompt protegido do psql:

```powershell
& $psqlPath -X -h localhost -U postgres -d noestoque_test -W
```

```sql
SELECT installed_rank, version, script, checksum, success
FROM flyway_schema_history ORDER BY installed_rank;
\dt public.*
\q
```

Espere cinco registros, versões 1 a 5, todos com `success = t`; 14 tabelas de
domínio e `flyway_schema_history`. Uma segunda inicialização deve validar os
checksums sem reaplicar migrations.

## Diagnóstico e limites

- Falha de autenticação: confira usuário/banco e informe novamente a senha pela
  sessão. Não altere `pg_hba.conf` para `trust` para contornar o problema.
- Banco inexistente: crie o banco indicado na URL antes de iniciar a aplicação.
- Porta 8080 ocupada: encerre apenas sua própria aplicação ou defina `SERVER_PORT`
  na sessão e ajuste a URL do health; remova essa variável ao terminar.
- Erro de checksum: não edite V1–V5, não execute `repair` nem apague o histórico
  automaticamente. Investigue a divergência antes de qualquer correção.
- O profile `test` usado pela suíte isolada do card #04 não comprova a integração
  PostgreSQL/Flyway. A validação deste guia usa `dev` com banco de teste explícito.
- `ddl-auto=validate` evita geração de schema pelo Hibernate, mas sem entidades de
  domínio não comprova compatibilidade de futuros mapeamentos JPA.
- Este aceite cobre configuração e migrations. Integridade entre empresas,
  autorização, regras de estoque e preparo para produção têm validações próprias.
