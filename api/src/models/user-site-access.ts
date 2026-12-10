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
  ModelValidator,
  NotNull,
  PrimaryKey,
  Table,
  ValidateAttribute,
} from "@sequelize/core/decorators-legacy"

import BaseModel from "@/models/base-model"
import { SiteAccesType } from "@/models/site-access-type-legacy"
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

  @Attribute(DataTypes.INTEGER)
  @ColumnName("access_type_id")
  @NotNull
  @ValidateAttribute({
    isIn: {
      args: [
        [
          SiteAccesType.MAP_SHEET,
          SiteAccesType.COMMUNITY,
          SiteAccesType.FIRST_NATION,
          SiteAccesType.ALL_SITES,
        ],
      ],
      msg: "Access type must be a map sheet, community, first nation, or all sites",
    },
  })
  declare accessTypeId: number

  // Map sheet number, Community.Id, FirstNation.Id, or "" for all sites
  @Attribute(DataTypes.STRING(150))
  @ColumnName("access_text")
  @NotNull
  declare accessText: string

  // A blank map sheet or id would match places with a blank map sheet or id 0.
  @ModelValidator
  ensureAccessTextUnlessAllSites() {
    if (this.accessTypeId !== SiteAccesType.ALL_SITES && this.accessText.trim() === "") {
      throw new Error("Access text is required unless the access type is all sites")
    }
  }

  // Associations
  declare user?: NonAttribute<User>
}

export default UserSiteAccess
