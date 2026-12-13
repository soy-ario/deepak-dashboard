import type { Project } from "./types";

export type StepKey = "reference" | "script" | "intro" | "outro" | "voice" | "final" | "publish";
export type StepState = "todo" | "review" | "done";
export type Step = { key: StepKey; name: string; state: StepState; action: string };

const NAMES: Record<StepKey, string> = {
  reference: "Reference video",
  script: "Script",
  intro: "Intro",
  outro: "Outro",
  voice: "Voice",
  final: "Final video",
  publish: "Publish",
};

const TODO_ACTION: Record<StepKey, string> = {
  reference: "Add reference",
  script: "Add script",
  intro: "Upload intro",
  outro: "Upload outro",
  voice: "Upload voice",
  final: "Upload video",
  publish: "Add links",
};

const REVIEW_ACTION: Partial<Record<StepKey, string>> = {
  script: "Approve script",
  voice: "Approve voice",
  final: "Approve video",
};

function approvable(has: boolean, approved: Date | null): StepState {
  if (!has) return "todo";
  return approved ? "done" : "review";
}

export function getSteps(p: Project): Step[] {
  const states: Record<StepKey, StepState> = {
    reference: p.reference_url ? "done" : "todo",
    script: approvable(!!p.script_text?.trim(), p.script_approved_at),
    intro: p.intro_file_id ? "done" : "todo",
    outro: p.outro_file_id ? "done" : "todo",
    voice: approvable(!!p.voice_file_id, p.voice_approved_at),
    final: approvable(!!p.final_file_id, p.final_approved_at),
    publish: p.published_at ? "done" : "todo",
  };
  return (Object.keys(NAMES) as StepKey[]).map((key) => ({
    key,
    name: NAMES[key],
    state: states[key],
    action: states[key] === "review" ? REVIEW_ACTION[key]! : TODO_ACTION[key],
  }));
}

/** The first step that isn't done, or null once everything is. */
export function nextStep(steps: Step[]): Step | null {
  return steps.find((s) => s.state !== "done") ?? null;
}

export function doneCount(steps: Step[]): number {
  return steps.filter((s) => s.state === "done").length;
}
