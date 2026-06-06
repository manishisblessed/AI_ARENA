import { db } from "@/lib/db";

const DEFAULT_FLAGS = [
  {
    key: "maintenance_mode",
    enabled: false,
    description: "Show maintenance banner and block new comparisons",
  },
  {
    key: "new_signups",
    enabled: true,
    description: "Allow new user registrations",
  },
  {
    key: "ai_judge_global",
    enabled: true,
    description: "Enable AI judge feature globally",
  },
] as const;

export class FeatureFlagRepository {
  async ensureDefaults() {
    for (const flag of DEFAULT_FLAGS) {
      await db.featureFlag.upsert({
        where: { key: flag.key },
        create: flag,
        update: {},
      });
    }
  }

  async list() {
    await this.ensureDefaults();
    return db.featureFlag.findMany({ orderBy: { key: "asc" } });
  }

  async findByKey(key: string) {
    return db.featureFlag.findUnique({ where: { key } });
  }

  async upsert(data: {
    key: string;
    enabled: boolean;
    description?: string;
  }) {
    return db.featureFlag.upsert({
      where: { key: data.key },
      create: data,
      update: {
        enabled: data.enabled,
        description: data.description,
      },
    });
  }

  async update(
    key: string,
    data: { enabled?: boolean; description?: string }
  ) {
    return db.featureFlag.update({ where: { key }, data });
  }

  async isEnabled(key: string): Promise<boolean> {
    const flag = await this.findByKey(key);
    return flag?.enabled ?? false;
  }
}

export const featureFlagRepository = new FeatureFlagRepository();
