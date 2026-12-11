import { Op } from "@sequelize/core"
import { isNil } from "lodash"

import { AirCrashInfoSource } from "@/models"
import BaseService from "@/services/base-service"

export type AirCrashInfoSourceAttributes = {
  id?: number
  source: string
  type: string | null
}

// Makes the air crash's info sources match the given list: rows with an id are updated, rows
// without one are created, and saved rows missing from the list are deleted.
export class SyncInfoSourcesService extends BaseService {
  constructor(
    private yacsiNumber: string,
    private infoSources: AirCrashInfoSourceAttributes[]
  ) {
    super()
  }

  async perform(): Promise<void> {
    const keptIds = this.infoSources.flatMap(({ id }) => (isNil(id) ? [] : [id]))
    await AirCrashInfoSource.destroy({
      where: {
        yacsiNumber: this.yacsiNumber,
        ...(keptIds.length > 0 && { id: { [Op.notIn]: keptIds } }),
      },
    })

    for (const { id, source, type } of this.infoSources) {
      if (isNil(id)) {
        await AirCrashInfoSource.create({ yacsiNumber: this.yacsiNumber, source, type })
      } else {
        await AirCrashInfoSource.update(
          { source, type },
          { where: { id, yacsiNumber: this.yacsiNumber } }
        )
      }
    }
  }
}

export default SyncInfoSourcesService
