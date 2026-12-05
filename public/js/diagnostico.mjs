// Regras do Autodiagnóstico. Usado pela página (resultado grátis) e pela função do Cloudflare (relatório completo).
// Tudo aqui é determinístico: as mesmas respostas sempre geram o mesmo resultado.

export const PERGUNTAS = [
  {
    id: 'trava',
    titulo: 'Onde sua empresa mais perde hoje?',
    porque: 'Para saber por onde começar.',
    opcoes: [
      { v: 'espera', t: 'O cliente espera resposta e desiste' },
      { v: 'repetidas', t: 'A equipe responde as mesmas perguntas o dia todo' },
      { v: 'retrabalho', t: 'Planilhas e sistemas que não conversam geram retrabalho' },
      { v: 'decisao', t: 'Falta informação para decidir, e cada área faz de um jeito' }
    ]
  },
  {
    id: 'quem',
    titulo: 'Quem responde o WhatsApp da empresa hoje?',
    porque: 'Para saber se a solução vai aliviar uma pessoa ou organizar uma equipe.',
    opcoes: [
      { v: 'eu', t: 'Eu mesma(o)' },
      { v: 'uma', t: 'Uma pessoa da equipe' },
      { v: 'varias', t: 'Mais de uma pessoa' },
      { v: 'ninguem', t: 'Ninguém de forma fixa' }
    ]
  },
  {
    id: 'volume',
    titulo: 'Quantas conversas novas chegam por dia?',
    porque: 'Para dimensionar o tamanho do problema.',
    opcoes: [
      { v: 'ate5', t: 'Até 5' },
      { v: '6a20', t: 'De 6 a 20' },
      { v: '21a50', t: 'De 21 a 50' },
      { v: 'mais50', t: 'Mais de 50' }
    ]
  },
  {
    id: 'tempo',
    titulo: 'Uma mensagem que chega à noite ou no fim de semana é respondida quando?',
    porque: 'Fora do horário é onde mais cliente desiste.',
    opcoes: [
      { v: 'nahora', t: 'Na hora' },
      { v: 'mesmodia', t: 'No mesmo dia' },
      { v: 'diautil', t: 'Só no dia útil seguinte' },
      { v: 'semresposta', t: 'Às vezes fica sem resposta' }
    ]
  },
  {
    id: 'ticket',
    titulo: 'Quanto vale, em média, cada cliente fechado?',
    porque: 'Para calcular o que cada cliente perdido custa. Uma faixa basta.',
    opcoes: [
      { v: 'ate200', t: 'Até R$ 200' },
      { v: '200a1000', t: 'De R$ 200 a R$ 1.000' },
      { v: '1000a5000', t: 'De R$ 1.000 a R$ 5.000' },
      { v: 'mais5000', t: 'Mais de R$ 5.000' },
      { v: 'prefiro', t: 'Prefiro não informar' }
    ]
  },
  {
    id: 'investimento',
    titulo: 'Que investimento mensal faria sentido para resolver isso?',
    porque: 'Para indicar algo que caiba no seu caixa.',
    opcoes: [
      { v: 'ate300', t: 'Até R$ 300 por mês' },
      { v: '300a600', t: 'De R$ 300 a R$ 600 por mês' },
      { v: '600a1500', t: 'De R$ 600 a R$ 1.500 por mês' },
      { v: 'mais1500', t: 'Mais de R$ 1.500 por mês' },
      { v: 'prefiro', t: 'Prefiro conversar' }
    ]
  }
];

// Valores usados no cálculo. Ponto médio de cada faixa; na faixa aberta, o piso (conservador).
const CONVERSAS_DIA = { ate5: 3, '6a20': 13, '21a50': 35, mais50: 50 };
const TICKET = { ate200: 100, '200a1000': 600, '1000a5000': 3000, mais5000: 5000 };
// Premissa conservadora: parte das conversas que vira cliente perdido por demora.
const TAXA_PERDA = { nahora: 0.005, mesmodia: 0.01, diautil: 0.02, semresposta: 0.03 };

const PONTOS = {
  quem: { eu: 2, uma: 1, varias: 1, ninguem: 3 },
  volume: { ate5: 0, '6a20': 1, '21a50': 2, mais50: 3 },
  tempo: { nahora: 0, mesmodia: 1, diautil: 2, semresposta: 3 }
};

const AREAS = {
  espera: {
    area: 'tempo de resposta no atendimento',
    frase: 'Clientes chegam interessados e vão embora porque a resposta demora.'
  },
  repetidas: {
    area: 'trabalho repetitivo no atendimento',
    frase: 'Sua equipe gasta o dia repetindo respostas em vez de atender quem está pronto para comprar.'
  },
  retrabalho: {
    area: 'retrabalho entre planilhas e sistemas',
    frase: 'A mesma informação é digitada mais de uma vez, e cada repetição abre espaço para erro e atraso.'
  },
  decisao: {
    area: 'processos e informação para decidir',
    frase: 'Sem um processo claro e dados confiáveis, cada área resolve do seu jeito e as decisões ficam no achismo.'
  }
};

