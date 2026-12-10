import type { Knex } from "knex"

import dbLegacy from "@/db/db-client-legacy"

export class AircrashService {
  async getAll() {
    const sortBy = "YACSINumber"
    const sort = "asc"

    return await dbLegacy.select("*").from("dbo.vAircrash").orderBy(`${sortBy}`, `${sort}`)
  }

  async getById(aircrashId: string) {
    const aircrash = await dbLegacy
      .select("*")
      .from("dbo.vAircrash")
      .where("dbo.vAircrash.yacsinumber", aircrashId)
      .first()

    if (!aircrash) {
      return null
    }

    aircrash.infoSources = await dbLegacy
      .select("*")
      .from("AirCrash.InfoSource")
      .where("AirCrash.InfoSource.YACSINumber", aircrashId)

    return aircrash
  }

  async doSearch(page: number, perPage: number, filters: any) {
    const {
      textToMatch = "",
      sortBy = "yacsinumber",
      sort = "asc",
      //yacsinumber = '',
      crashdate = "",
      aircrafttype = "",
      aircraftregistration = "",
      nation = "",
      militarycivilian = "",
      crashlocation = "",
      pilot = "",
      soulsonboard = "",
      injuries = "",
      fatalities = "",
    } = filters

    // _TODO_ move into base-controller.ts
    const MAX_PER_PAGE = 1000
    let limit = 0
    if (perPage === -1 || perPage === 0) {
      limit = MAX_PER_PAGE
    } else {
      limit = Math.max(1, Math.min(perPage, MAX_PER_PAGE))
    }
    const offset = Math.max(0, (page - 1) * limit)

    const applyFilters = function (builder: any) {
      if (textToMatch !== "") {
        builder.where((query: Knex.QueryBuilder) => {
          query
            .where("yacsinumber", "like", `%${textToMatch}%`)
            .orWhere("aircrafttype", "like", `%${textToMatch}%`)
            .orWhere("aircraftregistration", "like", `%${textToMatch}%`)
        })
      }
      if (crashdate !== "") builder.where("crashdate", "like", `%${crashdate}%`)
      if (aircrafttype !== "") builder.where("aircrafttype", "like", `%${aircrafttype}%`)
      if (aircraftregistration !== "")
        builder.where("aircraftregistration", "like", `%${aircraftregistration}%`)
      if (nation !== "") builder.where("nation", "like", `%${nation}%`)
      if (militarycivilian !== "")
        builder.where("militarycivilian", "like", `%${militarycivilian}%`)
      if (crashlocation !== "") builder.where("crashlocation", "like", `%${crashlocation}%`)
      if (pilot !== "") {
        builder.where(function (this: any) {
          this.where("pilotfirstname", "like", `%${pilot}%`).orWhere(
            "pilotlastname",
            "like",
            `%${pilot}%`
          )
        })
      }
      if (injuries !== "") builder.where("injuries", "=", `${injuries}`)
      if (fatalities !== "") builder.where("fatalities", "=", `${fatalities}`)
      if (soulsonboard !== "") builder.where("soulsonboard", "=", `${soulsonboard}`)
    }

    const [countResult, aircrashes] = await Promise.all([
      dbLegacy.count("* as count").from("dbo.vAircrash").modify(applyFilters).first(),
      dbLegacy
        .select("*")
        .from("dbo.vAircrash")
        .modify(applyFilters)
        .orderBy(`${sortBy}`, `${sort}`)
        .limit(limit)
        .offset(offset),
    ])

    return { count: countResult?.count ?? aircrashes.length, body: aircrashes }
  }
}
