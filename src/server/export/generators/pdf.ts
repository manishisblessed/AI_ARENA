import { jsPDF } from "jspdf";
import type { ComparisonExportData } from "../types";

export function generatePdf(data: ComparisonExportData): Buffer {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;
  const maxWidth = pageWidth - margin * 2;
  let y = 40;

  const addText = (text: string, fontSize = 10, bold = false) => {
    doc.setFontSize(fontSize);
    doc.setFont("helvetica", bold ? "bold" : "normal");
    const lines = doc.splitTextToSize(text, maxWidth);
    for (const line of lines) {
      if (y > doc.internal.pageSize.getHeight() - 40) {
        doc.addPage();
        y = 40;
      }
      doc.text(line, margin, y);
      y += fontSize * 1.4;
    }
  };

  addText("AI Arena — Comparison Export", 16, true);
  y += 8;
  addText(`Exported: ${new Date().toISOString()}`, 9);
  y += 12;
  addText("Prompt", 12, true);
  addText(data.prompt, 10);
  y += 12;

  for (const r of data.responses) {
    addText(`${r.provider} / ${r.model}`, 12, true);
    if (r.metrics) {
      addText(
        `${r.metrics.responseTimeMs}ms · ${r.metrics.tokenUsage} tokens · $${r.metrics.cost.toFixed(4)}`,
        9
      );
    }
    addText(r.content || r.error || "No response", 10);
    y += 8;
  }

  if (data.judgement) {
    addText("AI Judge Winner", 12, true);
    addText(
      `${data.judgement.winnerProvider} / ${data.judgement.winnerModel} — ${data.judgement.score}/10`,
      10,
      true
    );
    addText(data.judgement.reasoning, 10);
  }

  return Buffer.from(doc.output("arraybuffer"));
}
