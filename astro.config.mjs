// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// [CONFIRMAR] domínio: marioschmidt.com.br é a recomendação do seo-geo
// (Presenca/dominio-opcoes-2026-12.md), livre em 26/12, ainda não comprado.
// Trocar aqui se o Tom escolher outro. Canônico, sitemap, schema e llms.txt leem daqui.
export default defineConfig({
  site: 'https://marioschmidt.com.br',
  // SITE_BASE='/mario-schmidt-site' no endereço provisório do GitHub Pages; vazio no domínio final
  base: process.env.SITE_BASE ? '/' + process.env.SITE_BASE.replace(/^.*?([^\\/]+)\/?$/, '$1') : '/',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/privacidade') && !page.includes('/404'),
    }),
  ],
  image: { responsiveStyles: true },
  devToolbar: { enabled: false },
});
