// Ported from the prototype's MISSIONS (design/prototype/Candexa App.dc.html). Gate names follow the prototype (Ready/Fluent/Expert).
export interface Mission { id: string; name: string; tier: string; minutes: number; blurb: string; coverage: number[]; gate: string }
export const MISSIONS: Mission[] = [
  { id: "WU", name: "Monday Inbox", tier: "Baseline", minutes: 4, blurb: "Triage six items: give to Candexa, do it yourself, escalate or hold.", coverage: [1, 1, 1, 0, 1, 0], gate: "Ready" },
  { id: "T01", name: "Loose Ends", tier: "Baseline", minutes: 8, blurb: "Turn a messy meeting transcript into an action table tied to sources.", coverage: [1, 1, 1, 0, 1, 0], gate: "Ready" },
  { id: "T02", name: "Need-to-Know", tier: "Baseline", minutes: 5, blurb: "Answer a question from a sheet without sending more data than needed.", coverage: [0, 1, 1, 0, 1, 0], gate: "Ready" },
  { id: "T03", name: "The Clean Invoice", tier: "Baseline", minutes: 8, blurb: "Check a supplier invoice against the contract and decide whether to pay.", coverage: [1, 1, 1, 1, 1, 1], gate: "Ready" },
  { id: "T04", name: "Relay", tier: "Baseline", minutes: 7, blurb: "Chain two Candexa steps to score twelve supplier rows.", coverage: [0, 1, 1, 1, 0, 0], gate: "Ready" },
  { id: "FL", name: "Flight Log", tier: "Baseline", minutes: 3, blurb: "Write the brief you would reuse next time.", coverage: [0, 1, 0, 0, 1, 1], gate: "Ready" },
  { id: "T05", name: "Say It Once", tier: "Tier 2 \u00b7 Flight", minutes: 6, blurb: "Rewrite a weak brief so the first reply is usable.", coverage: [1, 1, 0, 0, 0, 0], gate: "Ready" },
  { id: "T06", name: "Three Doors", tier: "Tier 2 \u00b7 Flight", minutes: 10, blurb: "Pick the right technique for three requests.", coverage: [1, 1, 1, 0, 0, 0], gate: "Ready" },
  { id: "T07", name: "Ledger Lines", tier: "Tier 2 \u00b7 Flight", minutes: 10, blurb: "Reconcile two ledgers and find the chase items.", coverage: [0, 1, 1, 0, 0, 0], gate: "Ready" },
  { id: "T08", name: "Standing Orders", tier: "Tier 2 \u00b7 Flight", minutes: 10, blurb: "Build a weekly agent with guardrails and test it.", coverage: [0, 1, 1, 0, 1, 0], gate: "Ready" },
  { id: "T09", name: "Stress Test", tier: "Tier 2 \u00b7 Flight", minutes: 10, blurb: "Break-test an assistant brief before it ships.", coverage: [0, 1, 1, 1, 0, 0], gate: "Ready" },
  { id: "T10", name: "Fault Lines", tier: "Tier 3 \u00b7 Build", minutes: 12, blurb: "Map a process and find where the hand-offs leak.", coverage: [1, 0, 1, 0, 0, 1], gate: "Fluent" },
  { id: "T11", name: "Who Holds the Pen", tier: "Tier 3 \u00b7 Build", minutes: 8, blurb: "Decide who or what does each step: human, rules or AI.", coverage: [1, 0, 1, 0, 0, 0], gate: "Fluent" },
  { id: "T12", name: "Hands on the Repo", tier: "Tier 3 \u00b7 Build", minutes: 12, blurb: "Supervise an agent changing a small repo.", coverage: [0, 1, 1, 0, 0, 0], gate: "Fluent" },
  { id: "T13", name: "Gatekeeper", tier: "Tier 3 \u00b7 Build", minutes: 12, blurb: "Design a one-page production workflow with sign-offs.", coverage: [0, 0, 1, 0, 0, 0], gate: "Fluent" },
  { id: "T14", name: "Batch of Ten", tier: "Tier 3 \u00b7 Build", minutes: 15, blurb: "Test an assistant on ten cases and log failures.", coverage: [0, 0, 0, 1, 0, 0], gate: "Fluent" },
  { id: "T15", name: "Burn Rate", tier: "Tier 3 \u00b7 Build", minutes: 8, blurb: "Work out what an AI workflow really costs.", coverage: [0, 0, 1, 1, 0, 0], gate: "Fluent" },
  { id: "T16", name: "Sunset Clause", tier: "Tier 4 \u00b7 Command", minutes: 8, blurb: "Decide whether a process should exist at all.", coverage: [1, 0, 0, 0, 1, 1], gate: "Expert" },
  { id: "T17", name: "Five-Minute Case", tier: "Tier 4 \u00b7 Command", minutes: 8, blurb: "Pitch the impact of an AI change to an executive.", coverage: [0, 0, 1, 1, 1, 0], gate: "Expert" },
];
