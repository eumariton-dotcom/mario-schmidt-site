// Dados do site. Tudo o que é fato do negócio e ainda não veio do Mario leva [CONFIRMAR]
// e NÃO vai ao ar (plano de 90 dias, seção Riscos). Fonte: Presenca/estrutura-do-site-2026-12.md,
// brand book e recados do gestor no quadro (25/12/2026).

export const MARCA = 'Mario Schmidt';
export const MARCA_EXTENSO = 'Mario Schmidt Transporte Executivo';
export const CIDADE = 'Balneário Camboriú';
export const TELEFONE = '(47) 99770-4544';
export const TELEFONE_E164 = '+55-47-99770-4544';
export const WA_NUMERO = '5547997704544';

/** Mensagem pronta do WhatsApp. A rota da página entra no texto (proposta do gestor; decisão do Tom). */
export function waLink(saindoDe = '', indoPara = '', extra = '') {
  const linhas = [
    'Olá, Mario! Quero uma cotação.',
    `Saindo de: ${saindoDe}`,
    `Indo para: ${indoPara}`,
    'Data: ',
    'Horário: ',
    'Passageiros: ',
    'Malas: ',
  ];
  if (extra) linhas.push(extra);
  return `https://wa.me/${WA_NUMERO}?text=${encodeURIComponent(linhas.join('\n'))}`;
}

export type Pergunta = { q: string; a: string; confirmar?: boolean };

export type Rota = {
  slug: string;
  curto: string;            // como aparece em cartão, menu e rodapé
  title: string;            // <title>, até 60 caracteres
  h1: string;
  meta: string;             // até 155 caracteres
  origem: string;
  destino: string;
  tipo: 'rota' | 'servico';
  km?: number;              // aproximado, observado em guias em 25/12; conferir com o Mario
  minutos?: string;         // texto, ex.: "40 a 55 min"
  minutosNumero?: number;   // para o contador
  heroFato: string;         // uma frase de fato para o Hero
  comoFunciona: string[];   // 3 parágrafos; rascunho do designer até o seo-geo entregar os textos
  faq: Pergunta[];
  schemaNome: string;
  areaServed: string[];
  ordem: number;
};

const FAQ_GERAL: Pergunta[] = [
  { q: 'Como eu reservo?', a: 'Pelo WhatsApp. Você manda data, horário, origem, destino, quantas pessoas e quantas malas, e eu confirmo com o valor. [CONFIRMAR se pede sinal]', confirmar: true },
  { q: 'Quantas pessoas e quantas malas cabem no carro?', a: '[CONFIRMAR com o Mario: pergunta 8 da ficha. Até 6 passageiros, mais o motorista; malas no porta-malas e no bagageiro de teto.]', confirmar: true },
  { q: 'Você atende de madrugada e nos fins de semana?', a: '[CONFIRMAR com o Mario: pergunta 14 da ficha.]', confirmar: true },
  { q: 'Como funciona o pagamento?', a: '[CONFIRMAR com o Mario: pergunta 5 da ficha. Pix, cartão, dinheiro, sinal.]', confirmar: true },
  { q: 'E se você não puder me atender?', a: 'Eu coloco um motorista parceiro de confiança e o contato continua comigo: horário, valor e quem vai buscar você.' },
  { q: 'Tem cadeirinha ou assento de elevação?', a: '[CONFIRMAR com o Mario: pergunta 8 da ficha.]', confirmar: true },
  { q: 'Posso cancelar ou mudar o horário?', a: '[CONFIRMAR com o Mario: pergunta 9 da ficha.]', confirmar: true },
];