export const SERVICOS = {
  A: { nome: 'Atendimento 24h no WhatsApp', resumo: 'assistente com IA treinado nas informações da sua empresa, que responde na hora e passa para uma pessoa da equipe quando precisa' },
  B: { nome: 'Diagnóstico de Processos', resumo: 'mapeamento de onde a operação trava, quanto isso custa e o que resolver primeiro, com tecnologia só onde fizer sentido' }
};

// Primeiros passos concretos por caminho. Usados no texto modelo e enviados à IA.
export const PASSOS = {
  A: [
    'Listar as 20 perguntas que mais chegam no WhatsApp e a resposta certa para cada uma.',
    'Definir em que momento a conversa passa para uma pessoa da equipe, e para quem.',
    'Colocar um assistente para responder na hora, inclusive à noite e no fim de semana.'
  ],
  B: [
    'Desenhar como o trabalho anda hoje, de ponta a ponta, e marcar onde ele para.',
    'Medir quanto tempo e dinheiro cada gargalo consome por mês.',
    'Escolher o que resolver primeiro, com tecnologia só onde fizer sentido.'
  ]
};

export function validar(r) {
  if (!r || typeof r !== 'object') return false;
  return PERGUNTAS.every(p => p.opcoes.some(o => o.v === r[p.id]));
}

export function rotulo(id, v) {
  const p = PERGUNTAS.find(x => x.id === id);
  const o = p && p.opcoes.find(x => x.v === v);
  return o ? o.t : '';
}

const brl = n => 'R$\u00a0' + Math.round(n).toLocaleString('pt-BR');

export function calcular(r) {
  const porta = (r.trava === 'espera' || r.trava === 'repetidas') ? 'A' : 'B';
  const pontos = PONTOS.quem[r.quem] + PONTOS.volume[r.volume] + PONTOS.tempo[r.tempo];
  const urgencia = pontos >= 6 ? 'alta' : pontos >= 3 ? 'média' : 'baixa';

  let estimativa = null;
  if (TICKET[r.ticket]) {
    const conversasMes = CONVERSAS_DIA[r.volume] * 30;
    const taxa = TAXA_PERDA[r.tempo];
    const clientes = conversasMes * taxa;
    estimativa = {
      conversasMes,
      taxaPercent: (taxa * 100).toLocaleString('pt-BR'),
      clientesMes: Math.max(1, Math.round(clientes)),
      valorMes: Math.max(1, Math.round(clientes)) * TICKET[r.ticket],
      ticketBase: TICKET[r.ticket]
    };
    estimativa.valorMesTexto = brl(estimativa.valorMes);
    estimativa.valorAnoTexto = brl(estimativa.valorMes * 12);
    estimativa.ticketTexto = brl(estimativa.ticketBase);
  }

  return {
    porta,
    servico: SERVICOS[porta],
    area: AREAS[r.trava].area,
    frase: AREAS[r.trava].frase,
    urgencia,
    pontos,
    estimativa
  };
}

// Texto modelo, usado quando a IA não responde. Mesmo formato do relatório da IA.
export function relatorioModelo(nome, r, c) {
  const primeiro = (nome || '').trim().split(/\s+/)[0] || 'Olá';
  const linhas = [];
  linhas.push('## O que suas respostas mostram');
  linhas.push(`${primeiro}, a maior perda da sua operação hoje está em ${c.area}. ${c.frase} Pelas suas respostas, a urgência é ${c.urgencia}.`);
  linhas.push('## Quanto isso pode custar');
  if (c.estimativa) {
    linhas.push(`${c.porta === 'B' ? `Além do tempo perdido com ${c.area}, a demora no atendimento também custa. ` : ''}Com cerca de ${c.estimativa.conversasMes} conversas por mês e um cliente valendo em torno de ${c.estimativa.ticketTexto}, se ${c.estimativa.taxaPercent}% das conversas forem clientes que desistem pela demora, são **${c.estimativa.clientesMes} clientes por mês** e cerca de **${c.estimativa.valorMesTexto} por mês**, ou **${c.estimativa.valorAnoTexto} por ano**. É uma simulação com premissa conservadora, não uma promessa.`);
  } else {
    linhas.push('Você preferiu não informar o valor de cada cliente, então não calculei a perda em reais. Na conversa, fazemos essa conta juntas com os seus números.');
  }
  linhas.push('## Primeiros passos');
  PASSOS[c.porta].forEach(t => linhas.push('- ' + t));
  linhas.push('## Próximo passo');
  linhas.push(`O caminho indicado é o ${c.servico.nome}: ${c.servico.resumo}. Me chame no WhatsApp para conversarmos 15 minutos sobre o seu caso.`);
  return linhas.join('\n');
}
