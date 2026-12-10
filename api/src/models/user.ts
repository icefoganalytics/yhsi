import {
  DataTypes,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
} from "@sequelize/core"
import {
  Attribute,
  AutoIncrement,
  ColumnName,
  Default,
  HasMany,
  NotNull,
  PrimaryKey,
  Table,
  ValidateAttribute,
} from "@sequelize/core/decorators-legacy"

import { isNil, isUndefined, toInteger } from "lodash"

import BaseModel from "@/models/base-model"
import { SiteAccesType } from "@/models/site-access-type-legacy"
import UserSiteAccess from "@/models/user-site-access"

// Declaration order is the order the user admin screen lists roles in (GET /api/user/roles).
export enum UserRoles {
  ADMINISTRATOR = "Administrator",
  SITE_ADMIN = "Site Admin",
  SITE_EDITOR = "Site Editor",
  SITE_VIEWER = "Site Viewer",
  SITE_VIEWER_LIMITED = "Site Viewer Limited",
  PHOTO_ADMIN = "Photo Admin",
  PHOTO_EDITOR = "Photo Editor",
  PHOTO_VIEWER = "Photo Viewer",
  AIRPLANE_CRASH_EDITOR = "Airplane Crash Editor",
  AIRPLANE_CRASH_VIEWER = "Airplane Crash Viewer",
  BOATS_EDITOR = "Boats Editor",
  BOATS_VIEWER = "Boats Viewer",
  PLACE_EDITOR = "Places Editor",
  BURIALS_EDITOR = "Burials Editor",
  BURIALS_VIEWER = "Burials Viewer",
  PEOPLE_EDITOR = "People Editor",
  YRHP_EDITOR = "YRHP Editor",
  ADVANCED_MAPS = "Advanced Mapping",
  INTERPRETIVE_SITES_EDITOR = "Interpretive Sites Editor",
  INTERPRETIVE_SITES_VIEWER = "Interpretive Sites Viewer",
}

// Sign-in creates Pending users; administrators set the rest. See isExpired for expiry.
export enum UserStatuses {
  ACTIVE = "Active",
  PENDING = "Pending",
  INACTIVE = "Inactive",
  EXPIRED = "Expired",
}

@Table({
  schema: "Security",
  tableName: "User",
})
export class User extends BaseModel<InferAttributes<User>, InferCreationAttributes<User>> {
  static readonly Roles = UserRoles
  static readonly Statuses = UserStatuses

  @Attribute(DataTypes.INTEGER)
  @ColumnName("id")
  @PrimaryKey
  @AutoIncrement
  declare id: CreationOptional<number>

  @Attribute(DataTypes.STRING(200))
  @ColumnName("email")
  @NotNull
  declare email: string

  @Attribute(DataTypes.STRING(100))
  @ColumnName("first_name")
  @NotNull
  declare firstName: string

  @Attribute(DataTypes.STRING(100))
  @ColumnName("last_name")
  @NotNull
  declare lastName: string

  // Defaults to getdate() in the database; Sequelize needs its own default to pass the not-null check.
  @Attribute(DataTypes.DATE(0))
  @ColumnName("create_date")
  @NotNull
  @Default(DataTypes.NOW)
  declare createDate: CreationOptional<Date>

  @Attribute(DataTypes.DATEONLY)
  @ColumnName("expire_date")
  declare expireDate: string | null

  @Attribute(DataTypes.DATE(0))
  @ColumnName("last_login_date")
  declare lastLoginDate: Date | null

  // Comma-separated role names; see UserRoles above
  @Attribute(DataTypes.STRING(1000))
  @ColumnName("roles")
  @ValidateAttribute({
    isListOfUserRoles(value: unknown) {
      if (value === "") return

      const validRoles: string[] = Object.values(UserRoles)
      const invalidRoles = String(value)
        .split(",")
        .map((role) => role.trim())
        .filter((role) => !validRoles.includes(role))
      if (invalidRoles.length > 0) {
        throw new Error(
          `Invalid role(s) "${invalidRoles.join('", "')}"; roles must be a comma-separated list of: ${validRoles.join(", ")}`
        )
      }
    },
  })
  declare roles: string | null

  @Attribute(DataTypes.STRING(50))
  @ColumnName("status")
  @NotNull
  declare status: string

  get displayName(): NonAttribute<string> {
    return `${this.firstName} ${this.lastName}`
  }

  get roleList(): NonAttribute<string[]> {
    if (!this.roles) return []

    return this.roles.split(",").map((role) => role.trim())
  }

  get isAdministrator(): NonAttribute<boolean> {
    return this.roleList.includes(UserRoles.ADMINISTRATOR)
  }

  // Expiry doesn't change the stored status; the admin screens show such users as Expired.
  get isExpired(): NonAttribute<boolean> {
    if (isNil(this.expireDate)) return false

    return new Date() > new Date(this.expireDate)
  }

  get displayStatus(): NonAttribute<string> {
    if (this.status === UserStatuses.ACTIVE && this.isExpired) return UserStatuses.EXPIRED

    return this.status
  }

  get canAccessAllSites(): NonAttribute<boolean> {
    return this.siteAccessesOfType(SiteAccesType.ALL_SITES).length > 0
  }

  get permittedMapSheets(): NonAttribute<string[]> {
    return this.siteAccessesOfType(SiteAccesType.MAP_SHEET).map(({ accessText }) => accessText)
  }

  get permittedCommunityIds(): NonAttribute<number[]> {
    return this.siteAccessesOfType(SiteAccesType.COMMUNITY).map(({ accessText }) =>
      toInteger(accessText)
    )
  }

  get permittedFirstNationIds(): NonAttribute<number[]> {
    return this.siteAccessesOfType(SiteAccesType.FIRST_NATION).map(({ accessText }) =>
      toInteger(accessText)
    )
  }

  private siteAccessesOfType(accessTypeId: number): UserSiteAccess[] {
    // A missing preload must not read as "no site access".
    if (isUndefined(this.siteAccesses)) {
      throw new Error("Expected user to have preloaded siteAccesses association")
    }

    return this.siteAccesses.filter((siteAccess) => siteAccess.accessTypeId === accessTypeId)
  }

  // Associations
  @HasMany(() => UserSiteAccess, {
    foreignKey: "userId",
    inverse: "user",
  })
  declare siteAccesses?: NonAttribute<UserSiteAccess[]>

  static establishScopes(): void {
    this.addScope("asCurrentUser", {
      include: ["siteAccesses"],
      order: [
        ["siteAccesses", "accessTypeId", "ASC"],
        ["siteAccesses", "accessText", "ASC"],
      ],
    })
  }
}

export default User
