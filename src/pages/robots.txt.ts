import type { APIRoute } from 'astro';
import { PREVIEW } from '../lib/url';
// Sem bloquear robô de IA: decisão do seo-geo (estrutura, seção 7); o Tom pode reverter.
export const GET: APIRoute = ({ site }) =>
  new Response(PREVIEW ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap-index.xml', site!).href}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
