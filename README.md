# SIGEC 360 — APP INTEGRADO V1
Protótipo funcional para homologação, etapas 07–14. Não executar novamente o CORE 06.

## Instalação no Windows
1. Extraia o ZIP em uma pasta local. Instale Node.js 22 LTS e Visual Studio Code.
2. No VS Code, Arquivo > Abrir pasta > SIGEC360_APP_INTEGRADO_V1. Abra Terminal > Novo terminal.
3. Execute `npm install`. Copie `.env.example` para `.env.local` (PowerShell: `Copy-Item .env.example .env.local`).
4. No Supabase, copie Project URL e Publishable key (ou anon legada) para o arquivo. Nunca use service_role ou secret key no frontend. Não envie o arquivo preenchido a terceiros.
5. Em Data API settings, confirme API habilitada e somente os esquemas públicos necessários expostos (public; não exponha sigec_privado). Não desative RLS. Em Authentication > URL Configuration, permita http://localhost:5173 para testes. Não altere URLs de produção existentes sem avaliação.
6. Execute `npm test`, `npm run build` e `npm run dev`. Abra http://localhost:5173. Entre com a conta de teste já cadastrada em Authentication, perfis e superadministradores.
7. Inicialmente teste apenas leitura. Depois, em ambiente de teste, cadastre empresa, módulo, plano, composição, contrato, licença, fatura e pagamento nessa ordem. Competência deve ser dia 01. Não use dados reais.

## Convites (opcional até validar login)
Faça backup. No SQL Editor em Database execute uma única vez `supabase/07A_RPC_CONVITE.sql`. Acrescenta duas funções, não altera tabelas. Instale Supabase CLI (por exemplo via npx supabase), autentique e vincule ao projeto de teste: `npx supabase login`, `npx supabase link --project-ref SEU_REF`. Configure `npx supabase secrets set SIGEC_APP_ORIGIN=http://localhost:5173`. Execute `npx supabase functions deploy convidar-funcionario`. Mantenha verificação JWT habilitada quando compatível com as chaves do projeto; a função também valida o token com Auth. Configure SMTP e redirecionamentos. A chave service_role fica exclusivamente no ambiente da função. O convite exige superadmin ativo e empresa ativa. Usuário existente deve ser vinculado pela tela Vínculos (se já possui perfil). Se o convite for enviado mas o vínculo falhar, regularize manualmente no Supabase; não reenvie automaticamente. O usuário convidado deve definir senha pelo fluxo de convite ou recuperação de senha.

## Homologação obrigatória
- Login válido/inválido, recuperação e logout.
- Superadmin: criação/edição e auditoria dos registros; conferir ação e autor.
- Duas empresas e dois usuários comuns: testar leitura e tentativa de escrita cruzada inclusive pela API, não apenas interface. Confirmar bloqueio de anon, exclusão e TRUNCATE.
- Testar convite, usuário existente, falha SMTP, vínculo e usuário desativado.
- Conferir fatura duplicada, FK entre empresas, pagamento estornado e saldo.
- Verificar que sigec_privado não está exposto e nenhuma chave secreta está no build.

## Limites
CRUD sem exclusão física; RLS é a autoridade, botões podem aparecer mesmo sem permissão. Financeiro registra cobranças e pagamentos manuais, sem gateway, conciliação ou bloqueio de sobrepagamento. Licenças e módulos são geridos separadamente; não há sincronização automática de direitos, emissão recorrente ou regras comerciais definitivas. Dashboard usa registros visíveis, não indicadores contábeis. Sem integração NEXELORY, CRM ou SIGEC Connect. Não houve execução contra o Supabase real. Não usar em produção antes da homologação. Para desfazer apenas o complemento de convite, remova a Edge Function e as duas funções SQL (sem apagar registros de negócio).
