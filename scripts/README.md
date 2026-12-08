# Rotinas locais de desenvolvimento e validação

Implementação do card Developer Tooling / DevEx, baseada no levantamento de
comandos do Daniel. Execute a partir de qualquer diretório: cada script resolve
a raiz por `$PSScriptRoot` e restaura o diretório de quem o chamou em `finally`,
inclusive em falhas. Use `&` para chamar; não carregue os scripts com dot-sourcing.

## Pré-requisitos

- Windows e Windows PowerShell 5.1 ou PowerShell 7. O `mvnw.cmd` atual também
  depende de `powershell.exe` (Windows PowerShell), mesmo quando chamado pelo 7.
- Git no PATH para `check.ps1` e `finish-session.ps1`.
- Node.js e npm compatíveis com o Angular instalado. `frontend/package.json`
  declara Angular 22 e `packageManager: npm@11.19.0`; confira a versão acordada
  pela equipe. Os scripts conferem a presença de Node/npm, do `package.json`, dos
  comandos npm necessários e de `node_modules/.bin/ng.cmd`.
- Dependências do frontend já instaladas. Se faltarem, revise o lockfile e faça
  a instalação manual (`npm ci` dentro de `frontend`, se apropriado). Os scripts
  nunca instalam dependências npm automaticamente.
- JDK 21 ou superior, conforme `backend/pom.xml`. Configure `JAVA_HOME` para um
  JDK válido, ou disponibilize `java.exe` e `javac.exe` no PATH. Não inclua `bin`
  no valor de `JAVA_HOME`. A versão/compatibilidade efetiva é verificada pelas
  ferramentas de build; a checagem inicial verifica disponibilidade.
- `backend/mvnw.cmd` e `.mvn/wrapper/maven-wrapper.properties` presentes. Não é
  necessário Maven global. O Wrapper usa a versão declarada nas propriedades e
  pode baixar Maven/dependências para `.m2`; isso exige rede e permissão de escrita
  quando ainda não estiverem em cache.
- Para iniciar o backend, providencie externamente o perfil, o PostgreSQL e a
  configuração local necessários. Nenhum script contém senha, recebe senha como
  argumento ou lê/imprime `.env`. Uma validação de testes aprovada não comprova
  conectividade com PostgreSQL nem aplicação de migrations no ambiente dev.

## Uso

Exemplos a partir da raiz do repositório:

```powershell
& .\scripts\check.ps1
& .\scripts\check.ps1 -Fetch
& .\scripts\start-frontend.ps1
& .\scripts\start-backend.ps1
& .\scripts\validate-frontend.ps1
& .\scripts\validate-backend.ps1
& .\scripts\validate-all.ps1
& .\scripts\finish-session.ps1
```

De outro diretório, use `&` seguido do caminho do script entre aspas. Não é
necessário alterar o diretório antes. Respeite a política de execução da sua
máquina; estes scripts não a modificam.

| Script | Comportamento |
| --- | --- |
| `check.ps1` | Mostra raiz, branch, status e cinco commits recentes. `-Fetch` executa apenas `git fetch origin`, antes do status; sem a opção, usa referências remotas locais, possivelmente desatualizadas. |
| `start-frontend.ps1` | Executa `npm start` em `frontend`. Processo contínuo: encerre com Ctrl+C no terminal dedicado. |
| `start-backend.ps1` | Executa `mvnw.cmd spring-boot:run` em `backend`, usando a configuração externa existente. Processo contínuo; encerre com Ctrl+C. |
| `validate-frontend.ps1` | Executa `npm run build` e, somente se passar, `npm test -- --watch=false`. |
| `validate-backend.ps1` | Executa `mvnw.cmd --batch-mode --no-transfer-progress verify`, incluindo testes, sem `clean` ou opções para ignorá-los. |
| `validate-all.ps1` | Reutiliza os dois validadores: frontend primeiro, backend somente após sucesso. Não repete a implementação dos comandos. |
| `finish-session.ps1` | Mostra branch/status, `diff --stat` e `diff --cached --stat`, verifica ambos com `--check`, mostra cinco commits e orienta a revisão manual de status/histórico. Não executa builds ou testes novamente. |

Para consultar o resultado ao chamar de um terminal PowerShell existente:

```powershell
& .\scripts\validate-all.ps1
$codigo = $LASTEXITCODE
Write-Host "Resultado: $codigo"
```

Para execução em outro processo, use `powershell.exe -NoProfile -File` ou
`pwsh.exe -NoProfile -File`, seguido do caminho do script. O processo devolve
o mesmo código. Nunca faça dot-sourcing (`. .\scripts\...`), pois `exit` poderia
encerrar o contexto chamador.

## Resultados e segurança

- `0`: os comandos previstos naquela rotina terminaram com sucesso. Em `check`
  e `finish-session`, isso **não** significa que build, testes ou revisão de
  segurança foram aprovados; uma árvore com alterações também pode retornar 0.
- `1`: pré-requisito ausente ou exceção do PowerShell. Falhas de ferramentas
  externas preservam o código original, que também pode ser 1.
