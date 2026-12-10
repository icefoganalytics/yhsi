import { API_PORT } from "@/config"
import logger from "@/utils/logger"
import app from "@/app"

app.listen(API_PORT, () => {
  logger.info(`API listening on port ${API_PORT}`)
})
