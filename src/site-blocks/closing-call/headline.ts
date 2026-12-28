type Words = { heading?: string; line1?: string; line2?: string };

/**
 * What the closing call says as its heading. Every part is optional, and an owner may empty any of them: two lines make the two-voice heading,
 * one that is left stands alone, and with none there is no heading at all (an empty one is an accessibility failure).
 */
export function closingHeadline({ heading, line1, line2 }: Words): { voices: 2; line1: string; line2: string } | { voices: 1; pointer: string; text: string } | null {
  if (line1 !== undefined && line2 !== undefined) return { voices: 2, line1, line2 };
  if (heading !== undefined) return { voices: 1, pointer: "/heading", text: heading };
  if (line1 !== undefined) return { voices: 1, pointer: "/line1", text: line1 };
  if (line2 !== undefined) return { voices: 1, pointer: "/line2", text: line2 };
  return null;
}
