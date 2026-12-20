/** The sections of the "organisation details" card, in order. No numbers are shown on screen;
 *  `short` is the label on the contents links at the top. */
export interface OrgSection {
  key: string;
  title: string;
  note?: string;
  short: string;
}

export const ORG_SECTIONS: OrgSection[] = [
  { key: 'founders', title: 'Founder profiles', short: 'founders' },
  { key: 'brief', title: 'Organisation brief', short: 'brief' },
  { key: 'geography', title: 'Geographical coverage', short: 'geography' },
  { key: 'wfps', title: 'Women foodpreneurs covered', short: 'women foodpreneurs covered' },
  { key: 'markets', title: 'Markets', note: 'market channel shift', short: 'markets' },
  { key: 'partnerships', title: 'Partnerships', short: 'partnerships' },
  // 'economics' (unit economics) is hidden for now at the team's request; its content stays in the data
  { key: 'plan', title: 'Scalability Plan & Vision', short: 'scalability plan' },
  { key: 'swot', title: 'SWOT', short: 'swot' },
];

/** How a section's content is drawn. Real data will fill the same shapes later. */
export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'subhead'; text: string }
  | { kind: 'people'; rows: { name: string; role: string }[] }
  | { kind: 'brief'; description: string; model: string; barriers: string[] }
  | { kind: 'names'; label: string; items: string[] }
  | { kind: 'panels'; panels: { title: string; total: string; note?: string; lines: [string, string][] }[] }
  | { kind: 'compare'; before: string; now: string }
  | { kind: 'items'; rows: { title: string; lines: [string, string][] }[] }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'bullets'; items: string[] }
  | { kind: 'group'; heading: string; items: string[] }
  | { kind: 'rows'; rows: { heading: string; text: string }[] }
  | { kind: 'swot'; s: string | string[]; w: string | string[]; o: string | string[]; t: string | string[] };

/** One organisation's details: content per section key. A missing or empty section is not shown. */
export type OrgDetailsData = Record<string, Block[]>;

/** Reads Org.details; anything missing or malformed means "not loaded" (null). */
export function parseDetails(json: string | null | undefined): OrgDetailsData | null {
  if (!json) return null;
  try {
    const v = JSON.parse(json);
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as OrgDetailsData) : null;
  } catch {
    return null;
  }
}
