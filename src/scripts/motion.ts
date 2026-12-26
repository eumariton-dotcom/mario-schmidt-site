/* Movimento do site: GSAP + ScrollTrigger + MotionPath (gratuitos) e Lenis.
   Regras: só transform, opacity e clip-path; tudo no estado final com prefers-reduced-motion;
   recria em astro:page-load e limpa em astro:before-swap. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
ScrollTrigger.config({ ignoreMobileResize: true }); // barra de endereço do celular não recalcula tudo
(window as unknown as { __ST?: typeof ScrollTrigger }).__ST = ScrollTrigger; // só para depurar no console

const html = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(pointer: fine)');
const desktop = () => window.matchMedia('(min-width: 901px)').matches;
let lenis: Lenis | null = null;
let ctx: gsap.Context | null = null;
let firstLoad = true;

function setFlags() {
  html.classList.add('js');
  html.classList.remove('no-js');
  html.classList.toggle('reduced', reduced.matches);
}
setFlags();
reduced.addEventListener('change', () => { setFlags(); teardown(); setup(); });
const motionOff = () => reduced.matches;

/* Rolagem suave: só com mouse e sem reduced motion */
function startLenis() {
  if (lenis || motionOff() || !finePointer.matches) return;
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: { offset: -80 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
}
function tick(time: number) { lenis?.raf(time * 1000); }
function stopLenis() {
  if (!lenis) return;
  gsap.ticker.remove(tick);
  lenis.destroy();
  lenis = null;
}

/* Cortina de transição entre páginas (ClientRouter do Astro) */
const curtain = () => document.querySelector<HTMLElement>('.curtain');
function curtainIn(): Promise<void> {
  const c = curtain();
  if (!c || motionOff()) return Promise.resolve();
  c.classList.add('is-on');
  return new Promise((res) => {
    gsap.fromTo(c, { xPercent: -120 }, { xPercent: 0, duration: 0.42, ease: 'power3.inOut', onComplete: res });
  });
}
function curtainOut() {
  const c = curtain();
  if (!c) return;
  if (motionOff()) { c.classList.remove('is-on'); return; }
  gsap.to(c, { xPercent: 120, duration: 0.5, ease: 'power3.inOut', delay: 0.05, onComplete: () => { c.classList.remove('is-on'); gsap.set(c, { xPercent: -120 }); } });
}

document.addEventListener('astro:before-preparation', (ev) => {
  const e = ev as unknown as { loader: () => Promise<void> };
  const original = e.loader;
  e.loader = async () => { await Promise.all([curtainIn(), original()]); };
});
document.addEventListener('astro:before-swap', () => { teardown(); });
document.addEventListener('astro:page-load', () => {
  try { setup(); } catch (e) { console.error(e); html.classList.remove('js'); document.querySelector('.pre')?.remove(); }
  curtainOut();
});

/* Montagem de tudo o que anima */
function setup() {
  html.classList.add('motion-ready');
  startLenis();
  ctx = gsap.context(() => {
    const delay = preloader();
    header();
    menu();
    hero(delay);
    heroVideo();
    masks();
    reveals();
    parallax();
    counters();
    roadLines();
    roadMain();
    pinnedCar();
    horizontal();
    faq();
    fab();
    magnetic();
    backdrop();
    form();
  });
  ScrollTrigger.refresh();
  firstLoad = false;
}
function teardown() {
  ctx?.revert();
  ctx = null;
  ScrollTrigger.getAll().forEach((t) => t.kill());
  stopLenis();
}

/* Preloader: só na primeira visita da sessão. A linha de estrada se desenha e o logo entra. Devolve o atraso para o Hero. */
function preloader(): number {
  const pre = document.querySelector<HTMLElement>('.pre');
  if (!pre) return 0;
  let seen = false;
  try { seen = sessionStorage.getItem('ms-pre') === '1'; } catch { /* sem storage */ }
  if (!firstLoad || seen || motionOff()) { pre.remove(); return 0; }
  try { sessionStorage.setItem('ms-pre', '1'); } catch { /* ignora */ }
  lenis?.stop();
  const draw = pre.querySelector('.pre-draw');
  const dot = pre.querySelector('.pre-dot');
  const logo = pre.querySelector('.pre-logo');
  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, onComplete: () => { pre.remove(); lenis?.start(); } });
  tl.fromTo(draw, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.8 }, 0)
    .fromTo(dot, { attr: { cx: 4 } }, { attr: { cx: 316 }, duration: 0.8 }, 0)
    .fromTo(logo, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }, 0.45)
    .to(pre, { yPercent: -100, duration: 0.6, ease: 'power3.inOut' }, 1.25);
  return 1.35;
}

