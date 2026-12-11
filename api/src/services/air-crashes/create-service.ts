import { type CreationAttributes } from "@sequelize/core"
import { isUndefined } from "lodash"

import db from "@/db/db-client"
import { AirCrash } from "@/models"
import BaseService from "@/services/base-service"
import UpdateLocationService from "@/services/air-crashes/update-location-service"
import SyncInfoSourcesService, {
  type AirCrashInfoSourceAttributes,
} from "@/services/air-crashes/sync-info-sources-service"

// Partial because the controller passes the policy's permitted request attributes; the model's
// not-null validation rejects a missing YACSI number.
export type AirCrashCreationAttributes = Partial<
  Omit<CreationAttributes<AirCrash>, "locationText">
> & {
  latitude?: number | null
  longitude?: number | null
  infoSources?: AirCrashInfoSourceAttributes[]
}

export class CreateService extends BaseService {
  constructor(private attributes: AirCrashCreationAttributes) {
    super()
  }

  async perform(): Promise<AirCrash> {
    const { latitude, longitude, infoSources, ...airCrashAttributes } = this.attributes

    return db.transaction(async () => {
      const airCrash = AirCrash.build()
      airCrash.set(airCrashAttributes)
      await airCrash.save()

      if (!isUndefined(latitude) || !isUndefined(longitude)) {
        await UpdateLocationService.perform(
          airCrash.yacsiNumber,
          latitude ?? null,
          longitude ?? null
        )
      }

      if (!isUndefined(infoSources)) {
        await SyncInfoSourcesService.perform(airCrash.yacsiNumber, infoSources)
      }

      return airCrash.reload({ include: ["infoSources"] })
    })
  }
}

export default CreateService
