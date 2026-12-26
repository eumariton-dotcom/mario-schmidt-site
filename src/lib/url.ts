// Caminho base do site. '/' no domínio final; '/mario-schmidt-site' no endereço provisório do GitHub Pages.
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const u = (p: string) => `${base}${p}`;
export const PREVIEW = import.meta.env.PUBLIC_PREVIEW === '1';
