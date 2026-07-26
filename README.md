# Aegis Command

Aegis Command is an original cinematic voice assistant and browser-automation portfolio project. It combines a futuristic command-center interface with deterministic local tools, speech recognition, spoken responses, timers, task execution, briefings, notes, calculations, and decision analysis.

It is inspired by the general idea of science-fiction command systems, but it does not use Iron Man, Tony Stark, JARVIS, Marvel branding, character likenesses, or proprietary voices.

## Features

- Browser speech recognition for voice commands
- Speech synthesis for spoken responses
- Typed-command fallback
- Extensible, typed command-routing engine
- Task queue with simulated execution states
- Timers with completion announcements
- Local notes and operational briefings
- Basic calculations and decision-analysis artifacts
- Event stream and system telemetry
- Responsive cinematic HUD interface
- Reduced-motion accessibility support
- No API key, account, or paid service

## Supported commands

```text
System status
Create task prepare interview notes
Remember ask about the engineering culture
Set a timer for 30 seconds
Calculate 48 * 12
Generate my daily briefing
Analyze whether I should ship a beta
What can you do?
```

## Technology

- Next.js
- React
- TypeScript
- Tailwind CSS
- Web Speech API
- SpeechSynthesis API
- Browser-local state

## Local setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Verification

```bash
npm run lint
npm run build
```

## Browser compatibility

Typed commands work in modern browsers. Speech recognition support varies by browser and may require microphone permission. The application detects support and always preserves typed-command access.

## Honest scope

Aegis is not a foundation model and does not claim human-level or movie-level intelligence. Its “critical thinking” feature is a transparent deterministic decision framework. Automations are deliberately confined to browser-safe demo actions.

## Future extensions

- Server-side model provider adapter
- Calendar and task-manager integrations
- Secure user-defined automation recipes
- Persistent encrypted storage
- Streaming tool traces
- Desktop companion application
