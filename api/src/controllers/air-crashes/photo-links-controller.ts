import { isNil } from "lodash"

import logger from "@/utils/logger"
import dbLegacy from "@/db/db-client-legacy"
import { AirCrash } from "@/models"
import unlinkedPhotoRowIds from "@/utils/unlinked-photo-row-ids"
import BaseController from "@/controllers/base-controller"

// Routed as POST /api/aircrash/:yacsiNumber/photos/link. AirCrash.Photo has no Sequelize model
// yet, so the links are written through the Knex client.
export class PhotoLinksController extends BaseController<AirCrash> {
  async create() {
    try {
      const { yacsiNumber } = this.params
      const airCrash = await AirCrash.findByPk(yacsiNumber)
      if (isNil(airCrash)) {
        return this.response.status(404).json({ message: "Airplane crash not found" })
      }

      const currentPhotos = await dbLegacy
        .select("Photo_RowID")
        .from("AirCrash.Photo")
        .where("YACSINumber", yacsiNumber)
      const rowIds = unlinkedPhotoRowIds(
        this.request.body.linkPhotos,
        currentPhotos.map((photo) => photo.Photo_RowID)
      )

      for (const rowId of rowIds) {
        await dbLegacy("AirCrash.Photo").insert({ YACSINumber: yacsiNumber, Photo_RowID: rowId })
      }

      return this.response.json({ message: "Successfully linked the photos" })
    } catch (error) {
      logger.error(`Error linking photos to airplane crash: ${error}`, { error })
      return this.response.status(500).json({
        message: `Error linking photos to airplane crash: ${error}`,
      })
    }
  }
}

export default PhotoLinksController
