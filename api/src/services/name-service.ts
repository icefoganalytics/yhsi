import dbLegacy from "@/db/db-client-legacy"

import { Name } from "../models/name-legacy"

export class NameService {
  async getFor(placeId: number) {
    return dbLegacy("name").where({ placeId }).select<Name[]>(["id", "placeId", "description"])
  }

  async upsertFor(placeId: number, names: Name[]) {
    return new Promise((resolve) => {
      resolve(
        names.map((name) => ({
          placeId,
          description: name.description.trim(),
        }))
      )
    }).then((cleanNames) => {
      return dbLegacy.transaction(async (trx) => {
        await trx("Name").where({ placeId }).delete()

        if (Array.isArray(cleanNames) && cleanNames.length === 0) {
          return []
        }

        return trx.insert(cleanNames).into("Name")
      })
    })
  }
}
