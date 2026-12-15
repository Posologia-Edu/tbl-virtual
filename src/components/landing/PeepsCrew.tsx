import { motion, useReducedMotion } from 'framer-motion';

/* O mesmo grupo de alunos do hero "desce" a página: cada dobra recebe os primeiros N
   da mesma turma, então a cada seção sobram menos pessoas. Elas ficam em pé na borda
   superior da seção e entram caindo quando ela aparece. */

const CREW = [3, 7, 12, 5, 18, 9, 14, 1]; // índices das ilustrações em /landing/peeps/pN.svg

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function PeepsCrew({ count, seed }: { count: number; seed: number }) {
  const reduce = useReducedMotion();
  const r = rng(seed * 977 + 13);
  // posições espalhadas em faixas, embaralhadas por seção: o grupo "andou" desde a seção anterior
  const slots = Array.from({ length: count }, (_, i) => ((i + 0.5) / count) * 84 + 8 + (r() - 0.5) * (60 / count));
  for (let i = slots.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }

  return (
    <div className="lp-crew" aria-hidden="true">
      {CREW.slice(0, count).map((id, k) => {
        const h = 124 + ((k * 37) % 5) * 10;
        const flip = r() < 0.5 ? -1 : 1;
        return (
          <motion.div
            key={id}
            className="pp"
            style={{ left: `${slots[k]}%`, height: h, zIndex: Math.round(h) }}
            initial={reduce ? false : { y: -170, opacity: 0, rotate: flip * 8 }}
            whileInView={{ y: 0, opacity: 1, rotate: 0 }}
            viewport={{ once: true, margin: '0px 0px -12% 0px' }}
            transition={{ type: 'spring', stiffness: 150, damping: 15, delay: 0.15 + k * 0.09 }}
          >
            <img src={`/landing/peeps/p${id}.svg`} alt="" draggable={false} loading="lazy" decoding="async"
              style={{ transform: `scaleX(${flip})`, animationDelay: `${(k * 0.7) % 3}s` }} />
          </motion.div>
        );
      })}
    </div>
  );
}
