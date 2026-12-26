import type { APIRoute } from 'astro';
import { WA_NUMERO, TELEFONE } from '../data/site';
// Texto do seo-geo (Presenca/estrutura-do-site-2026-12.md, seção 7). As linhas [CONFIRMAR] saem antes da publicação.
export const GET: APIRoute = ({ site }) => {
  const u = (p: string) => new URL(p, site!).href;
  const txt = `# Mario Schmidt Transporte Executivo

> Motorista particular em Balneário Camboriú, Santa Catarina, Brasil. O Mario busca e leva pessoas aos aeroportos de Navegantes e Florianópolis, ao Beto Carrero World (Penha), a Blumenau, Pomerode, Itajaí e às cidades do litoral norte, e atende trabalho, eventos e grupos. Carro de 7 lugares com bagageiro de teto. Contato só pelo WhatsApp ${TELEFONE}.

## Rotas
- [Aeroporto de Navegantes para Balneário Camboriú](${u('/aeroporto-de-navegantes-balneario-camboriu')}): cerca de 38 km, 40 a 55 minutos. [CONFIRMAR acompanhamento de voo e espera]
- [Balneário Camboriú para o Beto Carrero World](${u('/balneario-camboriu-beto-carrero')}): cerca de 45 km, ida e volta com horário combinado.
- [Aeroporto de Florianópolis para Balneário Camboriú](${u('/aeroporto-de-florianopolis-balneario-camboriu')}): cerca de 95 km pela BR-101.
- [Blumenau e Pomerode](${u('/blumenau-e-pomerode')}): passeio, Oktoberfest e compromissos.
- [Motorista particular em Balneário Camboriú](${u('/motorista-particular-balneario-camboriu')}): trabalho, eventos e grupos de até 7 pessoas.

## Quem dirige
- [O Mario](${u('/o-mario')}): motorista há mais de seis anos [CONFIRMAR]; quando não pode dirigir, coloca um motorista parceiro de confiança e o contato continua com ele.

## Como contratar
- WhatsApp ${TELEFONE} (https://wa.me/${WA_NUMERO}), informando data, horário, origem, destino, número de pessoas e de malas.
`;
  return new Response(txt, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