- Qualquer outro código não zero: falha devolvida por npm, Maven, Git ou pelo
  validador filho. A execução para imediatamente; etapas seguintes não rodam.
  Problemas de whitespace do Git normalmente devolvem 2.
- Ctrl+C é uma interrupção manual, não uma aprovação. O `finally` restaura a
  localização em uma interrupção normal do PowerShell; encerramento forçado do
  processo/terminal não pode oferecer essa garantia. Use os servidores em terminais
  separados e aguarde também o encerramento de seus processos filhos.
- Os scripts não trocam branch, não fazem `add`, commit, push, pull, merge, reset,
  clean, stash, descarte de alterações ou operações no Trello. O único acesso
  remoto Git previsto é o fetch explicitamente solicitado. Trabalhe em `develop`
  e confira branch/status antes de qualquer decisão manual.
- Não imprimem configuração local, variáveis de ambiente, `.env` ou diff completo.
  A saída de `diff --check` é suprimida porque pode conter linhas de código com
  segredos; em falha, a mensagem indica qual revisão precisa ser feita localmente.
  Nomes de arquivos, raiz, status, estatísticas e títulos de commits são exibidos.
- A saída normal de npm/Maven/aplicação permanece no terminal. Não habilite logs
  que contenham credenciais nem compartilhe logs sem revisão. Os scripts não são
  um filtro universal de segredos produzidos por ferramentas externas.
- Build e testes geram arquivos próprios (`dist`, `.angular`, `target` e caches).
  Não há limpeza automática, edição de regras de negócio, documentação ou
  preparação de arquivos para commit.
- `git diff` não inclui arquivos não rastreados: confira-os pelo status. A revisão
  completa e a inspeção de segredos antes de cada commit continuam manuais.
- Revise `docs/desenvolvimento/STATUS_ATUAL.md` e
  `docs/desenvolvimento/HISTORICO_DESENVOLVIMENTO.md` manualmente. O script não
  os reescreve, não decide a conclusão do card e não atualiza o Trello.

## Validação e limitações desta entrega

Validação realizada em 08/12/2026 no computador do João, sem alterar o código
funcional. Ambiente observado: PowerShell 7.6.9, Node 22.23.5, npm 10.9.9 e JDK
22.0.2. O npm instalado difere do `packageManager` declarado; os comandos abaixo
passaram com a instalação existente, sem reinstalação ou alteração do lockfile.

| Verificação | Resultado |
| --- | --- |
| Sintaxe dos sete scripts | Sem erros de análise. |
| `check.ps1` e `finish-session.ps1` no repositório real | Sucesso; diretório do chamador preservado. |
| `validate-frontend.ps1` real | Build aprovado, 4 testes em 3 arquivos, código 0. |
| `validate-backend.ps1` real | `verify` aprovado, 15 testes, 0 falhas/erros/ignorados, código 0, com o ajuste de ambiente explicado abaixo. |
| Inicialização real do frontend | `npm start`, página inicial respondeu HTTP 200. |
| Inicialização real do backend | Spring Boot respondeu HTTP 200 em `/api/v1/health`, em perfil `test`, sem banco. |
| Testes isolados dos scripts | 48 cenários aprovados: 24 em Windows PowerShell 5.1 e 24 em PowerShell 7. |
| Preservação do trabalho local | A alteração preexistente em `frontend/angular.json` manteve o mesmo SHA-256; nenhum arquivo funcional foi preparado para commit. |

Os 48 cenários usaram comandos substitutos e uma cópia dos scripts em caminho
com espaços. Cobriram sucesso; falhas de build (17), testes (23), Maven (31),
inicialização (37/41), fetch (43) e whitespace (2); pré-requisitos ausentes (1);
JSON inválido; interrupção antes das etapas seguintes; propagação por
`validate-all`; restauração do diretório; e supressão de uma linha sensível
simulada em `diff --check`, tanto preparado quanto não preparado. Esses testes
comprovam o controle dos scripts, não a disponibilidade de serviços externos.
`validate-all` foi verificado com os validadores filhos em ambiente isolado; os
comandos reais de cada validador foram executados separadamente, sem repetição
redundante de build/testes.

Na primeira tentativa real de backend, o Mockito ficou bloqueado ao conectar
seu agente dinamicamente, com erro de permissão em um pipe. A tentativa foi
interrompida e **não** é considerada aprovada. Na segunda, foi definido
`JAVA_HOME` para o JDK instalado e passado temporariamente, via `MAVEN_ARGS`,
`-DargLine=-javaagent:` seguido do caminho local do `mockito-core-5.23.0.jar` já
presente no cache Maven. Assim o agente carregou no início da JVM e todos os
15 testes passaram. Nenhuma mudança foi feita no POM, no código ou nas variáveis
persistentes do Windows. O atalho de Java no PATH também não respondeu nesta
sessão; a execução usou o JDK diretamente por `JAVA_HOME`. Confirme a execução
normal no terminal local e no computador do Daniel; não copie caminhos de outro
usuário nem transforme esse ajuste temporário em configuração global.