const FAQ_AEROPORTO = (aeroporto: string, tempo: string): Pergunta[] => [
  { q: 'Onde você me espera no desembarque?', a: `[CONFIRMAR com o Mario onde ele espera no ${aeroporto}.]`, confirmar: true },
  { q: 'E se o meu voo atrasar?', a: '[CONFIRMAR com o Mario: acompanha o voo? cobra espera? Pergunta 9 da ficha.]', confirmar: true },
  { q: `Quanto tempo leva do ${aeroporto} a Balneário Camboriú?`, a: `${tempo}, dependendo do horário e do trânsito. [CONFIRMAR com o Mario]`, confirmar: true },
  { q: `Quanto custa o transfer do ${aeroporto} para Balneário Camboriú?`, a: '[CONFIRMAR com o Mario: pergunta 5. Se ele preferir não expor: "Depende do horário, de quantas pessoas e malas. Me chame no WhatsApp e eu respondo na hora."]', confirmar: true },
  { q: 'Você faz o caminho de volta, para o embarque?', a: 'Sim. Eu busco no seu endereço e deixo no embarque. [CONFIRMAR a antecedência que o Mario pede]', confirmar: true },
  { q: 'Somos 6 com malas grandes: cabe?', a: 'É para isso que o carro tem 7 lugares e bagageiro de teto. [CONFIRMAR quantas malas cabem com 6 passageiros]', confirmar: true },
];

