import { useEffect, useMemo, useState } from "react";
import { BadgeCheck, BookOpen, Check, ChevronLeft, ChevronRight, CircleHelp, Clock3, Eye, FileText, Brain, RotateCcw, Search, Shield, Shuffle, Target, X, Zap } from "lucide-react";

type Level = {
  id: number;
  title: string;
  chapter: string;
  difficulty: string;
  story: string;
  clues: string[];
  explanation: string;
  conclusion: string;
  hint: string;
};

type Progress = { unlocked: number; completed: number[] };
type SavedSession = { currentId: number; selected: string[]; showHint: boolean; view: "case" | "archive" | "rush" | "quiz" | "verdict"; archivePage: number; progress: Progress };

const STORAGE_KEY = "night-detective-progress-v1";
const difficultyClass: Record<string, string> = { 新手: "easy", 入門: "normal", 進階: "hard", 高手: "expert" };

function tokenize(story: string, clues: string[]) {
  const pattern = new RegExp(`(${clues.map(escapeRegExp).join("|")})`, "g");
  return story.split(pattern).filter(Boolean).map((part, index) => ({ text: part, clue: clues.includes(part), key: `${part}-${index}` }));
}
function escapeRegExp(value: string) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function readSavedSession(): SavedSession {
  const fallback: SavedSession = { currentId: 1, selected: [], showHint: false, view: "case", archivePage: 0, progress: { unlocked: 1, completed: [] } };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return fallback;
    const progress = parsed.progress && typeof parsed.progress === "object" ? parsed.progress : parsed;
    return {
      currentId: typeof parsed.currentId === "number" ? parsed.currentId : 1,
      selected: Array.isArray(parsed.selected) ? parsed.selected : [],
      showHint: parsed.showHint === true,
      view: ["archive", "rush", "quiz", "verdict"].includes(parsed.view) ? parsed.view : "case",
      archivePage: typeof parsed.archivePage === "number" ? parsed.archivePage : 0,
      progress: { unlocked: typeof progress.unlocked === "number" ? progress.unlocked : 1, completed: Array.isArray(progress.completed) ? progress.completed : [] },
    };
  } catch { return fallback; }
}

