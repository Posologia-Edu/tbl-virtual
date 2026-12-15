/* eslint-disable @typescript-eslint/no-explicit-any */
/* Hero animado do TBL Virtual.
   Uma turma caminha; sobre um aluno surge um sinal da atividade (aposta no iRAT,
   equipe no tRAT, caso de Aplicação), a IA digita a questão, ela voa em arco
   do professor até o aluno e a resposta da equipe volta.
   Adaptado do padrão "cold-email-crowd-hero" (21st.dev) — multidões Open Peeps (CC0),
   hospedadas localmente em /public/landing/peeps. */
import { useEffect, useRef } from "react";
import { animate, stagger } from "motion";
import { GraduationCap } from "lucide-react";

const PEEPS = Array.from({ length: 20 }, (_, i) => `/landing/peeps/p${i + 1}.svg`);

type Tone = "irat" | "trat" | "app" | "plain";
export type Reach = { tag: string; tc: Tone; signal: string; lab: string; line: string; rtag: string; rc: Tone; reply: string };

const DEFAULT_DATA: Reach[] = [
  { tag: "iRAT", tc: "irat", signal: "Ana apostou 3 pts na alternativa C", lab: "IA · Questão", line: "Qual a conduta inicial na anafilaxia?", rtag: "tRAT", rc: "trat", reply: "Equipe raspou a C: acerto de primeira!" },
  { tag: "iRAT", tc: "irat", signal: "Bruno dividiu 2 + 2 pts entre B e D", lab: "IA · Questão", line: "Qual enzima metaboliza a varfarina?", rtag: "tRAT", rc: "trat", reply: "Acertaram na 2ª tentativa — 2 pontos" },
  { tag: "Aplicação", tc: "app", signal: "Equipe 3 está analisando o caso clínico", lab: "IA · Caso clínico", line: "Paciente de 67 anos, em uso de AAS e…", rtag: "V/F", rc: "app", reply: "Decisão da equipe: Verdadeiro" },
  { tag: "Ranking", tc: "plain", signal: "Carla subiu 3 posições no ranking", lab: "Nota ponderada", line: "iRAT 30% · tRAT 40% · Aplicação 30%", rtag: "Relatório", rc: "irat", reply: "Notas finais calculadas automaticamente" },
];

