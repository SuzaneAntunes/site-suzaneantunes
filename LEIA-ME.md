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
- `functions/api/diagnostico.js` função do Cloudflare: valida, calcula, pede o texto à IA (Claude), envia o lead ao Make
- `package.json` dependência da IA (`@anthropic-ai/sdk`)

## Fluxo do lead
1. Visitante responde 6 perguntas na página e vê o resultado principal grátis.
2. Deixa nome, e-mail, WhatsApp e autorização (LGPD) para liberar o relatório completo.
3. A função calcula pelas regras, a IA escreve o texto (se falhar, entra o texto modelo) e devolve o relatório na tela.
4. A função envia tudo ao Make: cenário "Site - Autodiagnóstico: lead para planilha e e-mail" (ativo) grava na planilha "Leads do Site - Autodiagnóstico", avisa a Suzane por e-mail e manda a cópia do relatório ao lead. Cerca de 4 operações por lead.

## Publicar (rota GitHub, obrigatória por causa da função)
1. Suzane cria um repositório vazio no GitHub (ex.: `site-suzaneantunes`) e avisa. Claude envia os arquivos.
2. Cloudflare > Workers e Pages > Criar > Pages > Conectar ao Git > escolher o repositório.
3. Configuração do build: Framework "Nenhum"; Comando de build `npm install`; Pasta de saída `public`.
4. Variáveis e segredos (Configurações > Variáveis), tipo Segredo:
   - `ANTHROPIC_API_KEY` chave criada por Suzane em console.anthropic.com (Claude não manuseia chaves)
   - `MAKE_WEBHOOK_URL` endereço do webhook "Site - Autodiagnóstico (leads)" no Make
   - `TURNSTILE_SECRET` (opcional, recomendado) chave secreta do Turnstile; a chave pública vai em `data-sitekey` no `index.html`
5. Testar em `*.pages.dev` (fica fora do Google pelo `_headers`).
6. Domínio próprio só com ok da Suzane, sem mexer nos registros de e-mail (MX, SPF, DKIM).

## IA
- Modelo `claude-opus-5-5`, esforço baixo, com fallback automático. Custo estimado por relatório: alguns centavos de dólar (cerca de 1,5 mil tokens de entrada e até 2 mil de saída). Confirmar no painel da Anthropic após os primeiros leads e definir um limite de gasto mensal lá.

## Pendências
- Política de privacidade: revisão jurídica e dados do controlador.
- Assistente de chat (GPT Maker) já está no rodapé do código; treinar depois.
- Seção "conversa de exemplo" do Atendimento 24h: aguardando ok.
- Nomes de empresas na Trajetória, currículo em PDF, /cases, /en.
