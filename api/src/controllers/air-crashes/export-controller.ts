import logger from "@/utils/logger"
import { ShowSerializer } from "@/serializers/air-crashes"
import { AIR_CRASH_SHOW_ATTRIBUTES } from "@/serializers/air-crashes/show-serializer"
import AirCrashesController from "@/controllers/air-crashes-controller"

const { Parser } = require("json2csv")

// Routed as GET /api/aircrash/export; takes the same query as GET /api/aircrash.
export class ExportController extends AirCrashesController {
  async index() {
    try {
      const { airCrashes } = await this.findAirCrashes()
      // Fixed columns so an export with no matching crashes still has a header row.
      const csv = new Parser({ fields: AIR_CRASH_SHOW_ATTRIBUTES }).parse(
        ShowSerializer.perform(airCrashes)
      )

      this.response.setHeader("Content-Type", "text/csv")
      return this.response.attachment("aircrashes.csv").send(csv)
    } catch (error) {
      logger.error(`Error exporting airplane crashes: ${error}`, { error })
      return this.response.status(500).json({
        message: `Error exporting airplane crashes: ${error}`,
      })
    }
  }
}

export default ExportController
