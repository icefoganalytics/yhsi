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
  NotNull,
  PrimaryKey,
  Table,
} from "@sequelize/core/decorators-legacy"

import BaseModel from "@/models/base-model"
import type User from "@/models/user"

@Table({
  schema: "Security",
  tableName: "UserSiteAccess",
})
export class UserSiteAccess extends BaseModel<
  InferAttributes<UserSiteAccess>,
  InferCreationAttributes<UserSiteAccess>
> {
  @Attribute(DataTypes.INTEGER)
  @ColumnName("id")
  @PrimaryKey
  @AutoIncrement
  declare id: CreationOptional<number>

  @Attribute(DataTypes.INTEGER)
  @ColumnName("user_id")
  @NotNull
  declare userId: number

  // See SiteAccesType in models/site-access-type-legacy.ts
  @Attribute(DataTypes.INTEGER)
  @ColumnName("access_type_id")
  @NotNull
  declare accessTypeId: number

  // Map sheet number, Community.Id, FirstNation.Id, or "" for all sites
  @Attribute(DataTypes.STRING(150))
  @ColumnName("access_text")
  @NotNull
  declare accessText: string

  // Associations
  declare user?: NonAttribute<User>
}

export default UserSiteAccess
