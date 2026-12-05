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
   - `MAKE_WEBHOOK_URL` endereço do webhook "Site - Autodiagnóstico (leads)" no Make
   - `ANTHROPIC_API_KEY` (opcional, pago) só se um dia quiser o texto escrito pelo Claude
5. IA gratuita (opcional): Configurações > Vinculações (Bindings) > Adicionar > Workers AI, nome da variável `AI`. Usa a cota diária grátis do Cloudflare. Sem ela, o relatório sai pelo texto modelo (regras), também sem custo.
   - `TURNSTILE_SECRET` (opcional, recomendado) chave secreta do Turnstile; a chave pública vai em `data-sitekey` no `index.html`
6. Testar em `*.pages.dev` (fica fora do Google pelo `_headers`).
7. Domínio próprio só com ok da Suzane, sem mexer nos registros de e-mail (MX, SPF, DKIM).

## IA (ordem de uso)
1. Claude (`claude-opus-5-5`), só se existir `ANTHROPIC_API_KEY`. Pago à parte da assinatura do Claude: alguns centavos de dólar por relatório.
2. Workers AI do Cloudflare (Llama 3.3 70B), se existir a vinculação `AI`. Grátis dentro da cota diária.
3. Texto modelo pelas regras, sem custo. Sempre funciona.
Decisão de 05/12/2026: começar sem custo (opções 2 e 3).

## Pendências
- Política de privacidade: revisão jurídica e dados do controlador.
- Assistente de chat (GPT Maker) já está no rodapé do código; treinar depois.
- Seção "conversa de exemplo" do Atendimento 24h: aguardando ok.
- Nomes de empresas na Trajetória, currículo em PDF, /cases, /en.
