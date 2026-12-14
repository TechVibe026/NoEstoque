# Autenticação V1 — card #07

Implementação local de 13/12/2026. Base: PRD v0.6. Este contrato cobre o backend;
a integração das telas é o card #26. Não implementa cadastro, convites, gestão
de empresas/membros nem permissões operacionais do card #08.

## Contrato HTTP

Base `/api/v1/auth`. JSON; erros seguem `ApiError` (`timestamp`, `status`, `error`,
`message`, `path`, `fields`). Respostas de autenticação usam `Cache-Control: no-store`.

| Método e caminho | Entrada | Resultado |
| --- | --- | --- |
| GET `/csrf` | Cookie, se existente | 200 `{token, nomeCabecalho: "X-CSRF-TOKEN"}`; cria sessão anônima |
| POST `/login` | `{email, senha}` | 200 sessão; 401 credenciais/acesso inválidos |
| GET `/me` | Cookie autenticado | 200 sessão; 401 ausente, expirada ou revogada |
| POST `/logout` | Sem corpo obrigatório | 204, invalida sessão e remove cookie |
| POST `/recuperar-senha` | `{email}` | 202 mensagem genérica; 503 serviço de e-mail indisponível |
| POST `/redefinir-senha` | `{token, senha}` | 204; 400 token inválido/expirado/usado ou senha inválida |

Sessão: `{usuarioId, empresaId, membroId, perfil, expiraEm}`. IDs são strings;
`perfil` é `dono`, `gerente` ou `funcionario`; `expiraEm` é epoch em milissegundos,
o menor prazo entre expiração absoluta e inatividade. Compatível com `Sessao`
do frontend. Não retorna hash, senha, credenciais ou identificador do cookie.

Todos os POST, inclusive login/recuperação/logout, exigem CSRF. Ausência ou
token incorreto produz 403. Campos inválidos produzem 400 com `fields`.
O cliente deve buscar `/csrf`, enviar cookies (`withCredentials: true`) e o
cabeçalho retornado. Após login ou logout, buscar um novo CSRF; o token anterior
é descartado. Não guardar credenciais ou sessão em localStorage. Um 401 exige
limpar o estado visual; o servidor continua sendo a autoridade.

O frontend existente permanece demonstrativo e informa indisponibilidade,
sem simular sucesso. No card #26, substituir esse estado por chamadas reais,
hidratar `/me`, ativar guards, integrar logout e criar a tela de redefinição.
O link de recuperação leva o token no fragmento `#token=...`; a futura tela
deve removê-lo da URL com `history.replaceState` após capturá-lo em memória,
não incluir recursos de terceiros e enviar o token apenas no JSON do POST.

## Sessão e autorização

- Sessão HTTP no servidor, cookie `JSESSIONID` HttpOnly, SameSite=Lax e Secure.
  Somente o perfil `dev` desativa Secure para HTTP local. Produção deve usar
  `SPRING_PROFILES_ACTIVE=prod`, HTTPS e variáveis externas de banco.
- Timeout de inatividade: 30 minutos; limite absoluto: 8 horas. Cookie sem
  persistência entre sessões do navegador. Rastreamento exclusivamente por cookie.
- Login troca o identificador da sessão e limpa CSRF, seguindo as estratégias
  do Spring Security; o contexto é salvo explicitamente no repositório de sessão.
- Identidade armazenada: usuário, vínculo, empresa, perfil, versão da credencial
  e prazo absoluto. Nenhuma senha/hash fica na sessão.
- Usuário deve estar ativo e possuir exatamente um vínculo ativo com perfil
  OWNER, MANAGER ou EMPLOYEE. Sem vínculo ou com múltiplos vínculos ativos,
  o login falha com a mesma mensagem genérica. A V1 não escolhe empresa arbitrária
  nem aceita empresa/perfil do cliente. Seleção multiempresa fica fora do card.
- Cada requisição autenticada revalida usuário, vínculo, empresa, perfil, versão
  da credencial e prazo. Desativação, remoção ou alteração do vínculo revoga a
  sessão na próxima requisição. Falha do banco não libera acesso.
- `ROLE_*` é derivada do banco. Autorização por operação e isolamento das futuras
  APIs de estoque/equipe pertencem aos respectivos cards e devem usar essa identidade.
- Sessões são locais a uma instância e se perdem em reinício. Distribuição entre
  instâncias exige uma estratégia posterior; não há JWT ou refresh token na V1.

## Senhas e recuperação

