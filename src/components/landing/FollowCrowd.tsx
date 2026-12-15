/* eslint-disable @typescript-eslint/no-explicit-any */
/* A mesma turma do hero continua caminhando, só que agora presa à base da janela:
   conforme as dobras passam, alguns vão ficando para trás (saem andando) até restarem 1 ou 2.
   Mesmo tamanho, mesma caminhada e mesmo esmaecimento por profundidade do hero. */
import { useEffect, useRef } from 'react';

const PEEPS = Array.from({ length: 20 }, (_, i) => `/landing/peeps/p${i + 1}.svg`);
/* quantos caminhantes por dobra, na ordem em que aparecem na página */
const PLAN: [string, number][] = [['metodo', 16], ['fases', 12], ['recursos', 9], ['como-usar', 6], ['duvidas', 4]];
const LAST = 2;

export function FollowCrowd() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let seed = (Math.random() * 1e9) | 0;
    const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    let W = innerWidth, SC = Math.max(0.55, Math.min(1, W / 1100));
    const MAX = W < 640 ? 8 : PLAN[0][1];
    const P: any[] = [];
    const fade = (p: any) => `blur(${Math.max(0, (74 - p.t) * 0.045).toFixed(2)}px) contrast(${(0.36 + 0.3 * p.depth).toFixed(2)}) brightness(${(1 / (0.68 + 0.15 * p.depth)).toFixed(2)})`;
    function place(p: any, anywhere: boolean) {
      p.t = 31 + rnd() * 54; p.depth = (p.t - 31) / 54; p.w = (146 + (p.t - 31.8) * 2.62) * SC; p.h = p.w * 1.35;
      p.dir = rnd() < 0.5 ? 1 : -1; p.speed = 108 / (12 + rnd() * 26); p.x = anywhere ? -4 + rnd() * 108 : p.dir > 0 ? -10 : 110;
      p.ph = rnd() * 6.283; p.f = 1.5 + p.speed * 0.22; p.leaving = false; p.gone = false;
      p.el.style.cssText = `top:${(150 + p.depth * 80).toFixed(1)}px;width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px;z-index:${p.t | 0}`;
      p.img.src = PEEPS[(rnd() * PEEPS.length) | 0]; p.img.style.filter = fade(p); p.img.style.transform = `scaleX(${p.dir})`;
    }
    for (let i = 0; i < MAX; i++) {
      const el = document.createElement('div'); el.className = 'pw';
      el.innerHTML = '<div class="pe"><img alt="" draggable="false" decoding="async"></div>';
      root.appendChild(el);
      const p: any = { el, pe: el.firstChild as HTMLElement, img: el.querySelector('img')! };
      place(p, true); P.push(p);
    }

    /* alvo de caminhantes conforme a dobra que está na parte de baixo da janela */
    let target = MAX, heroEl: HTMLElement | null = null, secs: [HTMLElement, number][] = [];
    const lookup = () => {
      heroEl = document.querySelector('.tblh');
      secs = PLAN.map(([id, n]) => [document.getElementById(id), W < 640 ? Math.min(n, 8) : n] as [HTMLElement, number]).filter((x) => x[0]);
    };
    lookup();
    const onScroll = () => {
      if (!heroEl) return;
      const hb = heroEl.getBoundingClientRect().bottom;
      root.style.opacity = String(Math.max(0, Math.min(1, (innerHeight - hb) / 220)));
      let n = LAST; const probe = innerHeight * 0.7;
      for (const [el, c] of secs) { if (el.getBoundingClientRect().bottom > probe) { n = c; break; } }
      target = n;
    };
    onScroll(); addEventListener('scroll', onScroll, { passive: true });
    const onResize = () => { W = innerWidth; SC = Math.max(0.55, Math.min(1, W / 1100)); lookup(); onScroll(); };
    addEventListener('resize', onResize);

    let raf = 0, last = performance.now(), now = 0;
    const loop = (ms: number) => {
      const dt = Math.min(0.25, Math.max(0, (ms - last) / 1000)); last = ms;
      raf = requestAnimationFrame(loop);
      if (+root.style.opacity <= 0) return;
      now += dt;
      /* quem passa do alvo começa a sair; se o alvo sobe de novo, volta quem ainda estava na tela */
      const active = P.filter((p) => !p.leaving && !p.gone);
      while (active.length > target) { const p = active.pop(); p.leaving = true; }
      const free = P.filter((p) => p.gone);
      while (active.length < target) {
        const back = P.find((p) => p.leaving);
        if (back) { back.leaving = false; active.push(back); continue; }
        const p = free.pop(); if (!p) break; place(p, false); active.push(p);
      }
      for (const p of P) {
        if (p.gone) { p.el.style.visibility = 'hidden'; continue; }
        p.el.style.visibility = 'visible';
        const s = Math.sin(now * Math.PI * p.f + p.ph), bob = -Math.abs(s) * (1.5 + 2.5 * p.depth);
        p.x += p.dir * p.speed * (p.leaving ? 3.5 : 1) * dt;
        if (p.x > 111 || p.x < -11) { if (p.leaving) { p.gone = true; continue; } place(p, false); }
        const px = (p.x / 100) * W, y = -p.h / 2 + bob;
        p.pe.style.transform = `translate3d(${(px - p.w / 2).toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(s * 0.7).toFixed(2)}deg)`;
      }
    };
    raf = requestAnimationFrame(loop);

    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); root.innerHTML = ''; };
  }, []);

  return <div ref={ref} className="lp-follow" aria-hidden="true" />;
}
