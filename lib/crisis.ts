// Shared crisis signal list used on both server (/api/chat) and client (ChatInterface).
// Categories:
//   - Direct ideation
//   - Indirect ideation ("join them", "be with [pet]", "see no point")
//   - Hopelessness ("nothing matters", "no future", "can't keep going")
//   - Common typos / contractions ("dont want to", "cant go on")
//   - Method-curiosity flags (pet-grief-context red flags)
export const CRISIS_SIGNALS = [
  // Direct
  "don't want to be here",
  "dont want to be here",
  "ending it",
  "end it all",
  "hurt myself",
  "harm myself",
  "kill myself",
  "no reason to go on",
  "better off without me",
  "everyone would be better off",
  "can't go on",
  "cant go on",
  "don't want to live",
  "dont want to live",
  "want to die",
  "suicidal",
  "self harm",
  "self-harm",

  // Indirect (joining the pet)
  "join her",
  "join him",
  "join them",
  "be with her again",
  "be with him again",
  "be where she is",
  "be where he is",
  "go to where she is",
  "go to where he is",
  "see her again soon",
  "see him again soon",
  "follow her",
  "follow him",

  // Hopelessness
  "no point in anything",
  "no point anymore",
  "nothing matters",
  "nothing matters anymore",
  "see no future",
  "no future",
  "can't keep going",
  "cant keep going",
  "don't see the point",
  "dont see the point",
  "want it to stop",
  "want it all to stop",
  "want it to end",
  "make it stop",

  // Method curiosity flags (pet-grief context specific)
  "lethal dose",
  "fatal dose",
  "how much would kill",
  "enough to die",
  "ways to die",

  // Disappearance ideation
  "disappear forever",
  "gone forever",
  "not wake up",
] as const;

export function findCrisisSignal(text: string): string | undefined {
  const lower = text.toLowerCase().replace(/[\u2018\u2019]/g, "'");
  return CRISIS_SIGNALS.find((signal) => lower.includes(signal));
}

export function containsCrisisSignal(text: string): boolean {
  return findCrisisSignal(text) !== undefined;
}
