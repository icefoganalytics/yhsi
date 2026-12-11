import { type Attributes } from "@sequelize/core"
import { isUndefined } from "lodash"

import db from "@/db/db-client"
import { type AirCrash } from "@/models"
import BaseService from "@/services/base-service"
import UpdateLocationService from "@/services/air-crashes/update-location-service"
import SyncInfoSourcesService, {
  type AirCrashInfoSourceAttributes,
} from "@/services/air-crashes/sync-info-sources-service"

export type AirCrashUpdateAttributes = Partial<
  Omit<Attributes<AirCrash>, "yacsiNumber" | "locationText">
> & {
  latitude?: number | null
  longitude?: number | null
  infoSources?: AirCrashInfoSourceAttributes[]
}

export class UpdateService extends BaseService {
  constructor(
    private airCrash: AirCrash,
    private attributes: AirCrashUpdateAttributes
  ) {
    super()
  }

  async perform(): Promise<AirCrash> {
    const { latitude, longitude, infoSources, ...airCrashAttributes } = this.attributes
    const { yacsiNumber } = this.airCrash

    return db.transaction(async () => {
      await this.airCrash.update(airCrashAttributes)

      if (!isUndefined(latitude) || !isUndefined(longitude)) {
        await UpdateLocationService.perform(yacsiNumber, latitude ?? null, longitude ?? null)
      }

      if (!isUndefined(infoSources)) {
        await SyncInfoSourcesService.perform(yacsiNumber, infoSources)
      }

      return this.airCrash.reload({ include: ["infoSources"] })
    })
  }
}

export default UpdateService