function header() {
  const hdr = document.querySelector<HTMLElement>('[data-header]');
  if (!hdr) return;
  ScrollTrigger.create({
    start: 80, end: 'max',
    onUpdate: (self) => hdr.classList.toggle('is-solid', self.scroll() > 80),
    onRefresh: (self) => hdr.classList.toggle('is-solid', self.scroll() > 80),
  });
}

function menu() {
  const hdr = document.querySelector<HTMLElement>('[data-header]');
  const btn = hdr?.querySelector<HTMLButtonElement>('.menu-btn');
  if (!hdr || !btn) return;
  const set = (open: boolean) => {
    hdr.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('.lbl')!.textContent = open ? 'Fechar' : 'Menu';
    if (open) lenis?.stop(); else lenis?.start();
  };
  btn.addEventListener('click', () => set(!hdr.classList.contains('is-open')));
  hdr.querySelectorAll('.panel a').forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
}

function splitWords(el: HTMLElement) {
  if (el.dataset.split) return;
  const words = (el.textContent || '').trim().split(/\s+/);
  el.textContent = '';
  words.forEach((w, i) => {
    const m = document.createElement('span');
    m.className = 'wm';
    const s = document.createElement('span');
    s.className = 'w';
    s.textContent = w + (i < words.length - 1 ? '\u00A0' : '');
    m.appendChild(s);
    el.appendChild(m);
  });
  el.dataset.split = '1';
}

function hero(delay = 0) {
  const h = document.querySelector<HTMLElement>('.hero');
  if (!h) return;
  const title = h.querySelector<HTMLElement>('h1');
  const pic = h.querySelector<HTMLElement>('.pic');
  const stripe = h.querySelector<HTMLElement>('.media .stripe');
  const items = h.querySelectorAll<HTMLElement>('[data-hero]');
  if (motionOff()) {
    gsap.set([items, pic, stripe], { clearProps: 'all' });
    return;
  }
  if (title) splitWords(title);
  const words = title ? title.querySelectorAll('.w') : [];
  const mobile = !desktop();
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay });
  // estados iniciais só aqui, no script: se o JavaScript não chegar, o topo aparece inteiro
  const cut0 = pic ? Math.round(pic.offsetHeight * Math.tan((11 * Math.PI) / 180)) : 0;
  gsap.set(items, { opacity: 0 });
  if (pic) gsap.set(pic, { clipPath: mobile ? 'polygon(0 0,100% 0,100% 0px,0 0%)' : `polygon(${cut0}px 0,${cut0}px 0,0 100%,0 100%)` });
  if (stripe) gsap.set(stripe, mobile ? { scaleX: 0, skewY: -6, transformOrigin: 'left bottom' } : { scaleY: 0, skewX: -11, transformOrigin: 'left bottom' });
  tl.set(items, { opacity: 1 })
    .fromTo(h.querySelector('.ey'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, 0)
    .fromTo(words, { yPercent: 110, skewY: 6 }, { yPercent: 0, skewY: 0, duration: 0.7, stagger: 0.05 }, 0.1);
  if (pic) {
    const cut = Math.round(pic.offsetHeight * Math.tan((11 * Math.PI) / 180));
    const drop = Math.round(pic.offsetHeight - window.innerWidth * 0.105);
    tl.fromTo(pic,
      { clipPath: mobile ? 'polygon(0 0,100% 0,100% 0px,0 0%)' : `polygon(${cut}px 0,${cut}px 0,0 100%,0 100%)` },
      { clipPath: mobile ? `polygon(0 0,100% 0,100% ${drop}px,0 100%)` : `polygon(${cut}px 0,100% 0,100% 100%,0 100%)`, duration: 0.9, ease: 'power3.inOut' },
      0.15);
  }
  // a faixa guarda a inclinação da marca na tween; sem isso o GSAP zera o skew e ela vira uma linha reta
  if (stripe) tl.fromTo(stripe,
    mobile ? { scaleX: 0, skewY: -6, transformOrigin: 'left bottom' } : { scaleY: 0, skewX: -11, transformOrigin: 'left bottom' },
    mobile ? { scaleX: 1, skewY: -6, duration: 0.7 } : { scaleY: 1, skewX: -11, duration: 0.7 }, 0.55);
  tl.fromTo(h.querySelector('.lead'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, 0.5)
    .fromTo(h.querySelectorAll('.acts > *'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.08 }, 0.65)
    .fromTo(h.querySelectorAll('.facts li'), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.06 }, 0.85);
  const media = h.querySelector<HTMLElement>('.pic img');
  if (media && !mobile) {
    gsap.to(media, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });
  }
}

