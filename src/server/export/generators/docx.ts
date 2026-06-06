import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import type { ComparisonExportData } from "../types";

export async function generateDocx(data: ComparisonExportData): Promise<Buffer> {
  const children: Paragraph[] = [
    new Paragraph({
      text: "AI Arena — Comparison Export",
      heading: HeadingLevel.HEADING_1,
    }),
    new Paragraph({
      children: [
        new TextRun({ text: `Exported: ${new Date().toISOString()}` }),
      ],
    }),
    new Paragraph({
      text: "Prompt",
      heading: HeadingLevel.HEADING_2,
    }),
    new Paragraph({ text: data.prompt }),
  ];

  for (const r of data.responses) {
    children.push(
      new Paragraph({
        text: `${r.provider} / ${r.model}`,
        heading: HeadingLevel.HEADING_2,
      })
    );
    if (r.metrics) {
      children.push(
        new Paragraph({
          text: `${r.metrics.responseTimeMs}ms · ${r.metrics.tokenUsage} tokens · $${r.metrics.cost.toFixed(4)}`,
        })
      );
    }
    const text = r.content || r.error || "No response";
    for (const line of text.split("\n")) {
      children.push(new Paragraph({ text: line }));
    }
  }

  if (data.judgement) {
    children.push(
      new Paragraph({ text: "AI Judge Winner", heading: HeadingLevel.HEADING_2 }),
      new Paragraph({
        text: `${data.judgement.winnerProvider} / ${data.judgement.winnerModel} — ${data.judgement.score}/10`,
      }),
      new Paragraph({ text: data.judgement.reasoning })
    );
  }

  const doc = new Document({ sections: [{ children }] });
  return Buffer.from(await Packer.toBuffer(doc));
}
