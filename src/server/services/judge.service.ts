import OpenAI from "openai";
import { NotFoundError } from "@/lib/rbac";
import {
  judgeResultSchema,
  type JudgeResult,
} from "@/lib/validations/phase3";
import { comparisonRepository } from "@/server/repositories/comparison.repository";
import { comparisonService } from "@/server/services/comparison.service";
import { subscriptionService } from "@/server/services/subscription.service";

const JUDGE_MODEL = "gpt-4o-mini";

export class JudgeService {
  private get openai(): OpenAI | null {
    const key = process.env.OPENAI_API_KEY;
    if (!key) return null;
    return new OpenAI({ apiKey: key });
  }

  async runJudge(comparisonId: string, userId: string) {
    await subscriptionService.assertCanUseJudge(userId);

    const comparison = await comparisonService.getForUser(
      comparisonId,
      userId
    );

    const completed = comparison.modelResponses.filter(
      (r) => r.status === "completed" && r.response
    );

    if (completed.length < 2) {
      throw new Error(
        "At least 2 completed responses are required for AI Judge"
      );
    }

    const existing = await comparisonRepository.getJudgement(comparisonId);
    if (existing) {
      return existing;
    }

    const client = this.openai;
    if (!client) {
      throw new Error("OpenAI API key required for AI Judge");
    }

    const prompt = comparison.prompt.content;
    const responsesText = completed
      .map(
        (r, i) =>
          `### Response ${i + 1} (${r.provider} / ${r.model})\n${r.response}`
      )
      .join("\n\n");

    const systemPrompt = `You are an expert AI response judge. Evaluate multiple AI responses to the same user prompt.

Score each response 0-10 on: accuracy, completeness, structure, helpfulness, and creativity.

Return ONLY valid JSON matching this schema:
{
  "winner": { "provider": "<provider_id>", "model": "<model_name>" },
  "score": <winner_score_0_to_10>,
  "reasoning": "<2-4 sentences explaining why the winner is best>",
  "rankings": [
    { "provider": "<provider_id>", "model": "<model_name>", "score": <number> }
  ]
}

Provider IDs must exactly match: ${completed.map((r) => r.provider).join(", ")}.
Model names must exactly match the model field from each response.`;

    const completion = await client.chat.completions.create({
      model: JUDGE_MODEL,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: `USER PROMPT:\n${prompt}\n\n${responsesText}`,
        },
      ],
      temperature: 0.2,
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) throw new Error("Judge returned empty response");

    let parsed: JudgeResult;
    try {
      parsed = judgeResultSchema.parse(JSON.parse(raw));
    } catch {
      throw new Error("Judge returned invalid JSON format");
    }

    const winnerExists = completed.some(
      (r) =>
        r.provider === parsed.winner.provider &&
        r.model === parsed.winner.model
    );
    if (!winnerExists) {
      const first = completed[0];
      parsed.winner = {
        provider: first.provider as JudgeResult["winner"]["provider"],
        model: first.model,
      };
    }

    return comparisonRepository.saveJudgement({
      comparisonId,
      winnerProvider: parsed.winner.provider,
      winnerModel: parsed.winner.model,
      score: parsed.score,
      reasoning: parsed.reasoning,
      rankings: parsed.rankings,
      judgeModel: JUDGE_MODEL,
    });
  }

  async getJudgement(comparisonId: string, userId: string) {
    await comparisonService.getForUser(comparisonId, userId);
    const judgement = await comparisonRepository.getJudgement(comparisonId);
    if (!judgement) throw new NotFoundError("No judgement found");
    return judgement;
  }
}

export const judgeService = new JudgeService();
