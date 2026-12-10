import {
  DataTypes,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
} from "@sequelize/core"
import {
  Attribute,
  AutoIncrement,
  ColumnName,
  NotNull,
  PrimaryKey,
  Table,
  Unique,
  ValidateAttribute,
} from "@sequelize/core/decorators-legacy"

import {
  PHOTO_BATCH_ASSOCIATION_RECORD_TYPES,
  type PhotoBatchAssociationRecordType,
} from "@/data/photo-entities"

import BaseModel from "@/models/base-model"

@Table({
  tableName: "PhotoBatchAssociation",
})
export class PhotoBatchAssociation extends BaseModel<
  InferAttributes<PhotoBatchAssociation>,
  InferCreationAttributes<PhotoBatchAssociation>
> {
  @Attribute(DataTypes.INTEGER)
  @ColumnName("Id")
  @PrimaryKey
  @AutoIncrement
  declare id: CreationOptional<number>

  @Attribute(DataTypes.INTEGER)
  @ColumnName("PhotoBatchId")
  @NotNull
  @Unique("UQ_PhotoBatchAssociation_Record")
  declare photoBatchId: number

  @Attribute(DataTypes.STRING(50))
  @ColumnName("RecordType")
  @NotNull
  @Unique("UQ_PhotoBatchAssociation_Record")
  @ValidateAttribute({
    isIn: {
      args: [PHOTO_BATCH_ASSOCIATION_RECORD_TYPES],
      msg: `Record type must be one of ${PHOTO_BATCH_ASSOCIATION_RECORD_TYPES.join(", ")}`,
    },
  })
  declare recordType: PhotoBatchAssociationRecordType

  @Attribute(DataTypes.STRING(50))
  @ColumnName("RecordId")
  @NotNull
  @Unique("UQ_PhotoBatchAssociation_Record")
  declare recordId: string
}

export default PhotoBatchAssociation
