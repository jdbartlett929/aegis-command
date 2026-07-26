"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { processCommand } from "../lib/command-engine";
import { commandCatalogStats } from "../lib/command-catalog";

type SpeechRecognitionEventLike = { results: ArrayLike<{ 0: { transcript: string } }> };
type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;
type Task = { id: number; title: string; status: "Queued" | "Running" | "Complete" };
type Log = { id: number; time: string; message: string };
type Panel = { title: string; lines: string[] };

const sampleTasks: Task[] = [
  { id: 1, title: "Run portfolio deployment check", status: "Complete" },
  { id: 2, title: "Review open project tasks", status: "Queued" },
];
const prompts = ["System status", "Create task prepare interview notes", "Set a timer for 30 seconds", "Generate my daily briefing", "Analyze whether I should ship a beta"];

export function CommandCenter() {
  const [command, setCommand] = useState("");
  const [response, setResponse] = useState("Good evening, Julian. Aegis command systems are online.");
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [speaking, setSpeaking] = useState(true);
  const [tasks, setTasks] = useState<Task[]>(sampleTasks);
  const [notes, setNotes] = useState<string[]>([]);
  const [logs, setLogs] = useState<Log[]>([{ id: 1, time: "NOW", message: "Command center initialized" }]);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [timer, setTimer] = useState<number | null>(null);
  const idRef = useRef(10);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const browserWindow = window as typeof window & { SpeechRecognition?: SpeechRecognitionConstructor; webkitSpeechRecognition?: SpeechRecognitionConstructor };
    const Recognition = browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;
    if (Recognition) {
      const recognition = new Recognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-US";
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setCommand(transcript);
        runCommand(transcript);
      };
      recognition.onend = () => setListening(false);
      recognition.onerror = () => {
        setListening(false);
        addLog("Voice recognition could not complete");
      };
      recognitionRef.current = recognition;
      window.setTimeout(() => setVoiceSupported(true), 0);
    }
    return () => recognitionRef.current?.stop();
    // The voice engine is initialized once for this browser session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (timer === null) return;
    const interval = window.setInterval(() => setTimer((current) => {
      if (current === null) return null;
      if (current <= 1) {
        setResponse("Timer complete.");
        addLog("Timer completed");
        if (speaking) window.speechSynthesis.speak(new SpeechSynthesisUtterance("Timer complete."));
        return null;
      }
      return current - 1;
    }), 1000);
    return () => window.clearInterval(interval);
  }, [speaking, timer]);

  function addLog(message: string) {
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setLogs((current) => [{ id: idRef.current++, time, message }, ...current].slice(0, 6));
  }

  function speak(text: string) {
    if (!speaking || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02;
    utterance.pitch = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  function runCommand(value: string) {
    const result = processCommand(value);
    setResponse(result.response);
    addLog(`Command: ${value}`);
    speak(result.response);

    if (result.action === "add-task" && result.payload) {
      setTasks((current) => [{ id: idRef.current++, title: result.payload!, status: "Queued" }, ...current]);
    }
    if (result.action === "add-note" && result.payload) setNotes((current) => [result.payload!, ...current]);
    if (result.action === "timer" && result.seconds) setTimer(result.seconds);
    if (result.action === "briefing") {
      setPanel({ title: "Operational briefing", lines: [`${tasks.filter((task) => task.status !== "Complete").length} tasks remain in the queue.`, `${tasks.filter((task) => task.status === "Complete").length} tasks are complete.`, `${notes.length} local notes are stored.`, "All command-center modules report normal status."] });
    }
    if (result.action === "analysis") {
      setPanel({ title: "Decision analysis", lines: [`Objective: ${result.payload}`, "Potential upside: faster learning, visible progress, and earlier feedback.", "Primary risk: shipping before the core workflow is reliable.", "Recommendation: release a limited beta with clear success criteria, then review feedback before expanding scope."] });
    }
    setCommand("");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (command.trim()) runCommand(command.trim());
  }

  function toggleListening() {
    if (!recognitionRef.current) {
      setResponse("Voice recognition is not supported in this browser. Type a command instead.");
      return;
    }
    if (listening) recognitionRef.current.stop();
    else {
      setListening(true);
      recognitionRef.current.start();
    }
  }

  function runTask(id: number) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, status: "Running" } : task));
    window.setTimeout(() => {
      setTasks((current) => current.map((task) => task.id === id ? { ...task, status: "Complete" } : task));
      addLog(`Automation #${id} completed`);
    }, 900);
  }

  return (
    <main className="hud-grid min-h-screen overflow-hidden bg-[#02070c] text-[#d9faff]">
      <header className="border-b border-cyan-300/15 bg-[#04101a]/90">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="flex items-center gap-3"><div className="aegis-mark grid h-10 w-10 place-items-center rounded-full border border-cyan-300/50 text-sm font-black text-cyan-200">A</div><div><p className="font-semibold tracking-[.18em] text-cyan-100">AEGIS COMMAND</p><p className="text-[10px] uppercase tracking-[.32em] text-cyan-300/50">Autonomous browser operations</p></div></div>
          <div className="flex items-center gap-4 text-xs"><span className="flex items-center gap-2 text-emerald-300"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />SYSTEM ONLINE</span><span className="hidden text-cyan-200/50 sm:inline">LOCAL MODE · NO API KEY</span></div>
        </div>
      </header>

      <section className="mx-auto grid max-w-[1500px] gap-4 p-4 lg:grid-cols-[300px_1fr_320px]">
        <aside className="space-y-4">
          <HudPanel label="AUTOMATION QUEUE">
            <div className="space-y-3">{tasks.map((task) => <div key={task.id} className="border-l-2 border-cyan-300/30 bg-cyan-300/[.035] p-3"><div className="flex items-start justify-between gap-3"><p className="text-sm leading-5 text-cyan-50/85">{task.title}</p><span className={`text-[10px] font-bold ${task.status === "Complete" ? "text-emerald-300" : task.status === "Running" ? "text-amber-300" : "text-cyan-300/60"}`}>{task.status.toUpperCase()}</span></div>{task.status === "Queued" && <button onClick={() => runTask(task.id)} className="mt-3 text-[10px] font-bold tracking-wider text-cyan-300 hover:text-white">EXECUTE →</button>}</div>)}</div>
          </HudPanel>
          <HudPanel label="QUICK COMMANDS"><div className="flex flex-wrap gap-2">{prompts.map((prompt) => <button key={prompt} onClick={() => runCommand(prompt)} className="border border-cyan-300/15 bg-cyan-300/[.04] px-3 py-2 text-left text-xs text-cyan-100/70 hover:border-cyan-300/40 hover:text-white">{prompt}</button>)}</div><div className="mt-4 border-t border-cyan-300/10 pt-4"><p className="text-[10px] font-bold tracking-[.2em] text-cyan-300/50">COMMAND LIBRARY</p><p className="mt-2 text-2xl font-light text-cyan-100">{commandCatalogStats.total.toLocaleString()}+</p><p className="mt-1 text-xs text-cyan-50/40">{commandCatalogStats.categories} knowledge categories plus parameterized automations</p></div></HudPanel>
        </aside>

        <section className="flex min-h-[720px] flex-col items-center">
          <div className="relative mt-5 grid h-[330px] w-[330px] place-items-center sm:h-[420px] sm:w-[420px]">
            <div className={`orb-ring absolute inset-0 rounded-full border border-cyan-300/20 ${listening ? "listening" : ""}`} />
            <div className="orb-ring reverse absolute inset-[10%] rounded-full border border-dashed border-cyan-300/25" />
            <div className="absolute inset-[22%] rounded-full border border-cyan-200/20 bg-cyan-300/[.025] shadow-[0_0_70px_rgba(34,211,238,.1)]" />
            <div className={`core-orb relative grid h-28 w-28 place-items-center rounded-full border border-cyan-200/60 bg-cyan-300/10 shadow-[0_0_50px_rgba(103,232,249,.22)] ${listening ? "scale-110" : ""}`}><div className="h-12 w-12 rotate-45 border border-cyan-200/70 bg-cyan-200/10" /></div>
            <div className="absolute left-2 top-1/2 text-[10px] tracking-[.2em] text-cyan-300/50">VOICE LINK</div><div className="absolute right-0 top-[35%] text-[10px] tracking-[.2em] text-cyan-300/50">DECISION CORE</div>
          </div>

          <div className="mt-3 w-full max-w-3xl text-center"><p className="text-xs font-bold tracking-[.3em] text-cyan-300/60">{listening ? "LISTENING FOR COMMAND" : "AEGIS RESPONSE"}</p><p aria-live="polite" className="mx-auto mt-3 min-h-16 max-w-2xl text-xl font-light leading-8 text-cyan-50">{response}</p></div>

          {panel && <div className="mt-5 w-full max-w-2xl border border-cyan-300/20 bg-[#06131d]/90 p-5"><div className="flex items-center justify-between"><p className="text-xs font-bold tracking-[.25em] text-cyan-300">{panel.title.toUpperCase()}</p><button onClick={() => setPanel(null)} className="text-xs text-cyan-300/50">CLOSE</button></div><div className="mt-4 space-y-2">{panel.lines.map((line) => <p key={line} className="border-l border-cyan-300/30 pl-3 text-sm leading-6 text-cyan-50/75">{line}</p>)}</div></div>}

          <form onSubmit={submit} className="mt-auto flex w-full max-w-3xl items-center gap-3 border border-cyan-300/25 bg-[#06131d]/90 p-3 shadow-[0_0_40px_rgba(34,211,238,.06)]">
            <button type="button" onClick={toggleListening} aria-pressed={listening} aria-label={listening ? "Stop listening" : "Start voice command"} className={`grid h-12 w-12 shrink-0 place-items-center rounded-full border text-lg ${listening ? "border-red-300 bg-red-300/10 text-red-200" : "border-cyan-300/30 bg-cyan-300/5 text-cyan-200"}`}>◉</button>
            <label htmlFor="command" className="sr-only">Command input</label><input id="command" value={command} onChange={(event) => setCommand(event.target.value)} placeholder={voiceSupported ? "Type a command or activate voice link…" : "Type a command…"} className="min-w-0 flex-1 bg-transparent px-2 text-sm text-white outline-none placeholder:text-cyan-300/30" />
            <button disabled={!command.trim()} className="border border-cyan-300/30 px-4 py-3 text-xs font-bold tracking-wider text-cyan-200 disabled:opacity-30">EXECUTE</button>
          </form>
          <div className="mt-3 flex items-center gap-5 text-[10px] tracking-wider text-cyan-300/40"><button onClick={() => setSpeaking((value) => !value)}>VOICE OUTPUT: {speaking ? "ON" : "OFF"}</button>{timer !== null && <span className="text-amber-300">TIMER: {timer}s</span>}<span>MIC: {voiceSupported ? "AVAILABLE" : "UNAVAILABLE"}</span></div>
        </section>

        <aside className="space-y-4">
          <HudPanel label="SYSTEM TELEMETRY"><Metric label="COMMAND ROUTER" value="100%" /><Metric label="COMMAND PHRASES" value={commandCatalogStats.total.toLocaleString()} /><Metric label="VOICE INTERFACE" value={voiceSupported ? "READY" : "N/A"} /><Metric label="LOCAL STORAGE" value="SECURE" /><Metric label="AUTOMATIONS" value={`${tasks.filter((task) => task.status === "Complete").length}/${tasks.length}`} /></HudPanel>
          <HudPanel label="EVENT STREAM"><div className="space-y-3">{logs.map((log) => <div key={log.id} className="grid grid-cols-[48px_1fr] gap-2 text-xs"><span className="font-mono text-cyan-300/40">{log.time}</span><span className="leading-5 text-cyan-50/65">{log.message}</span></div>)}</div></HudPanel>
          <HudPanel label="MEMORY NOTES">{notes.length ? <div className="space-y-2">{notes.map((note) => <p key={note} className="border-l border-violet-300/40 pl-3 text-xs leading-5 text-cyan-50/65">{note}</p>)}</div> : <p className="text-xs leading-5 text-cyan-50/40">Say “remember” followed by a note to store it for this session.</p>}</HudPanel>
        </aside>
      </section>
      <footer className="border-t border-cyan-300/10 px-5 py-4 text-center text-[10px] tracking-[.2em] text-cyan-300/35">ORIGINAL PORTFOLIO DEMO · BROWSER-LOCAL AUTOMATION · VOICE AVAILABILITY VARIES BY BROWSER</footer>
    </main>
  );
}

function HudPanel({ label, children }: { label: string; children: React.ReactNode }) {
  return <section className="hud-panel border border-cyan-300/15 bg-[#05111a]/75 p-4"><h2 className="mb-4 border-b border-cyan-300/10 pb-3 text-[10px] font-bold tracking-[.28em] text-cyan-300/60">{label}</h2>{children}</section>;
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="mb-3 flex items-center justify-between text-xs last:mb-0"><span className="text-cyan-50/45">{label}</span><span className="font-mono text-cyan-200">{value}</span></div>;
}