export default function Home() {
  const [savedSession] = useState(readSavedSession);
  const [levels, setLevels] = useState<Level[]>([]);
  const [currentId, setCurrentId] = useState(savedSession.currentId);
  const [selected, setSelected] = useState<string[]>(savedSession.selected);
  const [wrong, setWrong] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(savedSession.showHint);
  const [view, setView] = useState<"case" | "archive" | "rush" | "quiz" | "verdict">(savedSession.view);
  const [archivePage, setArchivePage] = useState(savedSession.archivePage);
  const [progress, setProgress] = useState<Progress>(savedSession.progress);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}levels.json`).then((res) => res.json()).then(setLevels).catch(() => setLevels([]));
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ currentId, selected, showHint, view, archivePage, progress } satisfies SavedSession));
  }, [currentId, selected, showHint, view, archivePage, progress]);

  const level = levels.find((item) => item.id === currentId);
  const isComplete = !!level && progress.completed.includes(level.id);
  const solved = !!level && level.clues.every((clue) => selected.includes(clue));
  const progressPercent = Math.round((progress.completed.length / Math.max(levels.length, 1)) * 100);
  const parts = useMemo(() => level ? tokenize(level.story, level.clues) : [], [level]);

  function persist(next: Progress) { setProgress(next); }
  function choose(part: { text: string; clue: boolean }) {
    if (!level || solved || isComplete) return;
    if (part.clue) {
      const next = [...new Set([...selected, part.text])];
      setSelected(next); setWrong(null);
    } else {
      setWrong(`「${part.text.slice(0, 18)}${part.text.length > 18 ? "…" : ""}」暫時未見到破綻，再讀一次上下文。`);
    }
  }
  function finish() {
    if (!level || !solved) return;
    const completed = [...new Set([...progress.completed, level.id])];
    const next = { completed, unlocked: Math.max(progress.unlocked, Math.min(levels.length, level.id + 1)) };
    persist(next);
  }
  function reset() { setSelected([]); setWrong(null); setShowHint(false); }
  function go(id: number) { if (id <= progress.unlocked) { setCurrentId(id); reset(); setView("case"); } }
  function recordRush(id: number) {
    const completed = [...new Set([...progress.completed, id])];
    setProgress({ completed, unlocked: Math.max(progress.unlocked, Math.min(levels.length, id + 1)) });
  }

  if (!level) return <div className="loading-screen"><div className="seal">夜</div><p>正在整理案件檔案…</p></div>;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand" onClick={() => setView("case")} role="button" tabIndex={0}>
          <div className="brand-mark"><Shield size={19} strokeWidth={1.8} /></div>
          <div><div className="brand-name">夜更偵探社</div><div className="brand-sub">MIDNIGHT CASE FILES</div></div>
        </div>
        <div className="top-actions">
          <button className={`nav-button ${view === "case" ? "active" : ""}`} onClick={() => setView("case")}><Search size={16} />查案</button>
          <button className={`nav-button ${view === "archive" ? "active" : ""}`} onClick={() => setView("archive")}><BookOpen size={16} />案件庫 <span className="count-pill">{progress.completed.length}</span></button>
          <button className={`nav-button ${view === "rush" ? "active" : ""}`} onClick={() => setView("rush")}><Zap size={16} />限時速破</button>
          <button className={`nav-button ${view === "quiz" ? "active" : ""}`} onClick={() => setView("quiz")}><Brain size={16} />填空推理</button>
          <button className={`nav-button ${view === "verdict" ? "active" : ""}`} onClick={() => setView("verdict")}><BadgeCheck size={16} />證詞判決</button>
        </div>
      </header>

      <main className="main-container">
        <section className="hero-row">
          <div><p className="eyebrow"><span className="dot" /> ARCHIVE 01 / FIELD NOTES</p><h1>每個字，都可能是<br /><em>犯人的破綻。</em></h1><p className="hero-copy">讀完案情，點出你認為可疑的字詞。<br />你不需要猜中犯人，只需要識破一句謊言。</p></div>
          <div className="progress-card"><div className="progress-label"><span>調查進度</span><strong>{progress.completed.length} <small>/ {levels.length || 1000}</small></strong></div><div className="progress-track"><div style={{ width: `${progressPercent}%` }} /></div><p>{progressPercent === 0 ? "第一宗案件正等待你拆解" : `你已解開 ${progress.completed.length} 宗案件`}</p></div>
        </section>

        {view === "archive" ? <Archive levels={levels} progress={progress} currentId={currentId} page={archivePage} onPageChange={setArchivePage} onSelect={go} /> : view === "rush" ? <RushMode levels={levels} unlocked={progress.unlocked} onSolved={recordRush} onBack={() => setView("case")} /> : view === "quiz" ? <FillBlankMode levels={levels} unlocked={progress.unlocked} onSolved={recordRush} onBack={() => setView("case")} /> : view === "verdict" ? <VerdictMode levels={levels} unlocked={progress.unlocked} onSolved={recordRush} onBack={() => setView("case")} /> : (
          <>
            <section className="case-meta"><div className="case-number">CASE <strong>{String(level.id).padStart(3, "0")}</strong></div><div className="case-tags"><span>{level.chapter}</span><span className={difficultyClass[level.difficulty]}>{level.difficulty}</span>{isComplete && <span className="solved-tag"><Check size={13} />已破解</span>}</div></section>
            <section className="case-layout">
              <article className="case-paper">
                <div className="paper-topline"><span>CONFIDENTIAL / 只供調查員閱讀</span><span>● {level.id === 1 ? "NEW FILE" : "ACTIVE FILE"}</span></div>
                <h2>{level.title}</h2>
                <div className="paper-rule" />
                <p className="instruction"><Target size={17} /> 點選故事中你認為可疑的字詞或短語</p>
                <div className="story-text">{parts.map((part) => <span key={part.key} className={`story-piece ${part.clue ? "clue-piece" : "non-clue"} ${selected.includes(part.text) ? "selected" : ""} ${isComplete ? "revealed" : ""}`} onClick={() => choose(part)} role="button" tabIndex={0}>{part.text}</span>)}</div>
                <div className="paper-footer"><span>偵探筆記 · 不要被第一印象牽住</span><span>◈</span></div>
              </article>
              <aside className="detective-panel">
                <div className="panel-heading"><div className="panel-icon"><FileText size={18} /></div><div><span>調查面板</span><strong>{selected.length ? `已標記 ${selected.length} 個線索` : "等待你的觀察"}</strong></div></div>
                <div className="panel-divider" />
                {wrong && <div className="feedback wrong"><X size={16} /><span>{wrong}</span></div>}
                {solved || isComplete ? <div className="solution"><div className="solution-title"><span className="success-icon"><Check size={17} /></span><span>案件破解成功</span></div><p>{level.explanation}</p><div className="conclusion"><span>CASE CONCLUSION</span><strong>{level.conclusion}</strong></div></div> : <div className="panel-empty"><Eye size={27} /><p>先讀一次全文，再點擊你覺得「過於刻意」的字。</p><button className="hint-button" onClick={() => setShowHint(!showHint)}><CircleHelp size={15} />{showHint ? level.hint : "需要一點提示？"}</button>{showHint && <div className="hint-text">{level.hint}</div>}</div>}
                <div className="panel-actions"><button className="secondary-button" onClick={reset}><RotateCcw size={15} />重新閱讀案件</button>{solved && !isComplete && <button className="primary-button" onClick={finish}>收錄案件 <ChevronRight size={16} /></button>}</div>
              </aside>
            </section>
            <section className="case-navigation"><button className="arrow-button" onClick={() => go(Math.max(1, currentId - 1))} disabled={currentId === 1}><ChevronLeft size={18} /></button><div className="level-dots">{[-2,-1,0,1,2].map((delta) => { const n = currentId + delta; return n > 0 && n <= levels.length ? <button key={n} onClick={() => go(n)} className={`${n === currentId ? "current" : ""} ${progress.completed.includes(n) ? "done" : ""}`} aria-label={`第 ${n} 關`}>{String(n).padStart(3, "0")}</button> : null; })}</div><button className="arrow-button" onClick={() => go(Math.min(progress.unlocked, levels.length, currentId + 1))} disabled={currentId >= progress.unlocked}><ChevronRight size={18} /></button><span className="next-note">{currentId >= progress.unlocked ? "破解本案後解鎖下一宗" : "下一宗案件已解鎖"}</span></section>
          </>
        )}
      </main>
      <footer className="footer"><span>© 2026 夜更偵探社</span><span>所有案件皆為虛構 · 但謊話通常不是</span></footer>
    </div>
  );
}

function FillBlankMode({ levels, unlocked, onSolved, onBack }: { levels: Level[]; unlocked: number; onSolved: (id: number) => void; onBack: () => void }) {
  const pool = levels.slice(0, Math.max(1, Math.min(unlocked, levels.length)));
  const [level, setLevel] = useState<Level | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [result, setResult] = useState<"idle" | "correct" | "wrong">("idle");
  function newChallenge() {
    const next = pool[Math.floor(Math.random() * pool.length)] ?? null;
    if (!next) return;
    const distractors = [...new Set(levels.filter((item) => item.id !== next.id).map((item) => item.clues[0]).filter((clue) => clue !== next.clues[0]))].sort(() => Math.random() - 0.5).slice(0, 2);
    setLevel(next); setOptions([...distractors, next.clues[0]].sort(() => Math.random() - 0.5)); setResult("idle");
  }
  useEffect(() => { if (!level && pool.length) newChallenge(); }, [pool.length]);
  if (!level) return <div className="loading-screen"><div className="seal">填</div><p>正在整理推理題…</p></div>;
  const maskedStory = level.story.replace(level.clues[0], "＿＿＿＿");
  function answer(choice: string) {
    if (result !== "idle") return;
    if (choice === level!.clues[0]) { setResult("correct"); onSolved(level!.id); } else setResult("wrong");
  }
  return <>
    <section className="case-meta"><div className="case-number"><Brain size={18} /> FILL CASE <strong>{String(level.id).padStart(3, "0")}</strong></div><div className="case-tags"><span>填空推理</span><span className="normal">三選一</span></div></section>
    <section className="case-layout"><article className="case-paper"><div className="paper-topline"><span>REASONING FILE / 填空調查</span><span>● RANDOM CASE</span></div><h2>{level.title}</h2><div className="paper-rule" /><p className="instruction"><Brain size={17} /> 讀完案情，選出最能補回證詞的短語</p><div className="story-text">{maskedStory}</div><div className="paper-footer"><span>推理筆記 · 先看前後文，再看語氣</span><span>◈</span></div></article><aside className="detective-panel"><div className="panel-heading"><div className="panel-icon"><Brain size={18} /></div><div><span>填空面板</span><strong>{result === "correct" ? "答案正確" : "哪句話最可疑？"}</strong></div></div><div className="panel-divider" /><div className={result === "correct" ? "solution" : "panel-empty"}>{result === "correct" ? <><div className="solution-title"><span className="success-icon"><Check size={17} /></span><span>推理成功</span></div><p>{level.explanation}</p><div className="conclusion"><span>CASE CONCLUSION</span><strong>{level.conclusion}</strong></div></> : <><p>哪個短語放回空格後，最能解釋人物的可疑反應？</p><div className="panel-actions choice-list">{options.map((option) => <button key={option} className="secondary-button" onClick={() => answer(option)}>{option}</button>)}</div>{result === "wrong" && <div className="feedback wrong"><X size={16} />再讀一次上下文，這個選項未能解釋現場矛盾。</div>}</>}</div><div className="panel-actions"><button className="secondary-button" onClick={onBack}><Search size={15} />普通查案</button><button className="primary-button" onClick={newChallenge}><Shuffle size={15} />換一題</button></div></aside></section>
  </>;
}

function VerdictMode({ levels, unlocked, onSolved, onBack }: { levels: Level[]; unlocked: number; onSolved: (id: number) => void; onBack: () => void }) {
  const pool = levels.slice(0, Math.max(1, Math.min(unlocked, levels.length)));
  const [level, setLevel] = useState<Level | null>(null);
  const [statement, setStatement] = useState("");
  const [isTrue, setIsTrue] = useState(false);
  const [result, setResult] = useState<"idle" | "correct" | "wrong">("idle");
  function newChallenge() {
    const next = pool[Math.floor(Math.random() * pool.length)] ?? null;
    if (!next) return;
    const truth = Math.random() > 0.5;
    setLevel(next); setIsTrue(truth); setStatement(truth ? next.explanation.split("。")[0] + "。" : "這個線索只是普通口誤，與現場物證及人物動線沒有關係。 "); setResult("idle");
  }
  useEffect(() => { if (!level && pool.length) newChallenge(); }, [pool.length]);
  if (!level) return <div className="loading-screen"><div className="seal">判</div><p>正在準備證詞…</p></div>;
  function judge(answer: boolean) { if (result !== "idle") return; if (answer === isTrue) { setResult("correct"); onSolved(level!.id); } else setResult("wrong"); }
  return <>
    <section className="case-meta"><div className="case-number"><BadgeCheck size={18} /> VERDICT <strong>{String(level.id).padStart(3, "0")}</strong></div><div className="case-tags"><span>證詞判決</span><span className="normal">真假判斷</span></div></section>
    <section className="case-layout"><article className="case-paper"><div className="paper-topline"><span>WITNESS FILE / 證詞審查</span><span>● RANDOM CASE</span></div><h2>{level.title}</h2><div className="paper-rule" /><p className="instruction"><BadgeCheck size={17} /> 先閱讀案情，再判斷下列證詞是否可信</p><div className="story-text">{level.story}</div><div className="paper-footer"><span>審訊筆記 · 證詞要和物證對得上</span><span>◈</span></div></article><aside className="detective-panel"><div className="panel-heading"><div className="panel-icon"><BadgeCheck size={18} /></div><div><span>證詞判決</span><strong>{result === "correct" ? "判決正確" : "這句話可信嗎？"}</strong></div></div><div className="panel-divider" /><div className={result === "correct" ? "solution" : "panel-empty"}>{result === "correct" ? <><div className="solution-title"><span className="success-icon"><Check size={17} /></span><span>判斷成功</span></div><p>{level.explanation}</p><div className="conclusion"><span>CASE CONCLUSION</span><strong>{level.conclusion}</strong></div></> : <><div className="feedback"><FileText size={16} /><span>證詞：{statement}</span></div><div className="panel-actions"><button className="primary-button" onClick={() => judge(true)}>可信</button><button className="secondary-button" onClick={() => judge(false)}>可疑</button></div>{result === "wrong" && <div className="feedback wrong"><X size={16} />判斷不對，再比較證詞與現場物證。</div>}</>}</div><div className="panel-actions"><button className="secondary-button" onClick={onBack}><Search size={15} />普通查案</button><button className="primary-button" onClick={newChallenge}><Shuffle size={15} />換一題</button></div></aside></section>
  </>;
}

function RushMode({ levels, unlocked, onSolved, onBack }: { levels: Level[]; unlocked: number; onSolved: (id: number) => void; onBack: () => void }) {
  const pool = levels.slice(0, Math.max(1, Math.min(unlocked, levels.length)));
  const [level, setLevel] = useState<Level | null>(null);
  const [seconds, setSeconds] = useState(45);
  const [solved, setSolved] = useState(false);
  const [message, setMessage] = useState("先讀完整案情，再在倒數結束前找出破綻。");
  const parts = useMemo(() => level ? tokenize(level.story, level.clues) : [], [level]);

  function newChallenge() {
    setLevel(pool[Math.floor(Math.random() * pool.length)] ?? null);
    setSeconds(45); setSolved(false); setMessage("先讀完整案情，再在倒數結束前找出破綻。");
  }
  useEffect(() => { if (!level && pool.length) newChallenge(); }, [pool.length]);
  useEffect(() => {
    if (!level || solved || seconds <= 0) return;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [level, solved, seconds]);
  useEffect(() => { if (seconds === 0 && !solved) setMessage("時間到。重新抽一宗案件，再試一次。"); }, [seconds, solved]);

  function choose(part: { text: string; clue: boolean }) {
    if (!level || solved || seconds <= 0) return;
    if (part.clue) { setSolved(true); setMessage("判斷正確！你在限時內找到了破綻。"); onSolved(level.id); }
    else { setSeconds((value) => Math.max(0, value - 5)); setMessage("這個字詞暫時沒有破綻，扣除 5 秒。再讀一次上下文。"); }
  }

  if (!level) return <div className="loading-screen"><div className="seal">速</div><p>正在抽取限時案件…</p></div>;
  return <>
    <section className="case-meta"><div className="case-number"><Zap size={18} /> SPEED CASE <strong>{String(level.id).padStart(3, "0")}</strong></div><div className="case-tags"><span>限時速破</span><span className={seconds <= 10 ? "expert" : "normal"}><Clock3 size={13} /> {seconds} 秒</span></div></section>
    <section className="case-layout">
      <article className="case-paper"><div className="paper-topline"><span>RUSH FILE / 限時調查</span><span>● RANDOM CASE</span></div><h2>{level.title}</h2><div className="paper-rule" /><p className="instruction"><Target size={17} /> 點出你認為可疑的字詞；點錯會扣 5 秒</p><div className="story-text">{parts.map((part) => <span key={part.key} className={`story-piece ${part.clue ? "clue-piece" : "non-clue"} ${solved && part.clue ? "selected" : ""}`} onClick={() => choose(part)} role="button" tabIndex={0}>{part.text}</span>)}</div><div className="paper-footer"><span>限時偵探筆記 · 先判斷，再點擊</span><span>◈</span></div></article>
      <aside className="detective-panel"><div className="panel-heading"><div className="panel-icon"><Zap size={18} /></div><div><span>速破面板</span><strong>{solved ? "判斷成功" : `${seconds} 秒後結束`}</strong></div></div><div className="panel-divider" /><div className={solved ? "solution" : seconds === 0 ? "feedback wrong" : "panel-empty"}>{solved ? <><div className="solution-title"><span className="success-icon"><Check size={17} /></span><span>限時破解成功</span></div><p>{level.explanation}</p><div className="conclusion"><span>CASE CONCLUSION</span><strong>{level.conclusion}</strong></div></> : <><Eye size={27} /><p>{message}</p></>}</div><div className="panel-actions"><button className="secondary-button" onClick={onBack}><Search size={15} />普通查案</button><button className="primary-button" onClick={newChallenge}><Shuffle size={15} />再抽一關</button></div></aside>
    </section>
  </>;
}

function Archive({ levels, progress, currentId, page: pageProp, onPageChange, onSelect }: { levels: Level[]; progress: Progress; currentId: number; page: number; onPageChange: (page: number) => void; onSelect: (id: number) => void }) {
  const pageSize = 100;
  const pageCount = Math.ceil(levels.length / pageSize);
  const page = Math.min(Math.max(pageProp, 0), Math.max(pageCount - 1, 0));
  const visibleLevels = levels.slice(page * pageSize, (page + 1) * pageSize);
  return <section className="archive"><div className="archive-heading"><div><p className="eyebrow"><span className="dot" /> CASE ARCHIVE</p><h2>案件檔案庫</h2><p>已解鎖的案件可以隨時重溫；灰色檔案仍等待上一宗真相。</p></div><div className="archive-total"><strong>{progress.completed.length}</strong><span>已破解 / {levels.length} 宗</span></div></div><div className="archive-grid">{visibleLevels.map((item) => { const unlocked = item.id <= progress.unlocked; const done = progress.completed.includes(item.id); return <button key={item.id} disabled={!unlocked} onClick={() => onSelect(item.id)} className={`archive-card ${!unlocked ? "locked" : ""} ${item.id === currentId ? "selected-card" : ""}`}><div className="archive-card-top"><span className="archive-id">{String(item.id).padStart(3, "0")}</span>{done ? <Check size={16} /> : unlocked ? <FileText size={16} /> : <span className="lock">—</span>}</div><strong>{item.title}</strong><span className="archive-chapter">{item.chapter} · {item.difficulty}</span></button>; })}</div><div className="archive-pager"><button className="secondary-button" disabled={page === 0} onClick={() => onPageChange(Math.max(0, page - 1))}>上一批</button><span>第 {page + 1} / {pageCount} 批 · 每批 {pageSize} 宗</span><button className="secondary-button" disabled={page === pageCount - 1} onClick={() => onPageChange(Math.min(pageCount - 1, page + 1))}>下一批</button></div></section>;
}
