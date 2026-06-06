import type { ComparisonExportData } from "../types";

export function generateMarkdown(data: ComparisonExportData): string {
  const lines: string[] = [
    "# AI Arena — Comparison Export",
    "",
    `**Exported:** ${new Date().toISOString()}`,
    `**Status:** ${data.status}`,
    "",
    "## Prompt",
    "",
    data.prompt,
    "",
    "---",
    "",
  ];

  for (const r of data.responses) {
    lines.push(`## ${r.provider} / ${r.model}`);
    lines.push("");
    if (r.metrics) {
      lines.push(
        `- Response time: ${r.metrics.responseTimeMs}ms`,
        `- Tokens: ${r.metrics.tokenUsage}`,
        `- Cost: $${r.metrics.cost.toFixed(4)}`,
        ""
      );
    }
    lines.push(r.content || r.error || "_No response_");
    lines.push("");
    lines.push("---");
    lines.push("");
  }

  if (data.judgement) {
    lines.push("## AI Judge Winner");
    lines.push("");
    lines.push(`**${data.judgement.winnerProvider} / ${data.judgement.winnerModel}**`);
    lines.push(`Score: ${data.judgement.score}/10`);
    lines.push("");
    lines.push(data.judgement.reasoning);
    lines.push("");
  }

  if (data.manualWinner) {
    lines.push("## Manual Selection");
    lines.push("");
    lines.push(
      `**${data.manualWinner.provider} / ${data.manualWinner.model}**`
    );
    lines.push("");
  }

  return lines.join("\n");
}
