import dbLegacy from "@/db/db-client-legacy"
import { SiteAccesType } from "@/models/site-access-type-legacy"
import type UserSiteAccess from "@/models/user-site-access"
import BaseService from "@/services/base-service"

/**
 * Resolves each site access's display text, keyed by site access id: the map sheet number,
 * the community name, or the first nation description.
 * Community and FirstNation are still Knex-only tables, so their names load through dbLegacy.
 */
export class SiteAccessTextNamesService extends BaseService {
  constructor(private siteAccesses: UserSiteAccess[]) {
    super()
  }

  async perform(): Promise<Map<number, string | undefined>> {
    const [communityNames, firstNationDescriptions] = await Promise.all([
      this.loadNames("Community", "Name", this.accessTextIdsFor(SiteAccesType.COMMUNITY)),
      this.loadNames(
        "FirstNation",
        "Description",
        this.accessTextIdsFor(SiteAccesType.FIRST_NATION)
      ),
    ])

    return new Map(
      this.siteAccesses.map((siteAccess) => {
        switch (siteAccess.accessTypeId) {
          case SiteAccesType.MAP_SHEET:
            return [siteAccess.id, siteAccess.accessText]
          case SiteAccesType.COMMUNITY:
            return [siteAccess.id, communityNames.get(parseInt(siteAccess.accessText))]
          case SiteAccesType.FIRST_NATION:
            return [siteAccess.id, firstNationDescriptions.get(parseInt(siteAccess.accessText))]
          case SiteAccesType.ALL_SITES:
            return [siteAccess.id, ""]
          default:
            return [siteAccess.id, undefined]
        }
      })
    )
  }

  private accessTextIdsFor(accessTypeId: number): number[] {
    return this.siteAccesses
      .filter((siteAccess) => siteAccess.accessTypeId === accessTypeId)
      .map((siteAccess) => parseInt(siteAccess.accessText))
  }

  private async loadNames(
    tableName: string,
    nameColumn: string,
    ids: number[]
  ): Promise<Map<number, string>> {
    if (ids.length === 0) return new Map()

    const rows: { id: number; name: string }[] = await dbLegacy(tableName)
      .whereIn("Id", ids)
      .select("Id as id", `${nameColumn} as name`)

    return new Map(rows.map(({ id, name }) => [id, name]))
  }
}

export default SiteAccessTextNamesService