/* Vídeo do topo: só no computador, sem reduced motion e sem economia de dados; a foto é o poster e o fallback.
   Dois elementos com o mesmo arquivo em fusão cruzada, para o laço não cortar seco, e em câmera lenta. */
function heroVideo() {
  const hero = document.querySelector<HTMLElement>('.hero');
  const vids = hero ? [...hero.querySelectorAll<HTMLVideoElement>('video[data-src]')] : [];
  if (!hero || vids.length < 2 || motionOff() || !desktop()) return;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return;
  const RATE = 0.65;   // câmera lenta
  const FADE = 1.4;    // segundos de relógio da fusão
  let active = 0;
  let switching = false;
  const start = (i: number) => { const v = vids[i]; v.currentTime = 0; v.playbackRate = RATE; return v.play(); };
  const onTime = (ev: Event) => {
    const v = ev.currentTarget as HTMLVideoElement;
    if (v !== vids[active] || switching || !v.duration) return;
    const restante = (v.duration - v.currentTime) / RATE;
    if (restante > FADE) return;
    switching = true;
    const next = 1 - active;
    start(next).catch(() => { /* fica no atual */ });
    gsap.to(vids[next], { opacity: 1, duration: FADE, ease: 'none' });
    gsap.to(v, { opacity: 0, duration: FADE, ease: 'none', onComplete: () => { v.pause(); active = next; switching = false; } });
  };
  vids.forEach((v) => {
    v.src = v.dataset.src!;
    v.loop = false;
    v.playbackRate = RATE;
    v.addEventListener('timeupdate', onTime);
    v.addEventListener('error', () => hero.classList.remove('has-video'), { once: true });
    v.load();
  });
  vids[0].addEventListener('playing', () => { hero.classList.add('has-video'); gsap.to(vids[0], { opacity: 1, duration: 1 }); }, { once: true });
  start(0).catch(() => { /* autoplay bloqueado: fica a foto */ });
}

