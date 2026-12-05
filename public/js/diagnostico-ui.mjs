import { PERGUNTAS, calcular, rotulo } from './diagnostico.mjs';

const WA = '5521982646932';
const EMAIL = 'suzane@suzaneantunes.com.br';
const $ = id => document.getElementById(id);
const etapas = { perguntas: $('diag-perguntas'), resultado: $('diag-resultado'), relatorio: $('diag-relatorio') };
const respostas = {};
let atual = 0;
let calc = null;
let tsToken = '';

function mostra(nome) {
  Object.entries(etapas).forEach(([k, el]) => { el.hidden = k !== nome; });
}

function rolaParaCaixa() {
  const caixa = $('diag-app');
  const topo = caixa.getBoundingClientRect().top;
  if (topo < 0 || topo > window.innerHeight * 0.6) caixa.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderPergunta() {
  const p = PERGUNTAS[atual];
  $('diag-contador').textContent = `Pergunta ${atual + 1} de ${PERGUNTAS.length}`;
  $('diag-barra').style.width = `${(atual / PERGUNTAS.length) * 100}%`;
  $('diag-titulo').textContent = p.titulo;
  $('diag-porque').textContent = p.porque;
  const box = $('diag-opcoes');
  box.innerHTML = '';
  p.opcoes.forEach((o, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'diag-op';
    b.setAttribute('aria-pressed', String(respostas[p.id] === o.v));
    b.innerHTML = `<span class="letra" aria-hidden="true">${String.fromCharCode(65 + i)}</span><span></span>`;
    b.lastChild.textContent = o.t;
    b.addEventListener('click', () => escolhe(p.id, o.v));
    box.appendChild(b);
  });
  $('diag-voltar').hidden = atual === 0;
}

function escolhe(id, v) {
  respostas[id] = v;
  [...$('diag-opcoes').children].forEach(b => b.setAttribute('aria-pressed', 'false'));
  setTimeout(() => {
    if (atual < PERGUNTAS.length - 1) { atual++; renderPergunta(); $('diag-opcoes').querySelector('button')?.focus({ preventScroll: true }); }
    else mostraResultado();
  }, 180);
}

function mostraResultado() {
  calc = calcular(respostas);
  $('res-area').textContent = calc.area;
  $('res-frase').textContent = calc.frase;
  $('res-urg').textContent = calc.urgencia;
  $('res-serv').textContent = calc.servico.nome;
  mostra('resultado');
  carregaTurnstile();
  rolaParaCaixa();
}

function carregaTurnstile() {
  const box = $('diag-turnstile');
  const key = box.dataset.sitekey;
  if (!key || box.dataset.ok) return;
  box.dataset.ok = '1';
  window.onTsLoad = () => window.turnstile.render(box, { sitekey: key, theme: 'dark', language: 'pt-br', callback: t => { tsToken = t; } });
  const s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTsLoad&render=explicit';
  s.async = true;
  document.head.appendChild(s);
}

function escapa(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function textoHtml(texto) {
  const out = [];
  let lista = false;
  texto.split('\n').map(l => l.trim()).filter(Boolean).forEach(l => {
    const t = escapa(l).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    if (l.startsWith('- ')) {
      if (!lista) { out.push('<ul>'); lista = true; }
      out.push(`<li>${t.slice(2)}</li>`);
      return;
    }
    if (lista) { out.push('</ul>'); lista = false; }
    if (l.startsWith('## ')) out.push(`<h4>${t.slice(3)}</h4>`);
    else out.push(`<p>${t}</p>`);
  });
  if (lista) out.push('</ul>');
  return out.join('');
}

function numerosHtml() {
  const e = calc.estimativa;
  const cel = (r, v) => `<div><small>${r}</small><b>${escapa(String(v))}</b></div>`;
  if (!e) return cel('Maior perda', calc.area) + cel('Urgência', calc.urgencia) + cel('Caminho indicado', calc.servico.nome);
  return cel('Perda estimada por mês', e.valorMesTexto) + cel('Por ano', e.valorAnoTexto) + cel('Clientes perdidos por mês', e.clientesMes);
}

const NOTA = 'Simulação de clientes perdidos pela demora no atendimento, com premissa conservadora e as suas respostas. Não é promessa de resultado.';

function renderRelatorio(texto, nome, wa) {
  const corpo = textoHtml(texto);
  $('diag-texto').innerHTML = corpo;
  $('diag-numeros').innerHTML = numerosHtml() + (calc.estimativa ? `<p class="nota">${NOTA}</p>` : '');

  // Versão para salvar em PDF: papel branco, identidade visual e contatos clicáveis.
  const hoje = new Date().toLocaleDateString('pt-BR');
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent('Meu autodiagnóstico: ' + nome)}`;
  $('impresso').innerHTML = `
    <div class="imp-topo"><img src="assets/logo-suzane-antunes-escuro.png" alt="Suzane Antunes"><span>Arquiteta de Soluções Digitais<br>suzaneantunes.com.br</span></div>
    <p class="imp-tag">Relatório do autodiagnóstico</p>
    <h1 class="imp-titulo">Onde sua operação perde: ${escapa(calc.area)}</h1>
    <p class="imp-para">Preparado para ${escapa(nome)} em ${hoje}. Urgência ${escapa(calc.urgencia)}. Caminho indicado: ${escapa(calc.servico.nome)}.</p>
    ${calc.estimativa ? `<div class="imp-numeros">${numerosHtml()}</div><p class="imp-nota">${NOTA}</p>` : ''}
    <div class="imp-texto">${corpo}</div>
    <div class="imp-cta">
      <p><strong>Vamos conversar sobre o seu resultado?</strong><br>Em 15 minutos eu mostro o que resolver primeiro no seu caso.</p>
      <div class="imp-botoes">
        <a href="${wa}">WhatsApp: (21) 98264-6932</a>
        <a class="sec" href="${mail}">E-mail: ${EMAIL}</a>
      </div>
    </div>
    <div class="imp-rodape"><span>Suzane Antunes · Arquiteta de Soluções Digitais</span><a href="https://www.suzaneantunes.com.br">www.suzaneantunes.com.br</a></div>`;
}

function linkWhatsApp(nome) {
  const linhas = [
    `Olá, Suzane! Sou ${nome} e fiz o autodiagnóstico no seu site.`,
    `Resultado: minha operação perde mais em ${calc.area} (urgência ${calc.urgencia}).`,
    `Caminho indicado: ${calc.servico.nome}.`,
    calc.estimativa ? `Perda estimada: cerca de ${calc.estimativa.valorMesTexto} por mês.` : '',
    'Quero conversar sobre o meu caso.'
  ].filter(Boolean);
  return `https://wa.me/${WA}?text=${encodeURIComponent(linhas.join('\n'))}`;
}

$('diag-form').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.currentTarget;
  const erro = $('diag-erro');
  erro.textContent = '';
  const dados = {
    nome: f.nome.value.trim(),
    email: f.email.value.trim(),
    whatsapp: f.whatsapp.value.trim(),
    site: f.site.value,
    consentimento: f.consentimento.checked,
    respostas,
    turnstile: tsToken
  };
  if (dados.nome.length < 2) { erro.textContent = 'Informe seu nome.'; f.nome.focus(); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(dados.email)) { erro.textContent = 'Informe um e-mail válido.'; f.email.focus(); return; }
  if (dados.whatsapp.replace(/\D/g, '').length < 10) { erro.textContent = 'Informe seu WhatsApp com DDD.'; f.whatsapp.focus(); return; }
  if (!dados.consentimento) { erro.textContent = 'Para enviar o relatório, preciso da sua autorização.'; return; }

  const btn = $('diag-enviar');
  const original = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Preparando seu relatório...';
  try {
    const r = await fetch('/api/diagnostico', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(dados) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) throw new Error(d.erro || 'Não consegui gerar o relatório agora.');
    const wa = linkWhatsApp(dados.nome);
    renderRelatorio(d.relatorio, dados.nome, wa);
    $('diag-wa').href = wa;
    mostra('relatorio');
    rolaParaCaixa();
  } catch (err) {
    erro.textContent = err.message + ' Se preferir, fale comigo direto no WhatsApp.';
    if (window.turnstile) { window.turnstile.reset(); tsToken = ''; }
  } finally {
    btn.disabled = false;
    btn.textContent = original;
  }
});

$('diag-voltar').addEventListener('click', () => { if (atual > 0) { atual--; renderPergunta(); } });
$('diag-refazer').addEventListener('click', () => { atual = 0; mostra('perguntas'); renderPergunta(); rolaParaCaixa(); });
$('diag-imprimir').addEventListener('click', () => window.print());

renderPergunta();
mostra('perguntas');
