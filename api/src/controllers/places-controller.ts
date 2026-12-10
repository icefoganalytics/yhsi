import logger from "@/utils/logger"
import dbLegacy from "@/db/db-client-legacy"
import { PlacePolicy, PlacePolicyScope } from "@/policies"
import { PlaceService, SortDirection, type SortStatement } from "@/services"
import { NotFoundError } from "@/utils/validation"
import BaseController from "@/controllers/base-controller"

// Place has no Sequelize model yet, so this controller reads through the Knex PlaceService
// and the legacy PlacePolicy and PlacePolicyScope.
export class PlacesController extends BaseController {
  /**
   * Query: filters (PlaceService.doSearch operations, e.g. { search, includingCommunityIds }),
   * order ([[field, "ASC" | "DESC"]]), page, perPage.
   */
  async index() {
    try {
      const filters = (this.query.filters ?? {}) as Record<string, unknown>
      const { page, limit, offset } = this.pagination
      const permittedPlaces = new PlacePolicyScope(dbLegacy("Place"), this.currentUser).resolve()

      const { data: places, meta } = await new PlaceService().doSearch(
        permittedPlaces,
        filters,
        this.buildSort(),
        page,
        limit,
        offset,
        limit
      )
      return this.response.json({ places, totalCount: meta.itemCount })
    } catch (error) {
      logger.error(`Error fetching places: ${error}`, { error })
      return this.response.status(400).json({
        message: `Error fetching places: ${error}`,
      })
    }
  }

  async show() {
    try {
      const placeId = parseInt(this.params.id)
      if (Number.isNaN(placeId)) {
        return this.response.status(404).json({ message: "Place not found" })
      }

      const { place, relationships } = await new PlaceService().getById(placeId)
      const policy = new PlacePolicy(this.currentUser, place)
      if (!policy.show()) {
        return this.response.status(403).json({
          message: "You are not authorized to view this place",
        })
      }

      return this.response.json({ place, relationships, policy })
    } catch (error) {
      if (error instanceof NotFoundError) {
        return this.response.status(404).json({ message: "Place not found" })
      }

      logger.error(`Error fetching place: ${error}`, { error })
      return this.response.status(400).json({
        message: `Error fetching place: ${error}`,
      })
    }
  }

  private buildSort(): SortStatement[] {
    return (this.buildOrder() ?? []).map(([field, direction]) => ({
      field,
      direction:
        direction?.toUpperCase() === "DESC" ? SortDirection.DESCENDING : SortDirection.ASCENDING,
    }))
  }
}

export default PlacesController
