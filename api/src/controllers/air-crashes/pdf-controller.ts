import path from "path"
import { renderFile } from "pug"
import { isNil } from "lodash"

import logger from "@/utils/logger"
import { TEMPLATE_ROOT_PATH } from "@/config"
import { AirCrash } from "@/models"
import { AirCrashesPolicy } from "@/policies"
import { ShowSerializer } from "@/serializers/air-crashes"
import { generatePDF } from "@/utils/pdf-generator"
import BaseController from "@/controllers/base-controller"

// Routed as GET /api/aircrash/:yacsiNumber/pdf.
export class PdfController extends BaseController<AirCrash> {
  async show() {
    try {
      const { yacsiNumber } = this.params
      const airCrash = await AirCrash.findByPk(yacsiNumber, {
        include: ["infoSources"],
        order: [["infoSources", "id", "ASC"]],
      })
      if (isNil(airCrash)) {
        return this.response.status(404).json({ message: "Airplane crash not found" })
      }

      const policy = new AirCrashesPolicy(this.currentUser, airCrash)
      if (!policy.show()) {
        return this.response.status(403).json({
          message: "You are not authorized to view this airplane crash",
        })
      }

      const html = renderFile(path.join(TEMPLATE_ROOT_PATH, "aircrashes/aircrashView.pug"), {
        data: ShowSerializer.perform(airCrash),
      })

      const pdf = await generatePDF(html, "letter", false)
      this.response.setHeader(
        "Content-disposition",
        `attachment; filename="aircrash-${yacsiNumber}.pdf"`
      )
      this.response.setHeader("Content-type", "application/pdf")
      return this.response.send(pdf)
    } catch (error) {
      logger.error(`Error generating airplane crash PDF: ${error}`, { error })
      return this.response.status(500).json({
        message: `Error generating airplane crash PDF: ${error}`,
      })
    }
  }
}

export default PdfController
