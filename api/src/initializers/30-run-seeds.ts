import dbMigrationClient from "@/db/db-migration-client"
import { logger } from "@/utils/logger"

// Runs the seeds for the current NODE_ENV (see seeds.directory in db/db-migration-client.ts).
export async function runSeeds(): Promise<void> {
  try {
    await dbMigrationClient.seed.run()
    logger.system("All seeds ran successfully!")
  } catch (error) {
    logger.system(`Error running seeds: ${error}`, { error })
    throw error
  }
}

export default runSeeds
