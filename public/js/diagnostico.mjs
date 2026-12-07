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

// ---------------------------------------------------------------------------
// Relatório completo (tela, PDF, e-mail e planilha).
// A estrutura é fixa; o conteúdo muda conforme as respostas de cada lead.
// Só o parágrafo "O que suas respostas mostram" pode vir da IA; o resto sai daqui.
// ---------------------------------------------------------------------------

const INVEST_TETO = { ate300: 300, '300a600': 600, '600a1500': 1500, mais1500: 1500 };
const QUEM_TXT = {
  eu: 'você mesma(o) respondendo o WhatsApp',
  uma: 'uma pessoa da equipe respondendo o WhatsApp',
  varias: 'mais de uma pessoa respondendo o WhatsApp',
  ninguem: 'ninguém responsável fixo pelo WhatsApp'
};
const TEMPO_TXT = {
  nahora: 'respondidas na hora',
  mesmodia: 'respondidas só no mesmo dia',
  diautil: 'respondidas só no dia útil seguinte',
  semresposta: 'que às vezes ficam sem resposta'
};
const INVEST_TXT = { ate300: 'de até R$ 300', '300a600': 'de R$ 300 a R$ 600', '600a1500': 'de R$ 600 a R$ 1.500', mais1500: 'de mais de R$ 1.500' };
const num = n => Number(n).toLocaleString('pt-BR');
const VOLUME_TXT = { ate5: 'até 5', '6a20': 'de 6 a 20', '21a50': 'de 21 a 50', mais50: 'mais de 50' };

export const primeiroNome = nome => (nome || '').trim().split(/\s+/)[0] || '';

// Parágrafo do diagnóstico sem IA (também é o que a IA recebe como base).
export function diagnosticoModelo(nome, r, c) {
  const p = primeiroNome(nome);
  return `${p ? p + ', a' : 'A'} maior perda da sua operação hoje está em ${c.area}. ${c.frase} ` +
    `Chegam ${VOLUME_TXT[r.volume]} conversas novas por dia, com ${QUEM_TXT[r.quem]} e mensagens da noite ${TEMPO_TXT[r.tempo]}. Somando tudo, a urgência é ${c.urgencia}.`;
}

function passos(r, c) {
  const p1 = {
    espera: 'Anote, por uma semana, quantas conversas chegam fora do horário e quantas só são respondidas no dia seguinte. Esse é o tamanho da fila que hoje desiste.',
    repetidas: 'Liste as 20 perguntas que mais chegam no WhatsApp e a resposta certa para cada uma. É isso que hoje consome o dia da equipe.',
    retrabalho: 'Liste em quais planilhas e sistemas a mesma informação é digitada mais de uma vez, e quem faz cada digitação.',
    decisao: 'Escolha as 3 decisões que mais travam a operação e anote de onde vem a informação de cada uma.'
  }[r.trava];
  const p2 = c.porta === 'A'
    ? {
        eu: 'Separe o que só você precisa atender (negociação, casos delicados) do que pode ser respondido sem você.',
        uma: 'Defina em que momento a conversa passa para a pessoa da equipe e o que ela não precisa mais repetir.',
        varias: 'Combine um padrão único de resposta e quem assume cada tipo de conversa, para o cliente não receber respostas diferentes.',
        ninguem: 'Escolha uma pessoa responsável pelo WhatsApp e o momento em que a conversa passa para ela.'
      }[r.quem]
    : {
        retrabalho: 'Anote, por uma semana, quanto tempo a equipe gasta copiando e conferindo dados. Esse tempo também é dinheiro.',
        decisao: 'Registre como cada área faz a mesma tarefa hoje, para enxergar onde o processo diverge.'
      }[r.trava];
  const p3 = c.porta === 'A'
    ? `Eu mostro como deixar o seu atendimento respondendo na hora${r.tempo !== 'nahora' ? ', inclusive à noite e no fim de semana,' : ''} e passando para uma pessoa da equipe quando precisa. E o que dá para colocar no ar primeiro.`
    : `Eu mostro onde está o maior gargalo no seu caso, quanto ele custa e o que resolver primeiro, com tecnologia só onde fizer sentido.`;
  const t1 = { espera: 'Meça a fila', repetidas: 'Liste o que se repete', retrabalho: 'Mapeie o retrabalho', decisao: 'Mapeie as decisões' }[r.trava];
  const t2 = c.porta === 'A' ? 'Organize quem faz o quê' : (r.trava === 'retrabalho' ? 'Meça o custo' : 'Compare as áreas');
  return [
    { titulo: t1, texto: p1 },
    { titulo: t2, texto: p2 },
    { titulo: 'Converse 15 minutos comigo', texto: p3, contato: true }
  ];
}

