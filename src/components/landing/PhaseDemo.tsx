import { useState } from "react";
import { Check, X } from "lucide-react";

/* Demos clicáveis das 3 fases: o visitante experimenta o método antes de criar conta. */

const QUESTION = "Mulher de 34 anos apresenta urticária, estridor e pressão 80/50 mmHg minutos após penicilina IM. Qual a conduta inicial?";
const OPTIONS = [
  "Corticoide intravenoso",
  "Adrenalina intramuscular",
  "Anti-histamínico por via oral",
  "Salbutamol inalatório",
];
const RIGHT = 1;
const L = ["A", "B", "C", "D"];

export function IratDemo() {
  const [bets, setBets] = useState([0, 0, 0, 0]);
  const [done, setDone] = useState(false);
  const left = 4 - bets.reduce((a, b) => a + b, 0);
  const set = (i: number, d: number) => setBets((b) => b.map((v, k) => (k === i ? v + d : v)));
  const reset = () => { setBets([0, 0, 0, 0]); setDone(false); };

  return (
    <>
      <div className="top">
        <span className="lp-lab irat">iRAT · individual</span>
        <span className="live"><i />Questão 1 de 10</span>
      </div>
      <p className="lp-q">{QUESTION}</p>
      <div className="lp-opts">
        {OPTIONS.map((o, i) => (
          <div key={o} className="lp-opt" style={done && i === RIGHT ? { borderColor: "#a8d4bd", background: "#f2faf6" } : undefined}>
            <span className="l">{L[i]}</span>
            <span className="tx">{o}</span>
            <span className="lp-step">
              <button type="button" aria-label={`Remover ponto da alternativa ${L[i]}`} disabled={done || bets[i] === 0} onClick={() => set(i, -1)}>−</button>
              <b>{bets[i]}</b>
              <button type="button" aria-label={`Apostar ponto na alternativa ${L[i]}`} disabled={done || left === 0} onClick={() => set(i, 1)}>+</button>
            </span>
            <span className="bar" style={{ width: `${bets[i] * 25}%` }} />
          </div>
        ))}
      </div>
      <div className="lp-foot">
        {done ? (
          <span className="res">Resposta certa: B. Você apostou {bets[RIGHT]} de 4 pontos nela.</span>
        ) : (
          <span>Pontos para distribuir:<span className="lp-pips">{[0, 1, 2, 3].map((k) => <i key={k} className={k < left ? "on" : ""} />)}</span></span>
        )}
        {done ? (
          <button type="button" className="lp-mini" onClick={reset}>Tentar de novo</button>
        ) : (
          <button type="button" className="lp-mini pri" disabled={left !== 0} onClick={() => setDone(true)}>Confirmar apostas</button>
        )}
      </div>
    </>
  );
}

const PTS = [4, 2, 1, 0];

export function TratDemo() {
  const [tries, setTries] = useState<number[]>([]);
  const solved = tries.includes(RIGHT);
  const pick = (i: number) => { if (!solved && !tries.includes(i)) setTries((t) => [...t, i]); };

  return (
    <>
      <div className="top">
        <span className="lp-lab trat">tRAT · equipe</span>
        <span className="live"><i />Equipe 3 · 6 alunos</span>
      </div>
      <p className="lp-q">Discutam e raspem a alternativa que a equipe escolheu.</p>
      <div className="lp-opts">
        {OPTIONS.map((o, i) => {
          const rev = tries.includes(i);
          const good = rev && i === RIGHT;
          return (
            <button type="button" key={o} className={`lp-scr${rev ? " rev" : ""}${rev ? (good ? " good" : " bad") : ""}`} onClick={() => pick(i)} aria-label={rev ? `Alternativa ${L[i]}: ${o}` : `Raspar alternativa ${L[i]}`}>
              <span className="l">{L[i]}</span>
              <span className="tx">{rev ? o : "Raspe para revelar"}</span>
              {rev && <span className="mark">{good ? `+${PTS[tries.length - 1]} pts` : "errou"}</span>}
              {rev && (good ? <Check size={18} color="#1c6b3a" /> : <X size={18} color="#8a3030" />)}
            </button>
          );
        })}
      </div>
      <div className="lp-foot">
        {solved ? (
          <span className="res">Acertaram na {tries.length}ª tentativa: {PTS[tries.length - 1]} {PTS[tries.length - 1] === 1 ? "ponto" : "pontos"}.</span>
        ) : (
          <span>Quanto antes acertar, mais pontos: 4 → 2 → 1 → 0.</span>
        )}
        <button type="button" className="lp-mini" onClick={() => setTries([])} disabled={!tries.length}>Reiniciar</button>
      </div>
    </>
  );
}

const STATEMENTS = [
  { t: "A adrenalina intramuscular deve ser feita sem esperar exames.", v: true, fb: "Verdadeiro: é a primeira linha e não deve ser atrasada." },
  { t: "Anti-histamínico isolado basta para reverter a hipotensão.", v: false, fb: "Falso: ele alivia a urticária, mas não trata choque." },
  { t: "Após a melhora, a paciente ainda deve ficar em observação.", v: true, fb: "Verdadeiro: há risco de reação bifásica." },
];

export function AppDemo() {
  const [ans, setAns] = useState<(boolean | null)[]>([null, null, null]);
  const [checked, setChecked] = useState(false);
  const hits = ans.filter((a, i) => a === STATEMENTS[i].v).length;
  const reset = () => { setAns([null, null, null]); setChecked(false); };

  return (
    <>
      <div className="top">
        <span className="lp-lab app">Aplicação · caso clínico</span>
        <span className="live"><i />Decisão coletiva</span>
      </div>
      <p className="lp-q">Mesmo caso, agora com a equipe: marquem Verdadeiro ou Falso em cada afirmação.</p>
      <div className="lp-vf">
        {STATEMENTS.map((s, i) => (
          <div key={s.t} className={`s${checked ? (ans[i] === s.v ? " ok" : " no") : ""}`}>
            <p>{s.t}</p>
            <span className="sw" role="group" aria-label="Resposta da equipe">
              <button type="button" aria-pressed={ans[i] === true} disabled={checked} onClick={() => setAns((a) => a.map((x, k) => (k === i ? true : x)))}>V</button>
              <button type="button" aria-pressed={ans[i] === false} disabled={checked} onClick={() => setAns((a) => a.map((x, k) => (k === i ? false : x)))}>F</button>
            </span>
            {checked && <p className="fb">{s.fb}</p>}
          </div>
        ))}
      </div>
      <div className="lp-foot">
        {checked ? <span className="res">A equipe acertou {hits} de 3.</span> : <span>O professor acompanha o acerto de cada equipe em tempo real.</span>}
        {checked ? (
          <button type="button" className="lp-mini" onClick={reset}>Refazer</button>
        ) : (
          <button type="button" className="lp-mini pri" disabled={ans.some((a) => a === null)} onClick={() => setChecked(true)}>Enviar decisão</button>
        )}
      </div>
    </>
  );
}
