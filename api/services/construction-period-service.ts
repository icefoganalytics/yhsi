import dbLegacy from "@/db/db-client-legacy"

import { ConstructionPeriod } from "../models/construction-period-legacy"

export class ConstructionPeriodService {
  async getFor(placeId: number) {
    return dbLegacy("ConstructionPeriod")
      .where({ placeId })
      .select<ConstructionPeriod[]>(["id", "placeId", "type"])
  }

  async upsertFor(placeId: number, constructionPeriods: ConstructionPeriod[]) {
    return new Promise((resolve) => {
      resolve(
        constructionPeriods.map((constructionPeriod) => ({
          placeId,
          type: constructionPeriod.type,
        }))
      )
    }).then((cleanConstructionPeriods) => {
      return dbLegacy.transaction(async (trx) => {
        await trx("ConstructionPeriod").where({ placeId }).delete()

        if (Array.isArray(cleanConstructionPeriods) && cleanConstructionPeriods.length === 0) {
          return []
        }

        return trx.insert(cleanConstructionPeriods).into("ConstructionPeriod")
      })
    })
  }
}
