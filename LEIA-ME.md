# Site onepage suzaneantunes.com.br (Cloudflare Pages)

Estado em 05/12/2026: **nada publicado**. Domínio e e-mail (MX no Hostinger) intocados.

## Estrutura
- `public/` página e arquivos estáticos (é a pasta publicada)
  - `index.html` onepage completa
  - `js/diagnostico.mjs` regras do autodiagnóstico (perguntas, cálculo, texto modelo)
  - `js/diagnostico-ui.mjs` funcionamento das perguntas, resultado e formulário na página
  - `assets/` logo, foto, favicon, imagem de compartilhamento (OG)
  - `privacidade.html` RASCUNHO para revisão jurídica
  - `_headers`, `robots.txt`, `sitemap.xml`
- `src/worker.js` + `src/diagnostico.js` Worker do Cloudflare: serve a página e a rota do diagnóstico (valida, calcula, pede o texto à IA, envia o lead ao Make)
- `wrangler.jsonc` configuração do Worker
- `package.json` dependência da IA (`@anthropic-ai/sdk`)

## Fluxo do lead
1. Visitante responde 6 perguntas na página e vê o resultado principal grátis.
2. Deixa nome, e-mail, WhatsApp e autorização (LGPD) para liberar o relatório completo.
3. A função calcula pelas regras, a IA escreve o texto (se falhar, entra o texto modelo) e devolve o relatório na tela.
4. A função envia tudo ao Make: cenário "Site - Autodiagnóstico: lead para planilha e e-mail" (ativo) grava na planilha "Leads do Site - Autodiagnóstico", avisa a Suzane por e-mail e manda a cópia do relatório ao lead. Cerca de 4 operações por lead.

## Publicação (Cloudflare Workers, ligado ao GitHub)
- O Cloudflare criou o projeto como **Worker** `site-suzaneantunes`, com deploy automático a cada envio ao GitHub (ramo main).
- Endereço de teste: https://site-suzaneantunes.suzane-a5c.workers.dev (fora do Google pelo `_headers`).
- Configuração no código (`wrangler.jsonc`): página em `public/`, rota `/api/diagnostico` em `src/worker.js` e `src/diagnostico.js`, IA gratuita (Workers AI, vinculação `AI`) já declarada, `keep_vars` para não apagar variáveis do painel.
- No painel (Worker > Configurações > Variáveis e segredos), tipo Segredo:
  - `MAKE_WEBHOOK_URL` endereço do webhook "Site - Autodiagnóstico (leads)" no Make
  - `ANTHROPIC_API_KEY` (opcional, pago) só se um dia quiser o texto escrito pelo Claude
  - `TURNSTILE_SECRET` (opcional) chave secreta do Turnstile; a chave pública vai em `data-sitekey` no `index.html`
- Conferir a configuração: abra `/api/status` no endereço do site. Mostra `make_configurado: true/false` (sem revelar o valor secreto).
- Domínio próprio só com ok da Suzane, sem mexer nos registros de e-mail (MX, SPF, DKIM).

## IA (ordem de uso)
1. Claude (`claude-opus-5-5`), só se existir `ANTHROPIC_API_KEY`. Pago à parte da assinatura do Claude: alguns centavos de dólar por relatório.
2. Workers AI do Cloudflare (Llama 3.3 70B), vinculação `AI` já no `wrangler.jsonc`. Grátis dentro da cota diária.
3. Texto modelo pelas regras, sem custo. Sempre funciona.

## Relatório
- Na tela: quadros com perda estimada por mês, por ano e clientes perdidos; valores em destaque no texto.
- Salvar em PDF: versão própria em papel branco com logo escura (`assets/logo-suzane-antunes-escuro.png`), 1 página A4, botões clicáveis de WhatsApp e e-mail.
- Primeiros passos fixos por caminho em `PASSOS` (`js/diagnostico.mjs`), usados pelo texto modelo e pela IA.
Decisão de 05/12/2026: começar sem custo (opções 2 e 3).

## Pendências
- Política de privacidade: revisão jurídica e dados do controlador.
- Assistente de chat (GPT Maker) já está no rodapé do código; treinar depois.
- Seção "conversa de exemplo" do Atendimento 24h: aguardando ok.
- Nomes de empresas na Trajetória, currículo em PDF, /cases, /en.
