import { db } from "@/lib/db";

function todayUtc(): Date {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export class UsageRepository {
  async getTodayPromptCount(userId: string): Promise<number> {
    const date = todayUtc();
    const record = await db.usageDaily.findUnique({
      where: { userId_date: { userId, date } },
    });
    return record?.promptCount ?? 0;
  }

  async incrementPromptCount(userId: string): Promise<number> {
    const date = todayUtc();
    const record = await db.usageDaily.upsert({
      where: { userId_date: { userId, date } },
      create: { userId, date, promptCount: 1 },
      update: { promptCount: { increment: 1 } },
    });
    return record.promptCount;
  }

  async getDailyUsageSeries(userId: string, days = 30) {
    const start = new Date();
    start.setUTCDate(start.getUTCDate() - days);
    start.setUTCHours(0, 0, 0, 0);

    return db.usageDaily.findMany({
      where: {
        userId,
        date: { gte: start },
      },
      orderBy: { date: "asc" },
    });
  }
}

export const usageRepository = new UsageRepository();
