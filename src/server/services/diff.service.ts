import DiffMatchPatch from "diff-match-patch";

export type DiffSegmentType =
  | "added"
  | "removed"
  | "unchanged"
  | "common"
  | "unique-left"
  | "unique-right";

export interface DiffSegment {
  type: DiffSegmentType;
  content: string;
}

export interface SemanticDiffResult {
  leftLabel: string;
  rightLabel: string;
  segments: DiffSegment[];
  summary: {
    addedCount: number;
    removedCount: number;
    commonCount: number;
    uniqueLeftCount: number;
    uniqueRightCount: number;
  };
  leftBlocks: DiffSegment[];
  rightBlocks: DiffSegment[];
}

function normalizeText(text: string): string {
  return text.replace(/\r\n/g, "\n").trim();
}

function splitIntoBlocks(text: string): string[] {
  const normalized = normalizeText(text);
  if (!normalized) return [];
  const paragraphs = normalized.split(/\n{2,}/);
  if (paragraphs.length > 1) {
    return paragraphs.map((p) => p.trim()).filter(Boolean);
  }
  return normalized
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function blockSimilarity(a: string, b: string): number {
  const na = a.toLowerCase();
  const nb = b.toLowerCase();
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) return 0.85;
  const wordsA = new Set(na.split(/\s+/));
  const wordsB = new Set(nb.split(/\s+/));
  let intersection = 0;
  for (const w of wordsA) {
    if (wordsB.has(w)) intersection++;
  }
  const union = wordsA.size + wordsB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function alignBlocks(
  leftBlocks: string[],
  rightBlocks: string[]
): Array<{
  left: string | null;
  right: string | null;
  relation: "common" | "unique-left" | "unique-right" | "changed";
}> {
  const aligned: Array<{
    left: string | null;
    right: string | null;
    relation: "common" | "unique-left" | "unique-right" | "changed";
  }> = [];
  const usedRight = new Set<number>();

  for (const left of leftBlocks) {
    let bestIdx = -1;
    let bestScore = 0.5;

    for (let j = 0; j < rightBlocks.length; j++) {
      if (usedRight.has(j)) continue;
      const score = blockSimilarity(left, rightBlocks[j]);
      if (score > bestScore) {
        bestScore = score;
        bestIdx = j;
      }
    }

    if (bestIdx >= 0) {
      usedRight.add(bestIdx);
      const right = rightBlocks[bestIdx];
      aligned.push({
        left,
        right,
        relation: bestScore >= 0.95 ? "common" : "changed",
      });
    } else {
      aligned.push({ left, right: null, relation: "unique-left" });
    }
  }

  for (let j = 0; j < rightBlocks.length; j++) {
    if (!usedRight.has(j)) {
      aligned.push({
        left: null,
        right: rightBlocks[j],
        relation: "unique-right",
      });
    }
  }

  return aligned;
}

function charLevelDiff(left: string, right: string): DiffSegment[] {
  const dmp = new DiffMatchPatch();
  const diffs = dmp.diff_main(left, right);
  dmp.diff_cleanupSemantic(diffs);

  return diffs.map(([op, content]) => {
    if (op === DiffMatchPatch.DIFF_INSERT) {
      return { type: "added" as const, content };
    }
    if (op === DiffMatchPatch.DIFF_DELETE) {
      return { type: "removed" as const, content };
    }
    return { type: "unchanged" as const, content };
  });
}

export class DiffService {
  compare(
    leftText: string,
    rightText: string,
    leftLabel: string,
    rightLabel: string
  ): SemanticDiffResult {
    const leftBlocks = splitIntoBlocks(leftText);
    const rightBlocks = splitIntoBlocks(rightText);
    const aligned = alignBlocks(leftBlocks, rightBlocks);

    const segments: DiffSegment[] = [];
    const leftBlocksOut: DiffSegment[] = [];
    const rightBlocksOut: DiffSegment[] = [];

    let addedCount = 0;
    let removedCount = 0;
    let commonCount = 0;
    let uniqueLeftCount = 0;
    let uniqueRightCount = 0;

    for (const row of aligned) {
      if (row.relation === "common" && row.left && row.right) {
        segments.push({ type: "common", content: row.left });
        leftBlocksOut.push({ type: "common", content: row.left });
        rightBlocksOut.push({ type: "common", content: row.right });
        commonCount++;
      } else if (row.relation === "unique-left" && row.left) {
        segments.push({ type: "unique-left", content: row.left });
        leftBlocksOut.push({ type: "removed", content: row.left });
        rightBlocksOut.push({ type: "removed", content: "" });
        uniqueLeftCount++;
        removedCount++;
      } else if (row.relation === "unique-right" && row.right) {
        segments.push({ type: "unique-right", content: row.right });
        leftBlocksOut.push({ type: "added", content: "" });
        rightBlocksOut.push({ type: "added", content: row.right });
        uniqueRightCount++;
        addedCount++;
      } else if (row.left && row.right) {
        const charDiffs = charLevelDiff(row.left, row.right);
        for (const seg of charDiffs) {
          if (seg.content) segments.push(seg);
        }
        leftBlocksOut.push({ type: "unchanged", content: row.left });
        rightBlocksOut.push({ type: "unchanged", content: row.right });
        addedCount += charDiffs.filter((s) => s.type === "added").length;
        removedCount += charDiffs.filter((s) => s.type === "removed").length;
      }
    }

    return {
      leftLabel,
      rightLabel,
      segments,
      leftBlocks: leftBlocksOut.filter((s) => s.content),
      rightBlocks: rightBlocksOut.filter((s) => s.content),
      summary: {
        addedCount,
        removedCount,
        commonCount,
        uniqueLeftCount,
        uniqueRightCount,
      },
    };
  }
}

export const diffService = new DiffService();