const CSS = `
.tblh{--base:#f5f9f4;--c1:#b5d98c;--c2:#8cc5a6;--c3:#c6e4f1;--c4:#eef5e2;--ac:46,125,91;--route2:#256b4c;--tint:#e6f1eb;--rline:#cfe4d8;--route:rgb(var(--ac));--panel:#fff;--ink:#37352f;--ink2:#504e49;--muted:#6b6a65}
.tblh,.tblh *{box-sizing:border-box}
.tblh{position:relative;width:100%;min-height:100vh;overflow-x:clip;z-index:4;background:var(--base);color:var(--ink);font-family:Inter,ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased;padding-top:112px}
.tblh .bg{position:absolute;inset:0;overflow:hidden;background:var(--base)}
.tblh .bg i{position:absolute;border-radius:50%;filter:blur(80px);opacity:.18;will-change:transform}
.tblh .b1{left:-14%;top:48%;width:58%;height:84%;background:var(--c1);animation:tblh-d1 24s ease-in-out infinite alternate}
.tblh .b2{left:24%;top:58%;width:54%;height:76%;background:var(--c2);animation:tblh-d2 28s ease-in-out infinite alternate}
.tblh .b3{right:-16%;top:42%;width:56%;height:88%;background:var(--c3);animation:tblh-d3 26s ease-in-out infinite alternate}
.tblh .b4{left:52%;top:52%;width:26%;height:36%;background:var(--c4);animation:tblh-d2 20s ease-in-out infinite alternate-reverse}
.tblh .dome{position:absolute;left:-28%;right:-28%;top:-52%;height:112%;border-radius:50%;background:radial-gradient(closest-side,#fff 64%,rgba(255,255,255,.86) 78%,rgba(255,255,255,0) 100%)}
.tblh .grain{position:absolute;inset:0;width:100%;height:100%;opacity:.06}
@keyframes tblh-d1{to{transform:translate(9%,-7%) scale(1.08)}}
@keyframes tblh-d2{to{transform:translate(-8%,-5%) scale(1.1)}}
@keyframes tblh-d3{to{transform:translate(-7%,6%) scale(1.06)}}
.tblh .fx{position:absolute;z-index:3;left:0;top:0;width:100%;height:100%;pointer-events:none}
.tblh .hero{position:relative;z-index:6;text-align:center;padding:0 20px}
.tblh .kick{display:inline-flex;align-items:center;gap:10px;font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--ink2)}
.tblh .kick i{width:6px;height:6px;border-radius:50%;background:var(--route);box-shadow:0 0 0 4px rgba(var(--ac),.16)}
.tblh h1{margin:18px 0 0;font-family:"Source Serif 4",ui-serif,Georgia,serif;font-size:clamp(40px,5.7vw,84px);line-height:1.06;letter-spacing:-.03em;font-weight:400}
.tblh h1 .w{display:inline-block}
.tblh h1 em{font-style:italic;color:var(--route)}
.tblh .ph{position:relative;white-space:nowrap}
.tblh .ph::after{content:"";position:absolute;z-index:-1;left:-.04em;right:-.04em;bottom:.09em;height:.3em;border-radius:.08em;background:var(--rline);transform:scaleX(0);transform-origin:0 50%;opacity:0}
.tblh .ph.hit::after{animation:tblh-mark 1.8s cubic-bezier(.5,0,.2,1)}
.tblh .ph.lit::after{transform:none;opacity:1}
@keyframes tblh-mark{0%{transform:scaleX(0);opacity:1}28%{transform:scaleX(1);opacity:1}76%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}
.tblh .lead{max-width:760px;margin:22px auto 0;font-size:clamp(16px,1.35vw,18px);line-height:1.6;color:var(--muted)}
.tblh .ctas{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:26px}
.tblh .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:48px;padding:0 22px;border-radius:12px;border:1px solid rgba(55,53,47,.1);background:rgba(255,255,255,.72);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:var(--ink);font:inherit;font-size:15.5px;font-weight:600;cursor:pointer;transition:background .2s,transform .35s cubic-bezier(.3,1.6,.5,1),box-shadow .3s}
.tblh .btn:hover{background:#fff}
.tblh .btn.pri{border-color:transparent;background:var(--route);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 10px 24px -10px rgba(var(--ac),.75)}
.tblh .btn.pri:hover{background:var(--route2);transform:translateY(-1px);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 16px 30px -10px rgba(var(--ac),.8)}
.tblh .btn:focus-visible{outline:2px solid var(--route);outline-offset:2px}
.tblh .stage{position:relative;height:500px;margin-top:30px}
.tblh .beacon{position:absolute;z-index:5;left:50%;top:6px;width:60px;height:60px;margin-left:-30px}
.tblh .btile{width:100%;height:100%;border-radius:18px;background:var(--route);display:grid;place-items:center;color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 0 6px rgba(255,255,255,.6),0 0 0 7px rgba(var(--ac),.16),0 18px 34px -12px rgba(var(--ac),.75)}
.tblh .compose{position:absolute;z-index:5;left:50%;top:82px;pointer-events:none}
.tblh .cen{position:absolute;left:0;top:0;transform:translateX(-50%);width:max-content}
.tblh .cbox{display:flex;align-items:center;gap:8px;height:30px;padding:0 13px 0 5px;border-radius:999px;background:rgba(255,255,255,.92);border:1px solid rgba(55,53,47,.08);box-shadow:0 14px 30px -14px rgba(30,40,35,.4);font-size:13px;white-space:nowrap;transform:scale(0);transform-origin:50% 0;max-width:92vw}
.tblh .cbox .lab{height:20px;padding:0 8px;border-radius:999px;background:var(--tint);color:var(--route2);font:500 11px/20px "JetBrains Mono",ui-monospace,monospace}
.tblh .caret{width:1.5px;height:14px;margin-left:-6px;background:var(--route);animation:tblh-blink 1s steps(1) infinite}
@keyframes tblh-blink{50%{opacity:0}}
.tblh .crowd{position:absolute;z-index:2;left:0;right:0;top:132px;height:360px;pointer-events:none}
.tblh .pw{position:absolute;left:0}
.tblh .pe{width:100%;height:100%;will-change:transform;transform-origin:50% 88%}
.tblh .hp{position:relative;width:100%;height:100%}
.tblh .pw img{display:block;width:100%;height:100%;transition:filter .45s,transform .5s cubic-bezier(.3,1.6,.5,1)}
.tblh .ok{position:absolute;left:64%;top:8%;width:24px;height:24px;border-radius:50%;background:var(--route);box-shadow:0 0 0 2.5px #fff,0 6px 12px -4px rgba(var(--ac),.6);display:grid;place-items:center;transform:scale(0);transition:transform .45s cubic-bezier(.3,1.7,.5,1)}
.tblh .ok svg{width:13px;height:13px}
.tblh .pw.done .ok{transform:scale(1)}
.tblh .tip{position:absolute;z-index:4;left:0;top:0;pointer-events:none;will-change:transform}
.tblh .tip .cen{top:auto;bottom:0}
.tblh .tbox{position:relative;display:flex;align-items:center;gap:8px;height:36px;padding:0 13px 0 7px;border-radius:12px;background:var(--panel);border:1px solid rgba(55,53,47,.08);box-shadow:0 18px 40px -16px rgba(30,40,35,.42),0 2px 6px -2px rgba(30,40,35,.12);font-size:13px;font-weight:600;white-space:nowrap;transform:scale(0);transform-origin:50% 100%}
.tblh .tbox::after{content:"";position:absolute;left:50%;bottom:-5px;width:9px;height:9px;margin-left:-5px;background:var(--panel);border-right:1px solid rgba(55,53,47,.08);border-bottom:1px solid rgba(55,53,47,.08);transform:rotate(45deg)}
.tblh .tbox.reply{font-weight:500}
.tblh .tg{display:inline-flex;align-items:center;height:22px;padding:0 7px;border-radius:6px;font-size:12px;font-weight:600}
.tblh .tg.irat{color:#1d4aa8;background:#e3ecfb}
.tblh .tg.trat{color:#9a4a07;background:#fdeedd}
.tblh .tg.app{color:rgb(28,107,58);background:rgb(219,237,219)}
.tblh .tg.plain{color:rgb(75,74,71);background:rgb(239,239,237)}
@media (max-width:640px){
  .tblh{padding-top:92px}
  .tblh .stage{height:430px;margin-top:20px}
  .tblh .crowd{height:300px;top:120px}
  .tblh .tbox{font-size:12px;height:32px}
  .tblh .btn{height:46px;padding:0 18px;font-size:15px}
}
@media (prefers-reduced-motion:reduce){.tblh *{animation:none!important;transition:none!important}}
`;

