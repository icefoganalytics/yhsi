import { UniqueConstraintError } from "@sequelize/core"
import { isNil } from "lodash"

import logger from "@/utils/logger"
import { AirCrash } from "@/models"
import { AirCrashesPolicy } from "@/policies"
import { IndexSerializer, ShowSerializer } from "@/serializers/air-crashes"
import { CreateService, UpdateService } from "@/services/air-crashes"
import BaseController from "@/controllers/base-controller"

// Routed as /api/aircrash and /api/aircrash/:yacsiNumber.
export class AirCrashesController extends BaseController<AirCrash> {
  /**
   * Query: filters (AirCrash scopes, e.g. { search, aircraftType, pilot }), where (exact attribute
   * matches, e.g. { yacsiNumber }), order ([[attribute, "ASC" | "DESC"]]), page, perPage.
   */
  async index() {
    try {
      const { airCrashes, totalCount } = await this.findAirCrashes()
      const serializedAirCrashes = IndexSerializer.perform(airCrashes)
      return this.response.json({ airCrashes: serializedAirCrashes, totalCount })
    } catch (error) {
      logger.error(`Error fetching airplane crashes: ${error}`, { error })
      return this.response.status(400).json({
        message: `Error fetching airplane crashes: ${error}`,
      })
    }
  }

  async show() {
    try {
      const airCrash = await this.loadAirCrash()
      if (isNil(airCrash)) {
        return this.response.status(404).json({ message: "Airplane crash not found" })
      }

      const policy = this.buildPolicy(airCrash)
      if (!policy.show()) {
        return this.response.status(403).json({
          message: "You are not authorized to view this airplane crash",
        })
      }

      const serializedAirCrash = ShowSerializer.perform(airCrash)
      return this.response.json({ airCrash: serializedAirCrash, policy })
    } catch (error) {
      logger.error(`Error fetching airplane crash: ${error}`, { error })
      return this.response.status(400).json({
        message: `Error fetching airplane crash: ${error}`,
      })
    }
  }

  async create() {
    try {
      const policy = this.buildPolicy(AirCrash.build())
      if (!policy.create()) {
        return this.response.status(403).json({
          message: "You are not authorized to create airplane crashes",
        })
      }

      const permittedAttributes = policy.permitAttributesForCreate(this.request.body)
      const airCrash = await CreateService.perform(permittedAttributes)
      const serializedAirCrash = ShowSerializer.perform(airCrash)
      return this.response.status(201).json({ airCrash: serializedAirCrash })
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        return this.response.status(409).json({ message: "The YACSI number already exists" })
      }

      logger.error(`Error creating airplane crash: ${error}`, { error })
      return this.response.status(422).json({
        message: `Error creating airplane crash: ${error}`,
      })
    }
  }

  async update() {
    try {
      const airCrash = await this.loadAirCrash()
      if (isNil(airCrash)) {
        return this.response.status(404).json({ message: "Airplane crash not found" })
      }

      const policy = this.buildPolicy(airCrash)
      if (!policy.update()) {
        return this.response.status(403).json({
          message: "You are not authorized to update this airplane crash",
        })
      }

      const permittedAttributes = policy.permitAttributes(this.request.body)
      const updatedAirCrash = await UpdateService.perform(airCrash, permittedAttributes)
      const serializedAirCrash = ShowSerializer.perform(updatedAirCrash)
      return this.response.json({ airCrash: serializedAirCrash })
    } catch (error) {
      logger.error(`Error updating airplane crash: ${error}`, { error })
      return this.response.status(422).json({
        message: `Error updating airplane crash: ${error}`,
      })
    }
  }

  // Shared with the grid PDF and CSV export, so they list the same air crashes as the index.
  protected async findAirCrashes() {
    const where = this.buildWhere()
    const scopes = this.buildFilterScopes()
    const order = this.buildOrder([["yacsiNumber", "ASC"]])
    const scopedAirCrashes = AirCrashesPolicy.applyScope(scopes, this.currentUser)

    const totalCount = await scopedAirCrashes.count({ where })
    const airCrashes = await scopedAirCrashes.findAll({
      where,
      order,
      limit: this.pagination.limit,
      offset: this.pagination.offset,
    })
    return { airCrashes, totalCount }
  }

  private loadAirCrash() {
    return AirCrash.findByPk(this.params.yacsiNumber, {
      include: ["infoSources"],
      order: [["infoSources", "id", "ASC"]],
    })
  }

  private buildPolicy(airCrash: AirCrash) {
    return new AirCrashesPolicy(this.currentUser, airCrash)
  }
}

export default AirCrashesController
