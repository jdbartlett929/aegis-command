export type CatalogCommand = {
  phrase: string;
  category: string;
  response: string;
};

type Topic = {
  category: string;
  subjects: string[];
  responses: string[];
};

const prefixes = [
  "give me",
  "show me",
  "tell me",
  "provide",
  "i need",
  "share",
  "generate",
  "what is",
];

const suffixes = [
  "",
  "please",
  "for today",
  "right now",
];

const topics: Topic[] = [
  {
    category: "Productivity",
    subjects: ["a productivity tip", "a time management tip", "a workflow improvement", "a prioritization method", "a way to work faster"],
    responses: [
      "Choose one outcome for the next 45 minutes, remove unrelated tabs, and define what “done” looks like before starting.",
      "Sort work by impact and urgency, then complete the highest-impact item before checking messages.",
      "Turn repeated work into a checklist. Consistency saves more time than trying to remember every step.",
    ],
  },
  {
    category: "Interview",
    subjects: ["an interview tip", "a technical interview tip", "a behavioral interview tip", "a recruiter question", "an interview preparation step"],
    responses: [
      "Prepare one concise story each for leadership, conflict, failure, learning, and measurable impact using the STAR structure.",
      "For technical questions, state assumptions, explain tradeoffs, test edge cases, and communicate before optimizing.",
      "Ask the interviewer how success is measured in the first 90 days. It signals ownership and gives you useful context.",
    ],
  },
  {
    category: "Software development",
    subjects: ["a coding tip", "a software engineering tip", "a debugging strategy", "a code review tip", "a testing recommendation"],
    responses: [
      "Reproduce the smallest failing case, inspect actual state at the failure boundary, and change one variable at a time.",
      "Name functions after outcomes, keep side effects near system boundaries, and make invalid states difficult to represent.",
      "Test the main workflow, empty input, malformed input, boundary values, and the most likely external failure.",
    ],
  },
  {
    category: "Cybersecurity",
    subjects: ["a cybersecurity tip", "a security check", "a secure coding tip", "a privacy recommendation", "an application security reminder"],
    responses: [
      "Keep secrets server-side, validate untrusted input, apply least privilege, and log security-relevant failures without exposing sensitive data.",
      "Review authentication, authorization, input handling, dependency risk, secret storage, and recovery behavior separately.",
      "Security controls should fail closed: when identity or permission checks are uncertain, deny the operation and record the reason.",
    ],
  },
  {
    category: "AWS",
    subjects: ["an aws tip", "a cloud architecture tip", "a serverless recommendation", "an aws cost tip", "a cloud reliability check"],
    responses: [
      "Use queues to absorb bursts, dead-letter queues for repeated failures, and idempotent workers so retries remain safe.",
      "Start with managed services, tag resources consistently, set a small budget alarm, and measure before increasing capacity.",
      "Design for observable failure: structured logs, useful metrics, alarms with owners, and a documented recovery path.",
    ],
  },
  {
    category: "Projects",
    subjects: ["a project idea", "a portfolio project tip", "a project planning method", "a launch checklist", "a project improvement"],
    responses: [
      "Build around a clear user problem, show one complete workflow, document tradeoffs, and provide a live demo without login friction.",
      "Define acceptance criteria before coding, ship the smallest complete version, test it, then add polish based on observed gaps.",
      "A strong portfolio project explains the problem, architecture, constraints, verification, and what you would improve next.",
    ],
  },
  {
    category: "Career",
    subjects: ["a career tip", "a job search tip", "a networking tip", "a resume recommendation", "a recruiter outreach idea"],
    responses: [
      "Lead with evidence: a shipped project, measurable result, or specific technical decision is stronger than a list of adjectives.",
      "Tailor the top third of your resume to the role, then make every project bullet explain what you built and why it mattered.",
      "Send short outreach that names the role, connects one relevant project, and asks one thoughtful question.",
    ],
  },
  {
    category: "Focus",
    subjects: ["a focus technique", "a concentration tip", "a deep work method", "a distraction solution", "a study strategy"],
    responses: [
      "Write the next physical action, set a 25-minute timer, and keep a separate note for distractions instead of switching tasks.",
      "Make the environment support the goal: silence notifications, keep only necessary tools visible, and schedule a stopping point.",
      "Use active recall: close the reference, explain the concept from memory, then review what you missed.",
    ],
  },
  {
    category: "Leadership",
    subjects: ["a leadership tip", "a team communication tip", "a feedback method", "a delegation tip", "a conflict resolution step"],
    responses: [
      "Set a clear outcome, explain constraints, confirm ownership, and agree on when progress will be reviewed.",
      "Give feedback about observable behavior, its impact, and the desired next action—not assumptions about intent.",
      "Resolve conflict by restating the shared goal, separating facts from interpretations, and choosing a concrete next step.",
    ],
  },
  {
    category: "Communication",
    subjects: ["a writing tip", "a communication tip", "a presentation tip", "an email tip", "a documentation recommendation"],
    responses: [
      "Lead with the decision or outcome, provide only the context needed to evaluate it, and end with the next action.",
      "Use headings that answer questions, short paragraphs, concrete nouns, and examples where ambiguity is expensive.",
      "Before sending, remove throat-clearing language and verify that the reader can identify what you need from them.",
    ],
  },
];

export const commandCatalog: CatalogCommand[] = topics.flatMap((topic) =>
  prefixes.flatMap((prefix) =>
    topic.subjects.flatMap((subject) =>
      suffixes.map((suffix, index) => ({
        phrase: `${prefix} ${subject}${suffix ? ` ${suffix}` : ""}`,
        category: topic.category,
        response: topic.responses[index % topic.responses.length],
      })),
    ),
  ),
);

const catalogLookup = new Map(
  commandCatalog.map((command) => [normalize(command.phrase), command]),
);

function normalize(value: string) {
  return value.toLowerCase().replace(/[^\w\s]/g, "").replace(/\s+/g, " ").trim();
}

export function findCatalogCommand(input: string) {
  return catalogLookup.get(normalize(input));
}

export const commandCatalogStats = {
  total: commandCatalog.length,
  categories: topics.length,
  examples: topics.map((topic) => `Give me ${topic.subjects[0]}`),
};
