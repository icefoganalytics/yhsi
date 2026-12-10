import knex, { Knex } from "knex"

import UserSiteAccessModel from "@/models/user-site-access"
import { User, SiteAccesType, UserSiteAccess } from "../models"

type SiteAccessAttributesLegacy = {
  access_type_id: number
  access_text: string | number
}

export class UserService {
  private knex: Knex

  constructor(config: Knex.Config<any>) {
    this.knex = knex(config)
  }

  isConnected(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.knex
        .raw("SELECT 'Connected' as [working]")
        .then((data: Array<any>) => {
          if (data && data.length == 1) {
            resolve(data[0].working === "Connected")
          }

          resolve(false)
        })
        .catch((err: any) => {
          console.error(err)
          resolve(false)
        })
    })
  }

  async getByEmail(email: string): Promise<User | undefined> {
    let user = await this.knex("Security.User").where({ email }).first()

    if (user) return this.loadDetails(user)

    return undefined
  }

  async getById(id: number): Promise<User | undefined> {
    let user = await this.knex("Security.User").where({ id }).first()

    if (user) return this.loadDetails(user)

    return undefined
  }

  async getAll(): Promise<User[]> {
    let list = await this.knex("Security.User")

    for (let user of list) {
      await this.loadDetails(user)
    }

    return list
  }

  async getPendingCount(): Promise<number> {
    const result = await this.knex("Security.User")
      .where({ status: "Pending" })
      .count("id as count")
      .first()
    return result ? Number(result.count) : 0
  }

  async loadDetails(user: User): Promise<User> {
    user.role_list = user.roles?.split(",").map((role) => role.trim()) || []
    user.site_access = await UserSiteAccessModel.findAll({
      where: { userId: user.id },
      order: [
        ["accessTypeId", "ASC"],
        ["accessText", "ASC"],
      ],
    })
      .then((siteAccesses) => {
        return siteAccesses.map(
          (siteAccess) => new UserSiteAccess(siteAccess.get({ plain: true }))
        )
      })
      .catch((error) => {
        console.error(error)
        return []
      })

    let allCommunities = await this.knex("Community")
    let allFirstNations = await this.knex("FirstNation")

    for (let access of user.site_access) {
      switch (access.access_type_id) {
        case SiteAccesType.MAP_SHEET:
          access.access_type_name = "Map sheet number"
          access.access_text_name = access.access_text.toString()
          break
        case SiteAccesType.COMMUNITY:
          access.access_type_name = "Community"
          access.access_text = parseInt(access.access_text.toString())
          let cm = allCommunities.filter((c: any) => c.Id == access.access_text)
          if (cm.length > 0) access.access_text_name = cm[0].Name
          break
        case SiteAccesType.FIRST_NATION:
          access.access_type_name = "First Nation"
          access.access_text = parseInt(access.access_text.toString())
          let fn = allFirstNations.filter((c: any) => c.Id == access.access_text)
          if (fn.length > 0) access.access_text_name = fn[0].Description
          break
        case SiteAccesType.ALL_SITES:
          access.access_type_name = "All Sites"
          access.access_text = ""
          break
      }
    }

    return new User(user)
  }

  async update(id: any, value: any) {
    if (value.role_list) value.roles = value.role_list.join(", ")
    else value.roles = ""

    delete value.role_list
    await this.knex("Security.User").where({ id }).update(value)
  }

  async create(email: string, first_name: string, last_name: string): Promise<User[]> {
    email = email.toLocaleLowerCase()
    return this.knex("Security.User")
      .insert({
        email,
        first_name,
        last_name,
        create_date: new Date(),
        last_login_date: new Date(),
        status: "Pending",
      })
      .returning("*")
  }

  async updateLoginDate(user: User): Promise<any> {
    return this.knex("Security.User").where({ id: user.id }).update({ last_login_date: new Date() })
  }

  createAccess({
    user_id,
    access_type_id,
    access_text,
  }: SiteAccessAttributesLegacy & { user_id: number }): Promise<UserSiteAccessModel> {
    return UserSiteAccessModel.create({
      userId: user_id,
      accessTypeId: access_type_id,
      accessText: access_text.toString(),
    })
  }

  async updateAccess(
    id: number | string,
    { access_type_id, access_text }: SiteAccessAttributesLegacy
  ): Promise<void> {
    await UserSiteAccessModel.update(
      { accessTypeId: access_type_id, accessText: access_text.toString() },
      { where: { id } }
    )
  }

  async deleteAccess(id: number | string): Promise<void> {
    await UserSiteAccessModel.destroy({ where: { id } })
  }
}