`PasswordEncoder` delegante do Spring Security, BCrypt atual com prefixo
`{bcrypt}`. Nova senha: 12 a 72 caracteres e no máximo 72 bytes UTF-8, sem
truncamento. Não há credenciais padrão nem usuário de demonstração em migrations.
Contas e vínculos reais deverão ser provisionados pelo fluxo administrativo do
card #08; hashes devem ser produzidos pelo mesmo PasswordEncoder.

Tokens usam 32 bytes de `SecureRandom` (256 bits), Base64 URL-safe sem padding;
somente SHA-256 do token é persistido. Validade padrão de 30 minutos. Uma nova
solicitação substitui os links anteriores. A redefinição bloqueia a linha do usuário,
revalida o token dentro da transação, grava o novo hash, incrementa a versão da
credencial e exclui todos os tokens. Duas tentativas simultâneas não podem usar
o mesmo token. Todas as sessões anteriores são recusadas na próxima requisição.

Recuperação de conta inexistente/inativa/sem vínculo ativo retorna a mesma
mensagem genérica 202, sem envio. Sem transporte/configuração válida, qualquer
e-mail recebe 503. Falha de SMTP retorna 503 e reverte o token novo, preservando
o link anterior. Não existe fallback que imprime o link ou simula envio.

O transporte é síncrono, com timeouts de 5 segundos e TLS obrigatório. O 202
significa solicitação processada/aceita pelo transporte, não comprova entrega
na caixa postal. SMTP e banco não compartilham transação: se SMTP aceitar a
mensagem e o commit falhar depois, o link será inválido; solicitar outro link.
Não registrar corpos dessas chamadas, tokens, senhas, cabeçalhos Cookie/CSRF,
conteúdo de e-mail ou diagnósticos de SMTP com credenciais.

## Configuração externa

| Variável/propriedade | Finalidade |
| --- | --- |
| `SPRING_PROFILES_ACTIVE=prod` | Evita configuração de desenvolvimento |
| `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` | PostgreSQL de destino |
| `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT` | Transporte SMTP real |
| `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD` | Credenciais externas, quando exigidas |
| `SPRING_MAIL_PROPERTIES_MAIL_SMTP_AUTH=true` | Habilitar autenticação exigida pelo provedor |
| `AUTH_MAIL_FROM` | Remetente verificado no provedor |
| `AUTH_RESET_URL` | URL HTTPS absoluta da tela; sem query, fragmento ou usuário na URL |
| `CORS_ALLOWED_ORIGINS` | Origens exatas separadas por vírgulas; sem wildcard com cookies |
| `app.auth.session-lifetime`, `app.auth.reset-lifetime` | Limites absolutos positivos (8h / 30m) |
| `server.servlet.session.timeout` | Inatividade (30m) |

Usar frontend/API no mesmo site; SameSite=Lax não habilita cenários entre sites
distintos. Validar domínio, certificado, remetente e entrega real antes de uso
externo. Controle de tentativas/abuso no ponto de entrada também deve ser
configurado antes de exposição pública; esta entrega não implementa MFA,
captcha, bloqueio de contas ou administração genérica de permissões.

## Persistência e validação

V1–V5 permanecem intactas. V6 reutiliza `users`/`organization_members`, normaliza
e-mail, adiciona versão da credencial e situação do vínculo, restringe os três
perfis, adiciona MANAGER e cria `password_reset_tokens`. Não cria outra empresa
ou tabela de usuário. A normalização falha se dados existentes colidirem; resolver
essas identidades explicitamente antes da migration, sem mesclar contas.

Testes regulares usam H2 isolado em modo PostgreSQL e executam todas as migrations,
sem acessar o banco dev. H2 não substitui validação PostgreSQL. Para repetir os
testes de integração no PostgreSQL, usar exclusivamente um banco descartável vazio
(os testes removem seus dados) e sobrescrever `SPRING_DATASOURCE_*`, incluindo
`SPRING_DATASOURCE_DRIVER_CLASS_NAME=org.postgresql.Driver`; executar
`mvnw.cmd -Dtest=AuthIntegrationTest,SessionHttpTest test` em `backend`.

Cobertura: credenciais, três perfis, vínculos inválidos, troca de sessão/CSRF,
cookie real HttpOnly/Secure/SameSite, timeout real por inatividade, prazo absoluto,
logout, revalidação do vínculo, transporte indisponível/falho, token em hash,
expiração, substituição, reutilização, concorrência, revogação de sessões e CORS.
Os resultados efetivamente executados constam no status e histórico.

Referências oficiais consultadas: [persistência de sessão](https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html)
e [CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html).
