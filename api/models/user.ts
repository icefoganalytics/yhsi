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
} from "@sequelize/core/decorators-legacy"

import BaseModel from "@/models/base-model"
import UserSiteAccess from "@/models/user-site-access"
import { UserRoles } from "@/models/user-roles-legacy"

@Table({
  schema: "Security",
  tableName: "User",
})
export class User extends BaseModel<InferAttributes<User>, InferCreationAttributes<User>> {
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

  // Comma-separated role names; see UserRoles in models/user-roles-legacy.ts
  @Attribute(DataTypes.STRING(1000))
  @ColumnName("roles")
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
