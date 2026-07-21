import { db } from "@/db/client";
import { dbLogger } from "@/db/helpers/logger";

export async function runSeed() {
  dbLogger.info("Seed execution skipped", {
    reason: "Backend foundation milestone does not include demo data",
  });
  return { seeded: false };
}

if (process.argv[1]?.endsWith("db/seed/index.js")) {
  runSeed()
    .then(() => {
      dbLogger.info("Seed script completed");
      process.exit(0);
    })
    .catch((error) => {
      dbLogger.error("Seed script failed", { error: error.message });
      process.exit(1);
    });
}
