import { Response } from "express"

import db from "@/db/db-client"
import { logger } from "@/utils/logger"

export async function doHealthCheck(res: Response) {
  try {
    await db.authenticate()
  } catch (error) {
    logger.error(`Health check failed: ${error}`, { error })
    return res.status(500).send("Health check failed: database is not connected.")
  }

  res.send("Health check passed: database is connected and functioning.")
}