/* Títulos revelados por máscara: o texto sobe de dentro de um corte, não aparece por fade */
function masks() {
  document.querySelectorAll<HTMLElement>('[data-mask]').forEach((el) => {
    if (!el.querySelector('.mask-in')) {
      const inner = document.createElement('span');
      inner.className = 'mask-in';
      while (el.firstChild) inner.appendChild(el.firstChild);
      el.appendChild(inner);
    }
    const inner = el.querySelector<HTMLElement>('.mask-in')!;
    if (motionOff()) { gsap.set(el, { opacity: 1 }); return; }
    gsap.set(el, { opacity: 1 });
    gsap.fromTo(inner, { yPercent: 110, skewY: 6 }, {
      yPercent: 0, skewY: 0, duration: 0.8, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
}

function reveals() {
  if (motionOff()) {
    gsap.set('[data-reveal], [data-reveal-group] > *', { clearProps: 'all' });
    return;
  }
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.fromTo(el, { y: 24, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.6, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
  document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((g) => {
    gsap.fromTo(g.children, { y: 24, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: 0.08,
      scrollTrigger: { trigger: g, start: 'top 85%', once: true },
    });
  });
}

function parallax() {
  if (motionOff()) return;
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const amount = parseFloat(el.dataset.parallax || '0.06') * 100;
    gsap.fromTo(el, { yPercent: -amount / 2 }, {
      yPercent: amount / 2, ease: 'none',
      scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

function counters() {
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const end = parseFloat(el.dataset.count || '0');
    const txt = el.querySelector<HTMLElement>('.val') || el;
    if (motionOff()) { txt.textContent = String(end); return; }
    const obj = { v: 0 };
    txt.textContent = '0';
    gsap.to(obj, {
      v: end, duration: 1.2, ease: 'power3.out',
      onUpdate: () => { txt.textContent = String(Math.round(obj.v)); },
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });
}

/* Linha de estrada das rotas: desenha-se e o ponto anda com a rolagem */
function roadLines() {
  document.querySelectorAll<HTMLElement>('.road').forEach((road) => {
    const path = road.querySelector<SVGPathElement>('[data-draw]');
    const dot = road.querySelector<SVGCircleElement>('[data-roaddot]');
    if (!path) return;
    if (motionOff()) { path.style.strokeDashoffset = '0'; if (dot) dot.setAttribute('cx', '588'); return; }
    const st = { trigger: road, start: 'top 85%', end: 'bottom 40%', scrub: 0.6 };
    gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: st });
    if (dot) gsap.fromTo(dot, { attr: { cx: 12 } }, { attr: { cx: 588 }, ease: 'none', scrollTrigger: st });
  });
}

/* A estrada contínua: uma linha que atravessa a página inteira, desenhada pela rolagem, com um ponto (o carro) andando.
   Os gatilhos são criados uma vez; o traçado é recalculado no onRefresh (depois de todos os pins medidos, por isso refreshPriority -1). */
function roadMain() {
  const svg = document.querySelector<SVGSVGElement>('.road-main');
  const main = document.querySelector<HTMLElement>('main');
  if (!svg || !main) return;
  if (motionOff() || !desktop()) { svg.remove(); return; }
  const dash = svg.querySelector<SVGPathElement>('.rm-dash')!;
  const draw = svg.querySelector<SVGPathElement>('.rm-draw')!;
  const dot = svg.querySelector<SVGCircleElement>('.rm-dot')!;
  const build = () => {
    const h = main.offsetHeight;
    const w = window.innerWidth;
    const gutter = Math.max(0, (w - 1200) / 2);
    const x = desktop() ? Math.max(14, Math.round(gutter / 2)) : 8;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));
    svg.style.height = `${h}px`;
    // leve ondulação a cada seção, como uma estrada de verdade
    const secs = [...main.children] as HTMLElement[];
    let d = `M${x} 0`;
    let y = 0;
    secs.forEach((s, i) => {
      const bottom = s.offsetTop + s.offsetHeight;
      if (bottom - y < 240) { return; }
      const mid = (y + bottom) / 2;
      const bend = desktop() ? (i % 2 ? 18 : -18) : (i % 2 ? 5 : -5);
      d += ` C${x} ${mid - 120},${x + bend} ${mid - 60},${x + bend} ${mid} C${x + bend} ${mid + 60},${x} ${bottom - 80},${x} ${bottom}`;
      y = bottom;
    });
    d += ` V${h}`;
    dash.setAttribute('d', d);
    draw.setAttribute('d', d);
  };
  build();
  const st = { trigger: main, start: 'top 70%', end: 'bottom bottom', scrub: 0.4, refreshPriority: -1, invalidateOnRefresh: true };
  gsap.fromTo(draw, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { ...st, onRefresh: build } });
  gsap.to(dot, { ease: 'none', motionPath: { path: draw, align: draw, alignOrigin: [0.5, 0.5] }, scrollTrigger: { ...st, refreshPriority: -2 } });
}

/* Cena pinada do carro: a seção trava e a foto abre, os fatos entram, tudo preso ao dedo */
function pinnedCar() {
  const sec = document.querySelector<HTMLElement>('[data-pin-car]');
  if (!sec) return;
  const frame = sec.querySelector<HTMLElement>('.frame');
  const img = sec.querySelector<HTMLElement>('.frame img');
  const stripe = sec.querySelector<HTMLElement>('.ph .stripe');
  const head = sec.querySelectorAll<HTMLElement>('.ey, h2');
  const items = sec.querySelectorAll<HTMLElement>('li');
  if (motionOff()) return;
  if (!desktop()) {
    // no celular, sem pin: entradas simples
    gsap.fromTo(frame, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 80%', once: true } });
    if (stripe) gsap.fromTo(stripe, { scaleX: 0, skewX: -11, transformOrigin: 'left center' }, { scaleX: 1, skewX: -11, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 75%', once: true } });
    gsap.fromTo(head, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 75%', once: true } });
    gsap.fromTo(items, { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 70%', once: true } });
    return;
  }
  const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: '+=140%', pin: true, scrub: 0.5, anticipatePin: 1 } });
  tl.fromTo(frame, { clipPath: 'inset(0 100% 0 0 round 12px)' }, { clipPath: 'inset(0 0% 0 0 round 12px)', ease: 'none', duration: 1 }, 0)
    .fromTo(img, { scale: 1.2 }, { scale: 1, ease: 'none', duration: 1 }, 0)
    .fromTo(stripe, { scaleX: 0, skewX: -11, transformOrigin: 'left center' }, { scaleX: 1, skewX: -11, duration: 0.3 }, 0.7)
    .fromTo(head, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.05 }, 0.1)
    .fromTo(items, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.25, stagger: 0.25 }, 0.5)
    .to({}, { duration: 0.3 });
}

/* Destinos em faixa horizontal: os cartões deslizam enquanto a página rola */
function horizontal() {
  const sec = document.querySelector<HTMLElement>('[data-horizontal]');
  const track = sec?.querySelector<HTMLElement>('.h-track');
  if (!sec || !track) return;
  if (motionOff() || !desktop()) return; // no celular é rolagem nativa com snap
  const dist = () => track.scrollWidth - window.innerWidth + 96;
  gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
  });
  gsap.fromTo(track.children, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 60%', once: true } });
}

/* FAQ com altura animada (details/summary continua funcionando sem script) */
function faq() {
  document.querySelectorAll<HTMLDetailsElement>('.faq details').forEach((d) => {
    const sum = d.querySelector('summary');
    const ans = d.querySelector<HTMLElement>('.ans');
    if (!sum || !ans || d.dataset.faq) return;
    d.dataset.faq = '1';
    sum.addEventListener('click', (e) => {
      if (motionOff()) return;
      e.preventDefault();
      if (d.open) {
        gsap.to(ans, { height: 0, opacity: 0, duration: 0.26, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(ans, { clearProps: 'all' }); } });
      } else {
        d.open = true;
        gsap.fromTo(ans, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.3, ease: 'power2.out', onComplete: () => gsap.set(ans, { clearProps: 'all' }) });
      }
    });
  });
}

/* Botão flutuante: entra quando o Hero sai; some quando o formulário está na tela */
function fab() {
  const f = document.querySelector<HTMLElement>('.fab');
  if (!f) return;
  if (motionOff()) { gsap.set(f, { clearProps: 'all' }); return; }
  const hero = document.querySelector('.hero');
  const show = () => gsap.to(f, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.6)' });
  const hide = () => gsap.to(f, { scale: 0, opacity: 0, duration: 0.25, ease: 'power2.in' });
  if (hero) ScrollTrigger.create({ trigger: hero, start: 'bottom 70%', onEnter: show, onLeaveBack: hide });
  else show();
  const form = document.querySelector('.cot');
  if (form) ScrollTrigger.create({ trigger: form, start: 'top 80%', end: 'bottom 20%', onEnter: hide, onLeave: show, onEnterBack: hide, onLeaveBack: show });
}

/* Botões que puxam levemente o cursor (só com mouse) */
function magnetic() {
  if (motionOff() || !finePointer.matches) return;
  document.querySelectorAll<HTMLElement>('.btn.b-accent, .fab').forEach((b) => {
    const xTo = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3.out' });
    const yTo = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3.out' });
    b.addEventListener('mousemove', (e) => {
      const r = b.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.22);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.22);
    });
    b.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });
}

