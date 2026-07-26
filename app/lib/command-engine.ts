export type CommandResult = {
  response: string;
  action?: "add-task" | "add-note" | "timer" | "briefing" | "analysis";
  payload?: string;
  seconds?: number;
};

function calculate(command: string) {
  const match = command.replace(/\s/g, "").match(/(-?\d+(?:\.\d+)?)([+\-*/])(-?\d+(?:\.\d+)?)/);
  if (!match) return "I need a basic expression such as 48 * 12.";
  const a = Number(match[1]);
  const b = Number(match[3]);
  const operator = match[2];
  if (operator === "/" && b === 0) return "Division by zero is undefined.";
  const result = operator === "+" ? a + b : operator === "-" ? a - b : operator === "*" ? a * b : a / b;
  return `${a} ${operator} ${b} equals ${Number(result.toFixed(8))}.`;
}

export function processCommand(rawCommand: string): CommandResult {
  const command = rawCommand.trim();
  const lower = command.toLowerCase();
  const catalogCommand = findCatalogCommand(command);

  if (catalogCommand) {
    return {
      response: catalogCommand.response,
    };
  }

  if (/^(system )?status|diagnostic/.test(lower)) {
    return { response: "All browser-local systems are operational. Voice, command routing, scheduling, storage, and speech output are ready." };
  }
  if (/^(calculate|compute|what is)\b/.test(lower)) {
    return { response: calculate(command) };
  }
  if (/^(add|create) (a )?task\b/.test(lower)) {
    const task = command.replace(/^(add|create) (a )?task\s*:?\s*/i, "").trim();
    return task ? { response: `Task queued: ${task}.`, action: "add-task", payload: task } : { response: "Tell me what task to add." };
  }
  if (/^(remember|note)\b/.test(lower)) {
    const note = command.replace(/^(remember|note)\s*:?\s*/i, "").trim();
    return note ? { response: "Note saved locally.", action: "add-note", payload: note } : { response: "Tell me what you want saved." };
  }
  const timerMatch = lower.match(/(?:set|start) (?:a )?timer (?:for )?(\d+)\s*(second|seconds|minute|minutes)/);
  if (timerMatch) {
    const quantity = Number(timerMatch[1]);
    const seconds = timerMatch[2].startsWith("minute") ? quantity * 60 : quantity;
    return { response: `Timer set for ${quantity} ${timerMatch[2]}.`, action: "timer", seconds };
  }
  if (/briefing|daily brief|morning brief/.test(lower)) {
    return { response: "Generating your operational briefing.", action: "briefing" };
  }
  if (/^(analyze|decide|compare|should i)\b/.test(lower)) {
    const subject = command.replace(/^(analyze|decide|compare|should i)\s*:?\s*/i, "").trim();
    return { response: "I mapped the decision into benefits, risks, and a practical recommendation.", action: "analysis", payload: subject || "the proposed decision" };
  }
  if (/help|capabilities|what can you do/.test(lower)) {
    return { response: "I can create tasks, save notes, set timers, calculate expressions, generate a briefing, analyze a decision, report system status, and speak responses aloud. Everything runs in this browser." };
  }
  return { response: "Command not matched. Try “system status,” “create task update my README,” “set a timer for 30 seconds,” “calculate 48 * 12,” or “analyze whether I should launch this feature.”" };
}
import { findCatalogCommand } from "./command-catalog";