O teste de inicialização do backend usou `SPRING_PROFILES_ACTIVE=test` e exclusão
externa das autoconfigurações de DataSource, Hibernate JPA e Flyway, como no teste
de contexto do projeto. Isso valida o lançador e o endpoint de saúde, **não** a
configuração de desenvolvimento com PostgreSQL ou as migrations. As primeiras
sondagens HTTP entre sessões separadas falharam; a confirmação HTTP 200 veio de
novas execuções controladas com sondagem no mesmo processo de teste. Os processos
criados para esses testes foram encerrados ao final. O encerramento interativo
por Ctrl+C permanece na conferência manual.

Não foram executados fetch real, push, pull ou integração com o remoto. A branch
já estava dois commits atrás da referência `origin/develop` conhecida; reconciliar
essa diferença exige revisão humana posterior. O card permanece pendente da
validação no computador do Daniel e das conferências manuais acima.

### Conferência obrigatória no computador do Daniel

1. Confirmar `develop`, versões das ferramentas e alterações locais existentes.
2. Rodar `check.ps1` de fora da raiz; testar `-Fetch` apenas com acesso autorizado
   ao remoto. Confirmar que não houve integração de alterações.
3. Executar `validate-frontend.ps1`, `validate-backend.ps1` e `validate-all.ps1`;
   registrar códigos de saída e resultados reais. Preparar Java/Maven quando
   necessário, sem compartilhar credenciais.
4. Iniciar cada servidor em terminal dedicado, verificar a disponibilidade e
   encerrar com Ctrl+C. Conferir restauração do diretório e término dos filhos.
5. Rodar `finish-session.ps1`, conferir preservação do trabalho local e revisar
   status/histórico manualmente. Revisão visual de telas e fluxos continua manual.
6. Registrar evidência dos resultados e resolver eventuais falhas antes de marcar
   o card como concluído. Esta entrega não comprova execução no PC do Daniel.


### Validacao no computador do Daniel

Validacao realizada em 08/12/2026, na branch develop,
commit 2cca171.

Ambiente:
- Windows PowerShell 5.1.
- Git 2.54.0.
- Node.js 24.21.0.
- npm 11.19.0.
- Eclipse Temurin JDK 21.0.13.1.

O JDK 21 foi instalado durante a sessao, preservando o Java 8.
JAVA_HOME e PATH foram configurados na sessao do PowerShell.

| Script | Resultado |
| --- | --- |
| check.ps1 | Aprovado, inclusive fora da raiz e com fetch autorizado. |
| start-frontend.ps1 | Angular iniciado na porta 4200 e encerrado com Ctrl+C. |
| start-backend.ps1 | Spring Boot iniciado na porta 8080, health UP e encerramento confirmado. |
| validate-frontend.ps1 | Build aprovado, quatro testes aprovados, codigo 0. |
| validate-backend.ps1 | Maven verify aprovado, 15 testes aprovados, codigo 0. |
| validate-all.ps1 | Frontend e backend aprovados na mesma execucao, 19 testes, codigo 0. |
| finish-session.ps1 | Revisao Git aprovada, codigo 0. |

Seguranca e preservacao:
- Diretorio original restaurado.
- Portas 4200 e 8080 liberadas apos encerramento.
- Processo Java do backend encerrado.
- Variaveis temporarias do perfil de teste removidas.
- Dois stashes preexistentes preservados.
- Nenhuma alteracao funcional preparada para commit.
- dashboard.scss preservado, com SHA-256 identico antes e depois:
  2ACBB6A7FEC3F45118902AF29BB9C9C5CBB5FC8A39EDE78BD37FBD6324986534.

Limitacoes:
- Backend iniciado com profile test, sem PostgreSQL ou Flyway.
- Mockito apresentou aviso de carregamento dinamico do agente,
  mas os testes passaram sem ajuste adicional no Maven.
- Os testes existentes nao representam cobertura funcional completa.
- Commits, pushes, documentacao e Trello permanecem manuais.

Conclusao: os sete scripts foram aprovados no ambiente testado
do Daniel. A validacao integrada real e o encerramento interativo
dos servidores foram confirmados.

### Validacao complementar e correcao DevEx - 08/12/2026

- Frontend: HTTP 200 na porta 4200.
- Backend isolado: HTTP 200 no endpoint de health.
- check.ps1 -Fetch: aprovado fora da raiz, com restauracao do diretorio.
- Identificada incompatibilidade do finish-session.ps1 com avisos nativos do Git no Windows PowerShell 5.1.
- Correcao registrada no commit 9d5e0ef.
- Avisos LF/CRLF: encerramento com codigo 0.
- Regressao em repositorio temporario: erros reais de whitespace detectados com codigo 2, tanto em alteracoes preparadas quanto nao preparadas.
- Protecao do conteudo do diff preservada.
- Sete scripts aprovados no ambiente do Daniel.
- Validacao integrada: 19 testes aprovados.
- Alteracao local do dashboard preservada.
- Backend com PostgreSQL real nao validado nesta sessao.
- Correcao ainda deve ser conferida no ambiente do Joao.