export const ROTAS: Rota[] = [
  {
    slug: 'aeroporto-de-navegantes-balneario-camboriu',
    curto: 'Aeroporto de Navegantes',
    title: 'Transfer Aeroporto de Navegantes para Balneário Camboriú · Mario Schmidt',
    h1: 'Do Aeroporto de Navegantes a Balneário Camboriú, em carro de 7 lugares',
    meta: 'Eu busco você no desembarque de Navegantes e levo até o seu endereço em Balneário Camboriú. Acompanho o voo. Sete lugares e bagageiro de teto. Chame no WhatsApp.',
    origem: 'Aeroporto de Navegantes',
    destino: 'Balneário Camboriú',
    tipo: 'rota',
    km: 38,
    minutos: '40 a 55 min',
    minutosNumero: 55,
    heroFato: 'Cerca de 38 km. Eu espero no desembarque e levo até a porta.',
    comoFunciona: [
      'Pousou? Eu já estou esperando. [CONFIRMAR onde o Mario espera: saguão de desembarque, com placa com o nome?] Você me manda o número do voo quando reserva, e eu acompanho a chegada. [CONFIRMAR]',
      'Se o voo atrasar, [CONFIRMAR: o Mario ajusta o horário sem custo? cobra espera a partir de quanto tempo?]. As malas grandes vão no bagageiro de teto; dentro do carro sobra lugar para até 6 pessoas.',
      'Na volta, eu busco no seu endereço em Balneário Camboriú e deixo no embarque de Navegantes com a antecedência que você pedir. [CONFIRMAR antecedência sugerida pelo Mario]',
    ],
    faq: FAQ_AEROPORTO('Aeroporto de Navegantes', 'Cerca de 40 a 55 minutos'),
    schemaNome: 'Transfer do Aeroporto de Navegantes para Balneário Camboriú',
    areaServed: ['Navegantes', 'Balneário Camboriú'],
    ordem: 1,
  },
  {
    slug: 'balneario-camboriu-beto-carrero',
    curto: 'Beto Carrero World',
    title: 'Transporte de Balneário Camboriú para o Beto Carrero World · Mario Schmidt',
    h1: 'A família inteira no mesmo carro até o Beto Carrero World',
    meta: 'Ida e volta de Balneário Camboriú ao Beto Carrero World, em Penha, com horário combinado. Carro de 7 lugares para a família ou o grupo. Chame no WhatsApp.',
    origem: 'Balneário Camboriú',
    destino: 'Beto Carrero World',
    tipo: 'rota',
    km: 45,
    minutos: 'cerca de 40 min',
    minutosNumero: 40,
    heroFato: 'Cerca de 45 km até Penha. Horário de ida e de volta combinados.',
    comoFunciona: [
      'Eu busco todo mundo no mesmo endereço em Balneário Camboriú, no horário certo para chegar na abertura do parque. [CONFIRMAR hora de saída sugerida pelo Mario]',
      'Carrinho de bebê, cooler e mochilas vão no porta-malas e no bagageiro. [CONFIRMAR] O ingresso você compra no site do parque; eu não vendo ingresso. [CONFIRMAR]',
      'Na volta, [CONFIRMAR: o Mario espera no parque ou volta para buscar no horário combinado?]. Dá para passar na praia de Penha ou em Balneário Piçarras no caminho. [CONFIRMAR]',
    ],
    faq: [
      { q: 'Você espera no parque ou volta para buscar?', a: '[CONFIRMAR com o Mario.]', confirmar: true },
      { q: 'Que horas saímos para chegar na abertura?', a: '[CONFIRMAR: o parque abre às 10h na maior parte dos dias (conferir no calendário do parque); a resposta diz a hora de saída de Balneário Camboriú.]', confirmar: true },
      { q: 'Cabe carrinho de bebê e cooler?', a: '[CONFIRMAR com o Mario.]', confirmar: true },
      { q: 'Você vende o ingresso?', a: '[CONFIRMAR: não; o ingresso é comprado no site do parque.]', confirmar: true },
      { q: 'Dá para passar em outro lugar na volta?', a: '[CONFIRMAR: praia de Penha, Balneário Piçarras.]', confirmar: true },
    ],
    schemaNome: 'Transporte de Balneário Camboriú para o Beto Carrero World',
    areaServed: ['Balneário Camboriú', 'Penha'],
    ordem: 2,
  },
  {
    slug: 'aeroporto-de-florianopolis-balneario-camboriu',
    curto: 'Aeroporto de Florianópolis',
    title: 'Transfer Aeroporto de Florianópolis para Balneário Camboriú · Mario Schmidt',
    h1: 'Do Aeroporto de Florianópolis a Balneário Camboriú, de porta a porta',
    meta: 'Cerca de 95 km pela BR-101 em carro de 7 lugares com bagageiro. Espero no desembarque de Florianópolis e levo até Balneário Camboriú ou a região. Chame no WhatsApp.',
    origem: 'Aeroporto de Florianópolis',
    destino: 'Balneário Camboriú',
    tipo: 'rota',
    km: 95,
    minutos: '1h15 a 1h30',
    minutosNumero: 90,
    heroFato: 'Cerca de 95 km pela BR-101. Eu espero no desembarque.',
    comoFunciona: [
      'Eu espero você no desembarque do Aeroporto de Florianópolis [CONFIRMAR onde] e seguimos pela BR-101 até Balneário Camboriú ou a cidade da região que você precisar.',
      'O trajeto leva de 1h15 a 1h30, dependendo do horário. [CONFIRMAR] Se o voo atrasar, [CONFIRMAR como o Mario trata].',
      'Na volta, busco no seu endereço e deixo no embarque com a antecedência combinada. [CONFIRMAR]',
    ],
    faq: FAQ_AEROPORTO('Aeroporto de Florianópolis', 'Cerca de 1h15 a 1h30'),
    schemaNome: 'Transfer do Aeroporto de Florianópolis para Balneário Camboriú',
    areaServed: ['Florianópolis', 'Balneário Camboriú'],
    ordem: 3,
  },
  {
    slug: 'blumenau-e-pomerode',
    curto: 'Blumenau e Pomerode',
    title: 'Motorista de Balneário Camboriú para Blumenau e Pomerode · Mario Schmidt',
    h1: 'Blumenau e Pomerode com motorista, no seu horário',
    meta: 'Passeio, Oktoberfest ou compromisso em Blumenau e Pomerode saindo de Balneário Camboriú. Busco, espero e levo de volta. Carro de 7 lugares. Chame no WhatsApp.',
    origem: 'Balneário Camboriú',
    destino: 'Blumenau e Pomerode',
    tipo: 'rota',
    minutos: 'cerca de 1 hora até Blumenau',
    minutosNumero: 60,
    heroFato: 'Cerca de 1 hora até Blumenau. Eu busco, espero e trago de volta.',
    comoFunciona: [
      'Passeio pelo Vale, Oktoberfest ou reunião de trabalho: eu busco em Balneário Camboriú, levo e fico à disposição. [CONFIRMAR: por hora ou por roteiro? pergunta 5]',
      'Na Oktoberfest, [CONFIRMAR: o Mario espera até o fim e traz de volta?].',
      'Pomerode fica a cerca de 30 km de Blumenau; dá para fazer as duas cidades no mesmo dia. [CONFIRMAR]',
    ],
    faq: [
      { q: 'Como funciona o passeio: por hora ou por roteiro?', a: '[CONFIRMAR com o Mario: pergunta 5 da ficha.]', confirmar: true },
      { q: 'Na Oktoberfest, você espera até o fim e traz de volta?', a: '[CONFIRMAR com o Mario.]', confirmar: true },
      { q: 'Quanto tempo de Balneário Camboriú a Blumenau?', a: 'Cerca de 1 hora. [CONFIRMAR com o Mario]', confirmar: true },
    ],
    schemaNome: 'Motorista de Balneário Camboriú para Blumenau e Pomerode',
    areaServed: ['Balneário Camboriú', 'Blumenau', 'Pomerode'],
    ordem: 4,
  },
  {
    slug: 'motorista-particular-balneario-camboriu',
    curto: 'Motorista em Balneário Camboriú',
    title: 'Motorista Particular em Balneário Camboriú · Mario Schmidt',
    h1: 'Motorista particular em Balneário Camboriú, com hora marcada',
    meta: 'Trabalho, eventos e grupos de até 7 pessoas em Balneário Camboriú e no litoral norte. O Mario dirige ou coloca um motorista parceiro de confiança. Chame no WhatsApp.',
    origem: 'Balneário Camboriú',
    destino: 'Onde você precisar',
    tipo: 'servico',
    heroFato: 'Reuniões, feiras, jantares e grupos. Eu aguardo e levo de volta.',
    comoFunciona: [
      'Você me diz o horário e os endereços; eu busco, aguardo o tempo que precisar e levo de volta. [CONFIRMAR como cobra a espera: pergunta 5]',
      'Grupo maior que 6 pessoas? Eu chamo motoristas parceiros de confiança, e o combinado continua comigo.',
      'Carro de 7 lugares com bagageiro de teto: cabe a equipe da feira com o material, ou a família inteira para o jantar. [CONFIRMAR itens do carro: pergunta 8]',
    ],
    faq: FAQ_GERAL,
    schemaNome: 'Motorista particular em Balneário Camboriú',
    areaServed: ['Balneário Camboriú', 'Itajaí', 'Camboriú', 'Itapema'],
    ordem: 5,
  },
];

