import { ForbiddenError } from "@/lib/rbac";
import { featureFlagRepository } from "@/server/repositories/feature-flag.repository";

export async function assertSignupsEnabled() {
  await featureFlagRepository.ensureDefaults();
  const enabled = await featureFlagRepository.isEnabled("new_signups");
  if (!enabled) {
    throw new ForbiddenError("New registrations are temporarily disabled");
  }
}

export async function assertComparisonsEnabled() {
  await featureFlagRepository.ensureDefaults();
  const maintenance = await featureFlagRepository.isEnabled("maintenance_mode");
  if (maintenance) {
    throw new ForbiddenError(
      "Comparisons are temporarily disabled for maintenance"
    );
  }
}
