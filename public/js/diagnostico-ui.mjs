import { PERGUNTAS, calcular, rotulo } from './diagnostico.mjs';

const WA = '5521982646932';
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

function renderRelatorio(texto) {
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
  $('diag-texto').innerHTML = out.join('');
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
    renderRelatorio(d.relatorio);
    $('diag-wa').href = linkWhatsApp(dados.nome);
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
