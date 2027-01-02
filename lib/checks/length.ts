import type { Draft, FormatPart, Issue, Rubric } from "../draft";

// Counts the words in a text. Words are separated by spaces or new lines
export function countWords(text: string): number {
  return text.split(/\s+/).filter((word) => word !== "").length;
}

// Finds parts that are over their own limit, and a script that is over the whole limit
export function checkLength(draft: Draft, parts: FormatPart[], rubric: Rubric): Issue[] {
  const issues: Issue[] = [];
  let total = 0;

  for (const scene of draft.scenes) {
    const sceneWordCount = countWords(scene.body);
    total += sceneWordCount;

    const limit = parts.find((partElem) => partElem.part === scene.part)?.max_words;
    if (limit !== undefined && sceneWordCount > limit) {
      issues.push({
        part: scene.part,
        message: `This part has ${sceneWordCount} words, but its limit is ${limit}. Cut at least ${sceneWordCount - limit}.`,
      });
    }
  }

  if (total > rubric.word_limit) {
    issues.push({
      part: null, // about the whole script
      message: `The script has ${total} words, but its limit is ${rubric.word_limit}. Cut at least ${total - rubric.word_limit}.`,
    });
  }

  return issues;
}
