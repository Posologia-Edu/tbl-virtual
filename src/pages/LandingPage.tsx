import { useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import {
  GraduationCap, Menu, X, ArrowRight, FileText, Plus, Eye, WifiOff, MessageSquare,
  Users, Share2, Trophy, BookOpen, Repeat, Target, MessageCircleQuestion, Gauge, Layers,
} from 'lucide-react';
import { TblCrowdHero } from '@/components/ui/tbl-crowd-hero';
import { PeepsCrew } from '@/components/landing/PeepsCrew';
import { IratDemo, TratDemo, AppDemo } from '@/components/landing/PhaseDemo';
import AuthDialog from '@/components/AuthDialog';
import AccessibilityMenu from '@/components/AccessibilityMenu';
import Footer from '@/components/Footer';
import { useAnalytics } from '@/hooks/useAnalytics';
import '@/components/landing/landing.css';

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Head({ kick, children, sub }: { kick: string; children: ReactNode; sub?: ReactNode }) {
  return (
    <Reveal className="lp-head">
      <span className="lp-kick"><i />{kick}</span>
      <h2 className="lp-h2">{children}</h2>
      {sub && <p className="lp-sub">{sub}</p>}
    </Reveal>
  );
}

/* ---------------- dados ---------------- */

const MODULES = [
  {
    n: '1', title: 'Preparo individual', when: 'Antes da aula',
    text: 'Os alunos estudam por conta própria um material indicado pelo professor: capítulo, artigo, vídeo. A aula presencial parte do que já foi lido, não de zero.',
    on: 'Na plataforma: gere as questões a partir do próprio material.',
  },
  {
    n: '2', title: 'Garantia de preparo', when: 'Início da aula',
    text: 'Um teste individual (iRAT) e o mesmo teste em equipe (tRAT) conferem se o conteúdo foi entendido. Dúvidas aparecem na hora e o professor esclarece só o que realmente falhou.',
    on: 'Na plataforma: apostas, raspadinha e recursos em tempo real.',
  },
  {
    n: '3', title: 'Aplicação de conceitos', when: 'Resto da aula',
    text: 'Com a base garantida, as equipes resolvem casos e problemas reais, decidem juntas e defendem suas respostas. É aqui que o conhecimento vira raciocínio.',
    on: 'Na plataforma: casos clínicos e questões V/F por equipe.',
  },
];

const WHY = [
  { icon: BookOpen, t: 'Alunos chegam preparados', d: 'O teste logo no início cria um motivo concreto para estudar antes da aula.' },
  { icon: Users, t: 'Responsabilidade compartilhada', d: 'Cada um responde sozinho e depois defende a resposta diante da equipe.' },
  { icon: Repeat, t: 'Feedback imediato', d: 'A raspadinha mostra na hora se a equipe acertou, e cada tentativa vale menos pontos.' },
  { icon: Target, t: 'Tempo de aula para pensar', d: 'Menos exposição, mais casos reais: o professor guia a discussão em vez de repetir o texto.' },
];

const PHASES = [
  {
    id: 'irat', code: 'iRAT', color: 'var(--irat)', title: 'Preparo individual',
    desc: 'Cada aluno responde sozinho e distribui 4 pontos entre as alternativas: quanto mais certeza, mais pontos na mesma opção. A aposta mede conhecimento e confiança.',
    pts: ['4 pontos livres entre A, B, C e D', 'Cronômetro visível para todos', 'Resultados individuais ao vivo'],
    Demo: IratDemo,
  },
  {
    id: 'trat', code: 'tRAT', color: 'var(--trat)', title: 'Preparo em equipe',
    desc: 'A equipe refaz o mesmo teste, discute e raspa a alternativa escolhida. Acertou de primeira, 4 pontos; cada erro reduz o prêmio. Se alguém discorda, a equipe pode abrir um recurso.',
    pts: ['Raspadinha digital (IF-AT)', 'Até 4 tentativas por questão', 'Ranking de equipes ao vivo'],
    Demo: TratDemo,
  },
  {
    id: 'app', code: 'App', color: 'var(--app)', title: 'Aplicação',
    desc: 'Equipes analisam um caso clínico ou problema contextualizado e decidem coletivamente cada afirmação como verdadeira ou falsa, enquanto o professor acompanha os acertos.',
    pts: ['Casos e cenários reais', 'Decisão coletiva por equipe', 'Acerto e erro em tempo real'],
    Demo: AppDemo,
  },
];

const MORE = [
  { icon: MessageSquare, t: 'Recursos das equipes', d: 'Contestação de questões após o tRAT, com decisão do professor.' },
  { icon: Trophy, t: 'Conquistas e ranking', d: 'Badges e placar de equipes que mantêm a turma engajada.' },
  { icon: Eye, t: 'Acessibilidade', d: 'Alto contraste, ajuste de fonte e suporte a leitores de tela.' },
  { icon: WifiOff, t: 'Modo offline', d: 'Respostas salvas no aparelho e sincronizadas quando a rede volta.' },
  { icon: Layers, t: 'Gestão de turmas', d: 'Organize alunos por disciplina e semestre.' },
  { icon: Share2, t: 'Questionários compartilhados', d: 'Reaproveite e compartilhe questionários com outros professores.' },
];

const TEACHER = [
  { t: 'Crie o questionário', d: 'Envie um PDF, Word ou PowerPoint e a IA monta as questões com gabarito. Revise, edite e salve no seu banco.' },
  { t: 'Abra a sala', d: 'Escolha os pesos de cada fase e inicie. A plataforma gera um código para a turma entrar.' },
  { t: 'Conduza as fases', d: 'Libere iRAT, tRAT e Aplicação no seu ritmo, com cronômetro, ranking e acompanhamento ao vivo.' },
  { t: 'Feche com relatórios', d: 'Notas ponderadas, dificuldade por questão e desempenho por assunto, prontos para enviar por e-mail.' },
];

const STUDENT = [
  { t: 'Entre com o código', d: 'Nome e código da sala, direto no celular. Sem cadastro e sem instalar nada.' },
  { t: 'Aposte e discuta', d: 'Responda ao iRAT sozinho, depois debata com a equipe antes de raspar.' },
  { t: 'Veja o resultado', d: 'Feedback na hora, ranking da turma e conquistas ao final.' },
];

const FAQ = [
  { q: 'O que é Team-Based Learning (TBL)?', a: 'É um método de aprendizagem ativa em que os alunos estudam antes da aula, são avaliados individualmente e em equipe sobre esse conteúdo e depois aplicam o que aprenderam em problemas reais. O professor deixa de expor o conteúdo e passa a orientar a discussão.' },
  { q: 'Meus alunos precisam criar conta?', a: 'Não. Eles entram pelo celular informando apenas o nome e o código da sala. Só o professor precisa de cadastro.' },
  { q: 'Qual o tamanho ideal das equipes?', a: 'No método original, de 5 a 7 alunos por equipe, mantidas ao longo do curso. Equipes maiores diluem a participação e menores perdem diversidade de ideias.' },
  { q: 'A IA substitui o preparo das questões?', a: 'Ela acelera a primeira versão. Você revisa, edita e ajusta cada questão antes de usar. O controle do conteúdo continua com o professor.' },
  { q: 'E se a internet da sala oscilar?', a: 'As respostas ficam salvas no aparelho e são sincronizadas automaticamente quando a conexão volta.' },
  { q: 'Quanto custa?', a: 'Há um plano gratuito para começar. Quando precisar de mais recursos, você pode conhecer os planos e fazer upgrade quando quiser.' },
];

/* ---------------- visuais dos cartões ---------------- */

function AiViz() {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { once: true, margin: '-80px' });
  return (
    <div className="lp-viz lp-file" ref={ref}>
      <span className="chip"><FileText size={15} /> aula-anafilaxia.pdf</span>
      <ArrowRight className="arrow" size={18} />
      <div className={`lp-qs${on ? ' on' : ''}`}>
        <div><b>Q1</b> Qual a conduta inicial na anafilaxia?</div>
        <div><b>Q2</b> Qual a dose de adrenalina IM em adultos?</div>
        <div><b>Q3</b> Por que observar após a melhora?</div>
      </div>
    </div>
  );
}