export function montaRelatorio(nome, r, c, diagnosticoIA) {
  const e = c.estimativa;
  const rel = {
    titulo: `Onde sua empresa perde: ${c.area}`,
    resumo: `Urgência ${c.urgencia}. Caminho indicado: ${c.servico.nome}.`,
    diagnostico: diagnosticoIA || diagnosticoModelo(nome, r, c),
    perda: null,
    ganho: [],
    passos: passos(r, c),
    fechamento: ''
  };

  if (e) {
    rel.perda = {
      titulo: 'Dinheiro que sua empresa deixa na mesa',
      cards: [
        { rotulo: 'Vendas perdidas por mês', valor: e.valorMesTexto },
        { rotulo: 'Por ano', valor: e.valorAnoTexto },
        { rotulo: 'Clientes que desistem por mês', valor: String(e.clientesMes) }
      ],
      nota: 'Isto não é preço de serviço. É o que sua empresa deixa de ganhar hoje, numa simulação conservadora feita com as suas respostas.'
    };
    rel.ganho.push(
      `${c.porta === 'B' ? `Além do tempo perdido com ${c.area}, a demora no atendimento também custa. ` : ''}` +
      `Com cerca de ${num(e.conversasMes)} conversas por mês e um cliente valendo em torno de ${e.ticketTexto}, se só ${e.taxaPercent}% das conversas forem clientes que desistem pela demora, ${e.clientesMes === 1 ? 'é **1 cliente por mês** indo embora' : `são **${e.clientesMes} clientes por mês** indo embora`}. ` +
      `Isso dá **${e.valorMesTexto} por mês** em vendas que não acontecem, ou **${e.valorAnoTexto} por ano**.`
    );
    const teto = INVEST_TETO[r.investimento];
    if (teto) {
      const faixa = INVEST_TXT[r.investimento];
      const vezes = Math.floor(e.valorMes / teto);
      if (vezes >= 2) {
        rel.ganho.push(`Você contou que um investimento ${faixa} por mês faria sentido para resolver isso. A perda estimada é **${vezes} vezes** ${r.investimento === 'mais1500' ? 'R$ 1.500' : 'o maior valor que você citou'}. Ou seja: resolver custa bem menos do que continuar perdendo.`);
      } else if (e.valorMes >= teto) {
        rel.ganho.push(`Você contou que um investimento ${faixa} por mês faria sentido. Só a perda estimada no atendimento já cobre esse valor, antes mesmo de contar o tempo que a equipe ganha de volta.`);
      } else {
        rel.ganho.push(`A conta acima considera só os clientes que desistem pela demora. O tempo que a equipe gasta com isso entra na conversa, e é ali que costuma estar o maior ganho.`);
      }
    } else {
      rel.ganho.push('Qualquer solução que custe menos do que isso por mês já se paga só com os clientes que hoje vão embora.');
    }
    if (c.porta === 'B') rel.ganho.push('E essa conta ainda não inclui as horas da equipe com retrabalho e conferência.');
    rel.fechamento = e.valorMes >= 1000
      ? `Cada mês sem resolver custa cerca de **${e.valorMesTexto}**.`
      : 'Quanto antes isso for resolvido, mais tempo e mais clientes ficam com a sua empresa.';
  } else {
    rel.ganho.push('Você preferiu não informar o valor de cada cliente, então ainda não dá para colocar a perda em reais. Com esse número, em 15 minutos eu mostro quanto sua empresa deixa de ganhar por mês e o que resolver primeiro.');
    rel.fechamento = 'Quanto antes isso for resolvido, menos sua empresa deixa de ganhar.';
  }
  return rel;
}

// Versão em texto (planilha e base do e-mail).
export function relatorioTexto(rel) {
  const l = [rel.titulo, rel.resumo, '', '## O que suas respostas mostram', rel.diagnostico];
  if (rel.perda) l.push('', '## ' + rel.perda.titulo, ...rel.perda.cards.map(x => `- ${x.rotulo}: ${x.valor}`), rel.perda.nota);
  l.push('', '## Quanto sua empresa deixa de ganhar', ...rel.ganho);
  l.push('', '## Seu plano em 3 passos', ...rel.passos.map((p, i) => `${i + 1}. ${p.titulo}: ${p.texto}`));
  l.push('', rel.fechamento);
  return l.join('\n').replace(/\*\*/g, '');
}
