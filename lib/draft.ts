import { z } from "zod";

// Part 1: nobody has checked this data yet, so Zod checks it

// What the AI sends us
export const draftSceneSchema = z.object({
  id: z.string().nullable(), // null on the first save, because the scene doesn't exist yet
  part: z.string(), // like "Myth"
  body: z.string(), // the words of the scene
});
export type DraftScene = z.infer<typeof draftSceneSchema>;

export const draftSchema = z.object({
  based_on_version: z.number().int().positive().nullable(), // null on the first save
  scenes: z.array(draftSceneSchema), // in script order
});
export type Draft = z.infer<typeof draftSchema>;

// The rules, from the formats and rubrics tables
export const formatPartSchema = z.strictObject({
  part: z.string(),
  job: z.string(),
  max_words: z.number().int().positive().optional(), // left out when the part has no limit of its own
});
export type FormatPart = z.infer<typeof formatPartSchema>;

export const formatSchema = z.strictObject({
  id: z.string(), // "myth-then-truth"
  name: z.string(),
  use_when: z.string(),
  material_needed: z.array(z.string()),
  parts: z.array(formatPartSchema), // in order
});
export type Format = z.infer<typeof formatSchema>;

export const rubricSchema = z.strictObject({
  word_limit: z.number().int().positive(), // must be a whole number, more than 0
  banned: z.array(z.string()),
});
export type Rubric = z.infer<typeof rubricSchema>;

// Part 2: this data is already checked, so a plain type is enough

// What is already saved
export type SavedScene = {
  id: string;
  part: string;
  body: string;
  locked: boolean;
  pending_notes: string[]; // empty list means no pending note
};

export type SavedScript = {
  id: string;
  title: string;
  format_id: string; // tells our server which format to check against
  status: "open" | "closed";
  latest_version: number;
  approved_version: number | null;
  scenes: SavedScene[]; // from the latest version, in order
};

// One problem found in a draft
export type Issue = {
  part: string | null; // null when it's about the whole script
  message: string; // tells the AI exactly what to fix
};