function BarsViz() {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { once: true, margin: '-60px' });
  const h = [48, 72, 38, 90, 60, 80, 54];
  return (
    <div className={`lp-viz lp-bars${on ? ' on' : ''}`} ref={ref} aria-hidden="true">
      {h.map((v, i) => <i key={i} className={i === 3 ? 'hi' : ''} style={{ height: `${v}%`, transitionDelay: `${i * 70}ms` }} />)}
    </div>
  );
}

/* ---------------- página ---------------- */

export default function LandingPage() {
  const navigate = useNavigate();
  const { trackEvent } = useAnalytics();
  const [menu, setMenu] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [phase, setPhase] = useState(0);

  const openAuth = (mode: 'signin' | 'signup') => {
    setAuthMode(mode);
    setAuthOpen(true);
    trackEvent('cta_click', { button: mode === 'signup' ? 'signup' : 'signin', page: 'landing' });
  };

  const links = [
    { label: 'O método', fn: () => go('metodo') },
    { label: 'As 3 fases', fn: () => go('fases') },
    { label: 'Recursos', fn: () => go('recursos') },
    { label: 'Como usar', fn: () => go('como-usar') },
    { label: 'Preços', fn: () => navigate('/pricing') },
  ];

  const Demo = PHASES[phase].Demo;

  return (
    <div className="lp">
      {/* ---------- nav ---------- */}
      <header className="lp-nav">
        <div className="in">
          <div className="bar">
            <button className="lp-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="TBL Virtual, voltar ao topo">
              <span className="mk"><GraduationCap size={17} /></span>TBL Virtual
            </button>
            <nav className="lp-links" aria-label="Seções">
              {links.map((l) => <button key={l.label} onClick={l.fn}>{l.label}</button>)}
            </nav>
            <div className="lp-acts">
              <AccessibilityMenu />
              <button className="lp-btn ghost lp-hide-sm" onClick={() => openAuth('signin')}>Entrar</button>
              <button className="lp-btn pri" onClick={() => openAuth('signup')}>Começar grátis</button>
              <button className="lp-burger" onClick={() => setMenu((m) => !m)} aria-label="Abrir menu" aria-expanded={menu}>
                {menu ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
          <AnimatePresence>
            {menu && (
              <motion.div className="lp-drawer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} style={{ overflow: 'hidden' }}>
                {links.map((l) => <button key={l.label} onClick={() => { l.fn(); setMenu(false); }}>{l.label}</button>)}
                <button onClick={() => { navigate('/join'); setMenu(false); }}>Sou estudante</button>
                <button onClick={() => { openAuth('signin'); setMenu(false); }}>Entrar como professor</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <main id="main-content">
        {/* ---------- hero ---------- */}
        <TblCrowdHero onStart={() => openAuth('signup')} onStudent={() => navigate('/join')} onHow={() => go('metodo')} />

        {/* ---------- método ---------- */}
        <section id="metodo" className="lp-sec lp-soft">
          <PeepsCrew count={8} seed={1} />
          <div className="lp-wrap">
            <Head kick="O método TBL" sub="Team-Based Learning inverte a lógica da aula: o conteúdo é estudado antes, e o tempo em sala serve para conferir o entendimento e aplicá-lo em equipe.">
              Estude antes. <em>Aprenda junto.</em> Aplique na prática.
            </Head>
            <div className="lp-mod">
              {MODULES.map((m, i) => (
                <Reveal key={m.n} delay={i * 0.08}>
                  <div className="lp-card m" style={{ height: '100%' }}>
                    <span className="n">{m.n}</span>
                    <span className="lp-lab" style={{ alignSelf: 'flex-start' }}>{m.when}</span>
                    <h3>{m.title}</h3>
                    <p>{m.text}</p>
                    <div className="on">{m.on}</div>
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="lp-why">
              {WHY.map((w, i) => (
                <Reveal key={w.t} delay={i * 0.06}>
                  <div className="lp-card w" style={{ height: '100%' }}>
                    <span className="ic"><w.icon size={20} /></span>
                    <h4>{w.t}</h4>
                    <p>{w.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- fases ---------- */}
        <section id="fases" className="lp-sec">
          <PeepsCrew count={6} seed={2} />
          <div className="lp-blob" style={{ width: 520, height: 520, left: '-8%', top: '20%', background: '#c6e4f1' }} />
          <div className="lp-wrap">
            <Head kick="As 3 fases, na plataforma" sub="Experimente: clique nas alternativas da simulação. É assim que seus alunos vão responder, só que ao vivo e no celular.">
              Três fases que <em>você pode testar agora.</em>
            </Head>
            <div className="lp-ph">
              <div className="lp-tabs" role="tablist" aria-label="Fases do TBL">
                {PHASES.map((p, i) => (
                  <button key={p.id} role="tab" id={`tab-${p.id}`} aria-controls="phase-panel" className="lp-tab" aria-selected={phase === i} onClick={() => setPhase(i)}>
                    <span className="t">
                      <span className="dot" style={{ background: p.color }}>{p.code}</span>
                      {p.title}
                    </span>
                    <span className="d">{p.desc}</span>
                    <span className="pts">{p.pts.map((x) => <span key={x}>{x}</span>)}</span>
                  </button>
                ))}
              </div>
              <Reveal>
                <div className="lp-card lp-demo" id="phase-panel" role="tabpanel" aria-labelledby={`tab-${PHASES[phase].id}`}>
                  <Demo key={phase} />
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------- recursos ---------- */}
        <section id="recursos" className="lp-sec lp-soft">
          <PeepsCrew count={5} seed={3} />
          <div className="lp-wrap">
            <Head kick="Recursos" sub="Tudo que o professor faria à mão, da criação das questões ao fechamento das notas, resolvido em um só lugar.">
              Menos planilha, <em>mais aula.</em>
            </Head>
            <div className="lp-bento">
              <Reveal className="s4"><div className="lp-card lp-feat" style={{ height: '100%' }}>
                <span className="lp-lab">IA</span>
                <h3>Do material da aula às questões, em segundos</h3>
                <p>Envie PDF, Word ou PowerPoint e receba questões de múltipla escolha e casos clínicos com gabarito. Edite o que quiser antes de aplicar.</p>
                <AiViz />
              </div></Reveal>
              <Reveal className="s2" delay={0.08}><div className="lp-card lp-feat" style={{ height: '100%' }}>
                <span className="lp-lab">Tempo real</span>
                <h3>Sala ao vivo</h3>
                <p>Professor e alunos sincronizados, sem recarregar a página.</p>
                <div className="lp-viz lp-avs" aria-hidden="true">
                  {['#2e7d5b', '#2f5fc4', '#d9730d', '#8a5ac4', '#c44f6b', '#3a9aa8'].map((c, i) => <i key={c} style={{ background: c }}>{['AN', 'BR', 'CA', 'DI', 'EL', '+18'][i]}</i>)}
                </div>
              </div></Reveal>
              <Reveal className="s2"><div className="lp-card lp-feat" style={{ height: '100%' }}>
                <span className="lp-lab">Sem cadastro</span>
                <h3>Entrada por código</h3>
                <p>O aluno digita nome e código. Funciona em celular, tablet e computador.</p>
                <div className="lp-viz lp-code" aria-hidden="true"><span className="c">K7P·2QX</span></div>
              </div></Reveal>
              <Reveal className="s2" delay={0.08}><div className="lp-card lp-feat" style={{ height: '100%' }}>
                <span className="lp-lab">Relatórios</span>
                <h3>Dificuldade por questão</h3>
                <p>Veja onde a turma tropeçou e qual assunto precisa de reforço.</p>
                <BarsViz />
              </div></Reveal>
              <Reveal className="s2" delay={0.16}><div className="lp-card lp-feat" style={{ height: '100%' }}>
                <span className="lp-lab">Nota</span>
                <h3>Pesos configuráveis</h3>
                <p>Você define quanto vale cada fase e a nota final sai automática.</p>
                <div className="lp-viz lp-seg" aria-label="iRAT 30%, tRAT 40%, Aplicação 30%">
                  <span style={{ flex: 3, background: 'var(--irat)' }}>iRAT 30</span>
                  <span style={{ flex: 4, background: 'var(--trat)' }}>tRAT 40</span>
                  <span style={{ flex: 3, background: 'var(--app)' }}>App 30</span>
                </div>
              </div></Reveal>
            </div>
            <div className="lp-more" style={{ marginTop: 16 }}>
              {MORE.map((m, i) => (
                <Reveal key={m.t} delay={i * 0.05}>
                  <div><m.icon size={20} /><p style={{ margin: 0 }}><b>{m.t}</b><span>{m.d}</span></p></div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- como usar ---------- */}
        <section id="como-usar" className="lp-sec">
          <PeepsCrew count={4} seed={4} />
          <div className="lp-wrap">
            <Head kick="Como usar" sub="Do primeiro acesso ao relatório final, o caminho é curto para quem ensina e mais curto ainda para quem aprende.">
              Sua primeira aula de TBL em <em>quatro passos.</em>
            </Head>
            <div className="lp-flow">
              <Reveal><div className="lp-card col">
                <h3>Para o professor</h3>
                <p className="who">Prepare uma vez, reaproveite sempre.</p>
                <ol className="lp-steps">
                  {TEACHER.map((s, i) => (
                    <li key={s.t}><span className="k">{i + 1}</span><div><h4>{s.t}</h4><p>{s.d}</p></div></li>
                  ))}
                </ol>
              </div></Reveal>
              <Reveal delay={0.1}><div className="lp-card col stu" style={{ height: '100%' }}>
                <h3>Para o aluno</h3>
                <p className="who">Do celular, sem instalar nada.</p>
                <ol className="lp-steps">
                  {STUDENT.map((s, i) => (
                    <li key={s.t}><span className="k">{i + 1}</span><div><h4>{s.t}</h4><p>{s.d}</p></div></li>
                  ))}
                </ol>
                <button className="lp-btn" style={{ marginTop: 26 }} onClick={() => navigate('/join')}>Entrar em uma sala <ArrowRight size={16} /></button>
              </div></Reveal>
            </div>
          </div>
        </section>

        {/* ---------- faq ---------- */}
        <section id="duvidas" className="lp-sec lp-soft">
          <PeepsCrew count={3} seed={5} />
          <div className="lp-wrap">
            <Head kick="Dúvidas frequentes">Antes de <em>começar.</em></Head>
            <Reveal>
              <div className="lp-faq">
                {FAQ.map((f) => (
                  <details key={f.q}>
                    <summary>{f.q}<Plus size={20} /></summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- cta ---------- */}
        <section style={{ paddingTop: 170, position: 'relative' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 170, height: 0 }}><PeepsCrew count={2} seed={6} /></div>
          <Reveal>
            <div className="lp-cta">
              <div className="lp-blob" style={{ width: 420, height: 420, left: '-6%', top: '-30%' }} />
              <div className="lp-blob" style={{ width: 380, height: 380, right: '-4%', bottom: '-40%', background: '#c6e4f1' }} />
              <h2>Sua próxima aula pode ser <em>a que a turma lembra.</em></h2>
              <p>Crie sua conta gratuita, gere as primeiras questões com IA e abra a sala em minutos.</p>
              <div className="row">
                <button className="lp-btn lg white" onClick={() => openAuth('signup')}>Criar conta gratuita <ArrowRight size={18} /></button>
                <button className="lp-btn lg outline-w" onClick={() => navigate('/join')}>Sou estudante</button>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer onOpenAuth={openAuth} />
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} defaultMode={authMode} />
    </div>
  );
}