export const rotasPorOrdem = [...ROTAS].sort((a, b) => a.ordem - b.ordem);
export const rotasDeTrajeto = rotasPorOrdem.filter((r) => r.tipo === 'rota');

export const SERVICOS = [
  { icone: 'plane', titulo: 'Aeroportos', texto: 'Navegantes e Florianópolis. Espero você no desembarque.' },
  { icone: 'ticket', titulo: 'Parques e passeios', texto: 'Beto Carrero, Pomerode, Blumenau. Vou e volto no seu horário.' },
  { icone: 'briefcase', titulo: 'Trabalho e eventos', texto: 'Reuniões, feiras e jantares. Aguardo e levo de volta.' },
  { icone: 'users', titulo: 'Grupos', texto: 'Mais de um carro? Chamo motoristas parceiros de confiança.' },
];

export const FAQ_INICIAL: Pergunta[] = FAQ_GERAL.slice(0, 5);

export const NAV = [
  { href: '/#servicos', texto: 'Serviços' },
  { href: '/#destinos', texto: 'Destinos' },
  { href: '/#o-carro', texto: 'O carro' },
  { href: '/o-mario', texto: 'Quem dirige' },
  { href: '/#duvidas', texto: 'Dúvidas' },
];

/** Cidades da área de atendimento (schema LocalBusiness), da estrutura do seo-geo. */
export const AREA_SERVED = ['Balneário Camboriú', 'Itajaí', 'Navegantes', 'Penha', 'Blumenau', 'Pomerode', 'Florianópolis'];
