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
import type AirCrash from "@/models/air-crash"

@Table({
  schema: "AirCrash",
  tableName: "InfoSource",
})
export class AirCrashInfoSource extends BaseModel<
  InferAttributes<AirCrashInfoSource>,
  InferCreationAttributes<AirCrashInfoSource>
> {
  @Attribute(DataTypes.INTEGER)
  @ColumnName("Id")
  @PrimaryKey
  @AutoIncrement
  declare id: CreationOptional<number>

  @Attribute(DataTypes.STRING(256))
  @ColumnName("YACSINumber")
  @NotNull
  declare yacsiNumber: string

  @Attribute(DataTypes.STRING(250))
  @ColumnName("Source")
  @NotNull
  declare source: string

  @Attribute(DataTypes.STRING(10))
  @ColumnName("Type")
  declare type: string | null

  // Associations
  declare airCrash?: NonAttribute<AirCrash>
}

export default AirCrashInfoSource