export interface TblCrowdHeroProps {
  data?: Reach[];
  className?: string;
  onStart?: () => void;
  onStudent?: () => void;
  onHow?: () => void;
  /* [id da seção, quantos seguem] — a turma desce a página e vai ficando para trás */
  followPlan?: [string, number][];
}

export function TblCrowdHero({ data = DEFAULT_DATA, className = "", onStart, onStudent, onHow, followPlan }: TblCrowdHeroProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current!;
    const $ = (s: string) => root.querySelector(s) as HTMLElement;
    const frozen = !!navigator.webdriver || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const A: typeof animate | null = frozen ? null : animate;
    let seed = frozen ? 11 : (Math.random() * 1e9) | 0;
    const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

    const fx = $(".fx") as HTMLCanvasElement, g = fx.getContext("2d")!, dpr = Math.min(devicePixelRatio || 1, 2);
    const crowd = $(".crowd"), beacon = $(".beacon");
    let W = root.clientWidth, H = root.clientHeight, BY = 0, TOP = 0, BH = 360, SC = 1;
    /* medidas em coordenadas do hero: o palco pode mudar de lugar conforme o texto quebra */
    const size = () => {
      W = root.clientWidth; H = root.clientHeight; fx.width = W * dpr; fx.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const r = root.getBoundingClientRect(), c = crowd.getBoundingClientRect(), b = beacon.getBoundingClientRect();
      TOP = c.top - r.top; BH = c.height; BY = b.top - r.top + b.height / 2 - 4; SC = Math.max(0.55, Math.min(1, W / 1100));
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(root);
    let vis = true; const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(root);

    const AC = getComputedStyle(root).getPropertyValue("--ac").trim() || "46,125,91", COL = `rgb(${AC})`, al = (o: number) => `rgba(${AC},${o})`;

    /* a turma: quem não está na atividade fica esmaecido; mais longe = mais claro */
    const P: any[] = [];
    crowd.innerHTML = "";
    const fade = (p: any) => `blur(${Math.max(0, (74 - p.t) * 0.045).toFixed(2)}px) contrast(${(0.36 + 0.3 * p.depth).toFixed(2)}) brightness(${(1 / (0.68 + 0.15 * p.depth)).toFixed(2)})`;
    function place(p: any, anywhere: boolean) {
      p.t = p.follower ? 45 + rnd() * 27 : 31 + rnd() * 54; p.depth = (p.t - 31) / 54; p.w = (146 + (p.t - 31.8) * 2.62) * SC; p.h = p.w * 1.35;
      p.dir = rnd() < 0.5 ? 1 : -1; p.speed = 108 / (12 + rnd() * 26); p.x = anywhere ? -4 + rnd() * 108 : p.dir > 0 ? -10 : 110;
      p.v = 1; p.state = "walk"; p.reached = false; p.ph = rnd() * 6.283; p.f = 1.5 + p.speed * 0.22; p.bob = 0; p.px = (p.x / 100) * W;
      p.el.className = "pw"; p.el.style.cssText = `top:${p.t.toFixed(2)}%;width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px;z-index:${p.t | 0}`;
      p.img.src = PEEPS[(rnd() * PEEPS.length) | 0]; p.img.style.filter = fade(p); p.img.style.transform = `scaleX(${p.dir})`;
    }
    const COUNT = W < 640 ? 26 : 42, FOLLOW = W < 640 ? 8 : 16;
    for (let i = 0; i < COUNT; i++) {
      const el = document.createElement("div");
      el.innerHTML = '<div class="pe"><div class="hp"><img alt="" draggable="false" decoding="async"><i class="ok"><svg viewBox="0 0 24 24"><path fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg></i></div></div>';
      crowd.appendChild(el);
      const p: any = { el, pe: el.firstChild as HTMLElement, hp: el.firstChild!.firstChild as HTMLElement, img: el.querySelector("img")!, follower: !frozen && !!followPlan?.length && i < FOLLOW, off: 0, rel: Infinity, leaving: false, gone: false };
      place(p, true); P.push(p);
    }
    const head = (p: any) => [p.px, TOP + (BH * p.t) / 100 - p.h / 2 + p.h * 0.3 + p.bob];

    /* até três "lançamentos" no ar ao mesmo tempo */
    const S: any[] = [0, 1, 2].map(() => {
      const tip = document.createElement("div"); tip.className = "tip"; tip.innerHTML = '<div class="cen"><div class="tbox"></div></div>'; root.appendChild(tip);
      return { tip, box: tip.querySelector(".tbox"), p: null };
    });
    const btile = $(".btile"), cbox = $(".cbox"), clab = $(".cbox .lab"), ctxt = $(".cbox .txt");
    let comp: any = null;
    const pop = (el: HTMLElement, on: boolean) => {
      if (A) A(el, { scale: on ? [0, 1] : [1, 0], opacity: on ? [0, 1] : [1, 0] }, on ? { type: "spring", stiffness: 420, damping: 22 } : { duration: 0.2 });
      else { el.style.transform = `scale(${on ? 1 : 0})`; el.style.opacity = on ? "1" : "0"; }
    };
    const flip = (s: any) => {
      const d = s.d, set = () => { s.box.className = "tbox reply"; s.box.innerHTML = `<span class="tg ${d.rc}">${d.rtag}</span>“${d.reply}”`; };
      if (A) A(s.box, { rotateX: [0, 90] }, { duration: 0.14, ease: "easeIn" }).then(() => { set(); A(s.box, { rotateX: [-90, 0] }, { type: "spring", stiffness: 480, damping: 20 }); });
      else set();
    };
    const hop = (p: any) => { if (A) A(p.hp, { y: [0, -26, 0], scale: [1, 1.06, 1] }, { duration: 0.6, ease: [0.3, 0, 0.3, 1] }); };
    const bump = (k: number) => { if (A) A(btile, { scale: [1, k, 1] }, { duration: 0.45, ease: [0.3, 0, 0.2, 1] }); };
    const hit = (c: string) => { if (frozen) return; const e = $("." + c); e.classList.remove("hit"); void e.offsetWidth; e.classList.add("hit"); };

    let side = 1, di = 0, nextAt = 0.6;
    function pick() {
      const act = S.filter((s) => s.p).map((s) => s.p.px), cx = W / 2, gap = W < 640 ? 150 : 400, minC = W < 640 ? 70 : 120; const lo = W < 640 ? 0.3 : 0.13; /* em telas estreitas o balão precisa caber inteiro */
      const ok = (p: any) => {
        if (p.follower || p.state !== "walk" || p.reached || p.t < 47) return false;
        const f = p.px + ((p.dir * p.speed) / 100) * W * 2.4;
        return p.px > W * lo && p.px < W * (1 - lo) && f > W * (lo - 0.03) && f < W * (1.03 - lo) && Math.abs(p.px - cx) > minC && act.every((a) => Math.abs(a - p.px) > gap);
      };
      let c = P.filter(ok); const pref = c.filter((p) => (p.px - cx) * side > 0); if (pref.length) c = pref;
      if (!c.length) return null; side = -side; return c[(rnd() * c.length) | 0];
    }
    function start(now: number) {
      const s = S.find((s) => !s.p); if (!s) { nextAt = now + 0.2; return; }
      const p = pick(); if (!p) { nextAt = now + 0.3; return; }
      s.p = p; s.d = data[di++ % data.length]; s.t0 = now; s.st = 0; s.ly = 0; nextAt = now + 2.4;
      p.state = "locked"; p.el.style.zIndex = 200; p.img.style.filter = "none"; p.img.style.transform = `scaleX(${p.dir}) scale(1.07)`;
    }
    const envelope = (x: number, y: number, rot: number, sc: number) => {
      /* a "carta" é uma folha de questão */
      g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = 1; g.setLineDash([]); g.shadowColor = al(0.55); g.shadowBlur = 16; g.fillStyle = "#fff"; g.strokeStyle = COL; g.lineWidth = 2; g.lineJoin = "round";
      g.beginPath(); g.roundRect(-13, -15, 26, 30, 4); g.fill(); g.shadowBlur = 0; g.stroke();
      g.lineCap = "round"; g.lineWidth = 2;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-7, -8 + i * 7); g.lineTo(i === 2 ? 1 : 7, -8 + i * 7); g.stroke(); }
      g.restore();
    };

    function drawReach(s: any, a: number, now: number, hx: number, hy: number) {
      const p = s.p, P0 = [W / 2, BY], P1 = [(P0[0] + hx) / 2, Math.min(BY, hy) - (26 + Math.abs(hx - P0[0]) * 0.07)];
      const B = (u: number) => { const v = 1 - u; return [v * v * P0[0] + 2 * v * u * P1[0] + u * u * hx, v * v * P0[1] + 2 * v * u * P1[1] + u * u * hy]; };
      const seg = (u0: number, u1: number, n: number) => { g.beginPath(); for (let i = 0; i <= n; i++) { const q = B(u0 + ((u1 - u0) * i) / n); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); } g.stroke(); };
      g.strokeStyle = COL; g.lineCap = "round";
      if (a < 3.75) { /* a mira trava na cabeça do aluno */
        const R = p.w * 0.27, k = Math.min(1, a / 0.5), e = 1 - Math.pow(1 - k, 3);
        g.save(); g.translate(hx, hy); g.rotate(now * 1.2); g.globalAlpha = 0.9 * k; g.lineWidth = 2; g.setLineDash([R * 0.5, R * 0.285]); g.beginPath(); g.arc(0, 0, R * (2.2 - 1.2 * e), 0, 6.2832); g.stroke(); g.restore();
      }
      if (a < 6.2) { /* o fio: tracejado enquanto mira, sólido enquanto a resposta volta */
        g.save(); g.lineWidth = 1.2;
        if (a < 3.75) { g.globalAlpha = 0.55; g.setLineDash([3, 6]); g.lineDashOffset = -now * 24; seg(0, Math.min(1, a / 0.6), 28); }
        else { g.globalAlpha = 0.35 * Math.min(1, (6.2 - a) / 0.4); seg(0, 1, 28); }
        g.restore();
      }
      if (a >= 2.9 && a < 3.75) { /* a questão é lançada pelo arco */
        const u = ease((a - 2.9) / 0.85); g.save(); g.shadowColor = al(0.8); g.shadowBlur = 14;
        for (let i = 0; i < 14; i++) { const u1 = u - (0.46 * i) / 14, u0 = u - (0.46 * (i + 1)) / 14; if (u1 <= 0) break; const f = 1 - i / 14; g.globalAlpha = f * 0.22; g.lineWidth = 16 * f; seg(Math.max(0, u0), u1, 3); g.globalAlpha = f * 0.95; g.lineWidth = 6 * f + 1; seg(Math.max(0, u0), u1, 3); }
        g.restore(); const q = B(u), q2 = B(Math.min(1, u + 0.02)), dx = q2[0] - q[0];
        envelope(q[0], q[1], Math.atan2(q2[1] - q[1], Math.abs(dx) || 1e-6) * (dx >= 0 ? 1 : -1) * 0.6, Math.min(1, (a - 2.9) / 0.15));
      }
      if (a >= 3.75 && a < 4.4) { /* chegou */
        const k = (a - 3.75) / 0.65, e = 1 - Math.pow(1 - k, 3); g.save(); g.globalAlpha = 1 - k; g.lineWidth = 2.5; g.beginPath(); g.arc(hx, hy, p.w * 0.2 + e * p.w * 0.32, 0, 6.2832); g.stroke(); g.lineWidth = 2;
        for (let i = 0; i < 10; i++) { const an = (i / 10) * 6.2832 + s.t0, r0 = p.w * 0.3 + e * p.w * 0.22, r1 = r0 + 12 * (1 - k); g.beginPath(); g.moveTo(hx + Math.cos(an) * r0, hy + Math.sin(an) * r0); g.lineTo(hx + Math.cos(an) * r1, hy + Math.sin(an) * r1); g.stroke(); }
        g.restore();
      }
      if (a >= 5.3 && a < 6) { /* a resposta volta para o professor */
        const u = 1 - ease((a - 5.3) / 0.7); g.save();
        for (let i = 0; i < 8; i++) { const u0 = u + (0.22 * i) / 8, u1 = u + (0.22 * (i + 1)) / 8; if (u0 >= 1) break; g.globalAlpha = (1 - i / 8) * 0.7; g.lineWidth = 3 * (1 - i / 10); seg(u0, Math.min(1, u1), 3); }
        const q = B(u); g.globalAlpha = 1; g.shadowColor = al(0.8); g.shadowBlur = 12; g.fillStyle = COL; g.beginPath(); g.arc(q[0], q[1], 6, 0, 6.2832); g.fill(); g.shadowBlur = 0; g.fillStyle = "#fff"; g.beginPath(); g.arc(q[0], q[1], 2.4, 0, 6.2832); g.fill(); g.restore();
      }
    }

    /* quem segue a rolagem fica preso à janela; ao chegar numa dobra com menos gente, os últimos saem andando */
    const measure = () => {
      const probe = innerHeight * 0.55, plan = (followPlan || []).map(([id, n]) => [document.getElementById(id), n] as [HTMLElement | null, number]).filter((x) => x[0]);
      P.forEach((p, i) => {
        p.rel = Infinity;
        if (!p.follower) return;
        for (const [el, n] of plan) { const t = el!.getBoundingClientRect().top + scrollY - probe; if (i >= Math.min(n, FOLLOW) && t < p.rel) p.rel = t; }
      });
    };
    measure(); const ro2 = new ResizeObserver(measure); ro2.observe(document.body);
    const follow = (p: any) => {
      const sy = scrollY;
      if (sy >= p.rel) { p.leaving = true; } else if (p.leaving || p.gone) { p.leaving = false; if (p.gone) { place(p, false); p.gone = false; } }
      p.off = Math.max(0, Math.min(sy, p.rel));
    };
    const anyAttached = () => { const sy = scrollY; return P.some((p) => p.follower && sy < p.rel) || P.some((p) => p.follower && p.leaving && !p.gone); };

    let mx = 0, tmx = 0;
    const onMove = (e: PointerEvent) => { tmx = (e.clientX - root.getBoundingClientRect().left) / W - 0.5; };
    addEventListener("pointermove", onMove);
    function tick(now: number, dt: number, draw: boolean) {
      mx += (tmx - mx) * Math.min(1, dt * 4);
      for (const p of P) {
        if (p.follower) follow(p);
        if (!draw && !p.follower) continue;
        if (p.gone) { p.el.style.visibility = "hidden"; continue; }
        p.el.style.visibility = "visible";
        const tv = p.state === "walk" ? 1 : p.state === "locked" ? 0.45 : 0; p.v += (tv - p.v) * Math.min(1, dt * 5);
        p.x += p.dir * p.speed * p.v * (p.leaving ? 3.5 : 1) * dt; if ((p.x > 111 || p.x < -11) && p.state === "walk") { if (p.leaving) { p.gone = true; continue; } place(p, false); }
        const s = Math.sin(now * Math.PI * p.f + p.ph); p.bob = -Math.abs(s) * (1.5 + 2.5 * p.depth) * p.v; p.px = (p.x / 100) * W - mx * p.depth * W * 0.02;
        p.pe.style.transform = `translate3d(${(p.px - p.w / 2).toFixed(1)}px,${(-p.h / 2 + p.bob + p.off).toFixed(1)}px,0) rotate(${(s * 0.7 * p.v).toFixed(2)}deg)`;
      }
      if (now >= nextAt) start(now);
      if (draw) g.clearRect(0, 0, W, H);
      for (const s of S) {
        if (!s.p) continue; const a = now - s.t0, p = s.p, d = s.d;
        if (s.st < 1 && a >= 0.9) { s.st = 1; s.box.className = "tbox"; s.box.innerHTML = `<span class="tg ${d.tc}">${d.tag}</span>${d.signal}`; pop(s.box, true); }
        if (s.st < 2 && a >= 1.8) { s.st = 2; comp = { d, t0: now, n: -1 }; clab.textContent = d.lab; ctxt.textContent = ""; pop(cbox, true); }
        if (s.st < 3 && a >= 2.9) { s.st = 3; if (comp && comp.d === d) { pop(cbox, false); comp = null; } bump(1.16); hit("p1"); } /* "Aulas de TBL" acende quando a questão é lançada */
        if (s.st < 4 && a >= 3.75) { s.st = 4; p.state = "read"; p.reached = true; p.img.style.filter = `drop-shadow(0 0 14px ${al(0.6)})`; hop(p); }
        if (s.st < 5 && a >= 4.45) { s.st = 5; flip(s); hit("p2"); } /* "engajam a turma." acende quando a resposta chega */
        if (s.st < 6 && a >= 6) { s.st = 6; bump(1.1); p.el.classList.add("done"); }
        if (s.st < 7 && a >= 6.7) { s.st = 7; pop(s.box, false); p.state = "walk"; p.el.style.zIndex = p.t | 0; p.img.style.transform = `scaleX(${p.dir})`; p.img.style.filter = `drop-shadow(0 0 8px ${al(0.45)})`; }
        if (a >= 7.1) { s.p = null; continue; }
        if (draw) {
          const [hx, hy] = head(p); s.hx = hx; s.ty = hy - p.h * 0.21 - 14;
          let lift = 0; for (const o of S) if (o !== s && o.p && o.t0 < s.t0 && Math.abs(o.hx - hx) < 350 && Math.abs(o.ty - s.ty) < 46) lift = -46; /* dois balões nunca ficam um sobre o outro */
          s.ly += (lift - s.ly) * Math.min(1, dt * 8); s.tip.style.transform = `translate(${hx.toFixed(1)}px,${(s.ty + s.ly).toFixed(1)}px)`; drawReach(s, a, now, hx, hy);
        }
      }
      if (comp) { const L = comp.d.line, n = Math.ceil(Math.min(1, (now - comp.t0) / 0.8) * L.length); if (n !== comp.n) { comp.n = n; ctxt.textContent = L.slice(0, n); } }
    }

    let raf = 0;
    if (frozen) { /* movimento reduzido: avança até haver uma questão no ar e congela esse quadro */
      let i = 0; for (; i < 1500; i++) { tick(i / 60, 1 / 60, false); if (i > 420 && S.filter((s) => s.p).length > 1 && S.some((s) => s.p && i / 60 - s.t0 > 3.32 && i / 60 - s.t0 < 3.4)) break; }
      tick(i / 60, 0, true); $(".p1").classList.add("lit");
    } else {
      animate(root.querySelectorAll("h1 .w"), { opacity: [0, 1], y: [28, 0], filter: ["blur(10px)", "blur(0px)"] }, { duration: 0.9, ease: [0.2, 0.7, 0.2, 1], delay: stagger(0.08) });
      animate(root.querySelectorAll(".kick,.lead,.ctas"), { opacity: [0, 1], y: [16, 0] }, { duration: 0.8, ease: [0.2, 0.7, 0.2, 1], delay: stagger(0.1, { startDelay: 0.25 }) });
      animate(btile, { scale: [0, 1] }, { type: "spring", stiffness: 300, damping: 16, delay: 0.6 });
      animate(crowd, { opacity: [0, 1] }, { duration: 0.9 });
      /* quadros lentos em aba ocupada: o relógio acompanha o tempo real */
      let last = performance.now(), now = 0;
      const loop = (ms: number) => {
        const dt = Math.min(0.25, Math.max(0, (ms - last) / 1000)); last = ms;
        if (vis || anyAttached()) { now += dt; tick(now, dt, vis); }
        raf = requestAnimationFrame(loop);
      };
      loop(last);
    }

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); ro2.disconnect(); io.disconnect(); removeEventListener("pointermove", onMove);
      S.forEach((s) => s.tip.remove()); crowd.innerHTML = "";
    };
  }, [data, followPlan]);

  return (
    <div ref={ref} className={`tblh ${className}`}>
      <style>{CSS}</style>
      <div className="bg" aria-hidden="true">
        <i className="b1" /><i className="b2" /><i className="b3" /><i className="b4" />
        <div className="dome" />
        <svg className="grain"><filter id="tblh-n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves={2} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#tblh-n)" /></svg>
      </div>
      <div className="hero">
        <span className="kick"><i />Team-Based Learning, do jeito digital</span>
        <h1><span className="ph p1"><span className="w">Aulas</span> <span className="w">de</span> <span className="w">TBL</span></span> <span className="w">que</span> <span className="ph p2"><em><span className="w">engajam</span> <span className="w">a</span> <span className="w">turma.</span></em></span></h1>
        <p className="lead">Crie questões com IA, conduza iRAT, tRAT e Aplicação em tempo real e receba os relatórios prontos. Seus alunos entram pelo celular, só com o código da sala.</p>
        <div className="ctas">
          <button type="button" className="btn pri" onClick={onStart}>Começar grátis</button>
          <button type="button" className="btn" onClick={onStudent}>Sou estudante</button>
          <button type="button" className="btn" onClick={onHow}>Entender o método</button>
        </div>
      </div>
      <div className="stage">
        <div className="crowd" aria-hidden="true" />
        <div className="beacon" aria-hidden="true"><div className="btile"><GraduationCap width={29} height={29} strokeWidth={2} /></div></div>
        <div className="compose" aria-hidden="true"><div className="cen"><div className="cbox"><span className="lab" /><span className="txt" /><i className="caret" /></div></div></div>
      </div>
      <canvas className="fx" aria-hidden="true" />
    </div>
  );
}

export default TblCrowdHero;
