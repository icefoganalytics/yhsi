import path from "path"
import { renderFile } from "pug"

import logger from "@/utils/logger"
import { TEMPLATE_ROOT_PATH } from "@/config"
import { IndexSerializer } from "@/serializers/air-crashes"
import { generatePDF } from "@/utils/pdf-generator"
import AirCrashesController from "@/controllers/air-crashes-controller"

// Routed as GET /api/aircrash/pdf; takes the same query as GET /api/aircrash.
export class GridPdfController extends AirCrashesController {
  async index() {
    try {
      const { airCrashes } = await this.findAirCrashes()
      const html = renderFile(path.join(TEMPLATE_ROOT_PATH, "aircrashes/aircrashGrid.pug"), {
        data: IndexSerializer.perform(airCrashes),
      })

      const pdf = await generatePDF(html)
      this.response.setHeader("Content-disposition", 'attachment; filename="aircrashes.pdf"')
      this.response.setHeader("Content-type", "application/pdf")
      return this.response.send(pdf)
    } catch (error) {
      logger.error(`Error generating airplane crashes PDF: ${error}`, { error })
      return this.response.status(500).json({
        message: `Error generating airplane crashes PDF: ${error}`,
      })
    }
  }
}

export default GridPdfController
