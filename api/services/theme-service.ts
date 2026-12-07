import dbLegacy from "@/db/db-client-legacy"

import { Theme } from "../models"

export class ThemeService {
  async getFor(placeId: number) {
    return dbLegacy("Theme").where({ placeId }).select<Theme[]>(["id", "placeId", "placeThemeId"])
  }

  async upsertFor(placeId: number, themes: Theme[]) {
    return new Promise((resolve) => {
      resolve(
        themes.map((theme) => ({
          placeId,
          placeThemeId: theme.placeThemeId,
        }))
      )
    }).then((cleanThemes) => {
      return dbLegacy.transaction(async (trx) => {
        await trx("Theme").where({ placeId }).delete()

        if (Array.isArray(cleanThemes) && cleanThemes.length === 0) {
          return []
        }

        return trx.insert(cleanThemes).into("Theme")
      })
    })
  }
}
