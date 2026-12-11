import { sql } from "@sequelize/core"
import { isNil } from "lodash"

import db from "@/db/db-client"
import BaseService from "@/services/base-service"

// Sequelize has no SQL Server geography type, so the AirCrash model doesn't map the Location
// column; this writes it directly. The model reads it back through the LocationText column.
export class UpdateLocationService extends BaseService {
  constructor(
    private yacsiNumber: string,
    private latitude: number | null,
    private longitude: number | null
  ) {
    super()
  }

  async perform(): Promise<void> {
    const location =
      isNil(this.latitude) || isNil(this.longitude)
        ? null
        : sql`
            geography::Point (
              ${this.latitude},
              ${this.longitude},
              4326
            )
          `

    await db.query(sql`
      UPDATE [AirCrash].[AirCrash]
      SET
        [Location] = ${location}
      WHERE
        [YACSINumber] = ${this.yacsiNumber}
    `)
  }
}

export default UpdateLocationService