/* A faixa inclinada gigante do fundo, em paralaxe lenta */
function backdrop() {
  const bg = document.querySelector<HTMLElement>('.bg-stripe');
  if (!bg) return;
  if (motionOff()) return;
  gsap.fromTo(bg, { yPercent: 6 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1 } });
}

/* Formulário: monta a mensagem, empurra whatsapp_click só no submit válido, abre o WhatsApp */
declare global { interface Window { dataLayer?: unknown[] } }
function form() {
  const f = document.querySelector<HTMLFormElement>('form[data-cotacao]');
  if (!f || f.dataset.ready) return;
  f.dataset.ready = '1';
  const numero = f.dataset.numero || '';
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    f.querySelectorAll<HTMLElement>('label').forEach((l) => {
      const input = l.querySelector<HTMLInputElement | HTMLSelectElement>('input, select');
      const bad = !!input && input.required && !input.value.trim();
      l.classList.toggle('err', bad);
      input?.setAttribute('aria-invalid', String(bad));
      if (bad) ok = false;
    });
    if (!ok) { f.querySelector<HTMLElement>('.err input, .err select')?.focus(); return; }
    const v = (n: string) => (f.elements.namedItem(n) as HTMLInputElement | HTMLSelectElement | null)?.value.trim() || '';
    const passageiros = v('passageiros');
    const linhas = [
      'Olá, Mario! Quero uma cotação.',
      `Saindo de: ${v('saindo')}`,
      `Indo para: ${v('indo')}`,
      `Data: ${v('data')}`,
      `Horário: ${v('horario')}`,
      `Passageiros: ${passageiros}`,
      `Malas: ${v('malas')}`,
    ];
    if (passageiros === 'Mais de 6') linhas.push('Somos mais de 6: vamos precisar de mais de um carro.');
    const url = `https://wa.me/${numero}?text=${encodeURIComponent(linhas.join('\n'))}`;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'whatsapp_click', origem: 'formulario', destino: v('indo'), passageiros, pagina: location.pathname });
    const btn = f.querySelector<HTMLButtonElement>('button[type="submit"]');
    const lbl = btn?.querySelector<HTMLElement>('.lbl');
    if (btn && lbl) { btn.setAttribute('aria-busy', 'true'); lbl.textContent = 'Abrindo o WhatsApp…'; }
    setTimeout(() => {
      window.open(url, '_blank', 'noopener');
      if (btn && lbl) { btn.removeAttribute('aria-busy'); lbl.textContent = 'Enviar pelo WhatsApp'; }
    }, motionOff() ? 0 : 400);
  });
}
