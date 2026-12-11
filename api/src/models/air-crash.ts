import {
  DataTypes,
  Op,
  sql,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type NonAttribute,
} from "@sequelize/core"
import {
  Attribute,
  ColumnName,
  HasMany,
  NotNull,
  PrimaryKey,
  Table,
} from "@sequelize/core/decorators-legacy"
import { isNil, toNumber } from "lodash"

import BaseModel from "@/models/base-model"
import AirCrashInfoSource from "@/models/air-crash-info-source"

// Matches the WKT that SQL Server's STAsText() returns for a geography point: "POINT (long lat)".
const POINT_TEXT_PATTERN = /^POINT \((\S+) (\S+)\)$/

@Table({
  schema: "AirCrash",
  tableName: "AirCrash",
})
export class AirCrash extends BaseModel<
  InferAttributes<AirCrash>,
  InferCreationAttributes<AirCrash>
> {
  @Attribute(DataTypes.STRING(256))
  @ColumnName("YACSINumber")
  @PrimaryKey
  @NotNull
  declare yacsiNumber: string

  @Attribute(DataTypes.DATE(3))
  @ColumnName("CrashDate")
  declare crashDate: Date | null

  @Attribute(DataTypes.STRING(255))
  @ColumnName("AircraftType")
  declare aircraftType: string | null

  @Attribute(DataTypes.STRING(255))
  @ColumnName("AircraftRegistration")
  declare aircraftRegistration: string | null

  @Attribute(DataTypes.STRING(25))
  @ColumnName("Nation")
  declare nation: string | null

  @Attribute(DataTypes.STRING(25))
  @ColumnName("MilitaryCivilian")
  declare militaryCivilian: string | null

  @Attribute(DataTypes.STRING(255))
  @ColumnName("CrashLocation")
  declare crashLocation: string | null

  @Attribute(DataTypes.INTEGER)
  @ColumnName("RemainsonSite")
  declare remainsOnSite: number | null

  @Attribute(DataTypes.STRING(2000))
  @ColumnName("ExtentofRemainsonSite")
  declare extentOfRemainsOnSite: string | null

  @Attribute(DataTypes.STRING(2000))
  @ColumnName("OtherLocationsofRemains")
  declare otherLocationsOfRemains: string | null

  // Legacy "Last,First" pilot name; the form writes it from pilotLastName and pilotFirstName.
  @Attribute(DataTypes.STRING(255))
  @ColumnName("Pilot")
  declare pilot: string | null

  @Attribute(DataTypes.INTEGER)
  @ColumnName("Fatalities")
  declare fatalities: number | null

  @Attribute(DataTypes.STRING(2000))
  @ColumnName("DescriptionofCrashEvent")
  declare descriptionOfCrashEvent: string | null

  @Attribute(DataTypes.TEXT)
  @ColumnName("Comments")
  declare comments: string | null

  @Attribute(DataTypes.TEXT)
  @ColumnName("SignificanceofAircraft")
  declare significanceOfAircraft: string | null

  @Attribute(DataTypes.STRING(255))
  @ColumnName("Sources")
  declare sources: string | null

  @Attribute(DataTypes.STRING(255))
  @ColumnName("Photographs")
  declare photographs: string | null

  @Attribute(DataTypes.STRING(255))
  @ColumnName("InYukon")
  declare inYukon: string | null

  @Attribute(DataTypes.INTEGER)
  @ColumnName("SoulsonBoard")
  declare soulsOnBoard: number | null

  @Attribute(DataTypes.INTEGER)
  @ColumnName("Injuries")
  declare injuries: number | null

  @Attribute(DataTypes.STRING(255))
  @ColumnName("Accuracy")
  declare accuracy: string | null

  @Attribute(DataTypes.STRING(255))
  @ColumnName("AircraftCaption")
  declare aircraftCaption: string | null

  @Attribute(DataTypes.STRING(255))
  @ColumnName("AircraftafterCrashCaption")
  declare aircraftAfterCrashCaption: string | null

  // Computed column: [Location].STAsText(). Sequelize has no SQL Server geography type, so the
  // Location column itself is not mapped; UpdateLocationService writes it.
  @Attribute(DataTypes.STRING)
  @ColumnName("LocationText")
  declare locationText: CreationOptional<string | null>

  @Attribute(DataTypes.STRING(10))
  @ColumnName("DateDescriptor")
  declare dateDescriptor: string | null

  @Attribute(DataTypes.STRING(140))
  @ColumnName("DateNote")
  declare dateNote: string | null

  @Attribute(DataTypes.STRING(50))
  @ColumnName("PilotLastName")
  declare pilotLastName: string | null

  @Attribute(DataTypes.STRING(50))
  @ColumnName("PilotFirstName")
  declare pilotFirstName: string | null

  @Attribute(DataTypes.STRING(50))
  @ColumnName("PilotRank")
  declare pilotRank: string | null

  get latitude(): NonAttribute<number | null> {
    return this.locationCoordinates?.latitude ?? null
  }

  get longitude(): NonAttribute<number | null> {
    return this.locationCoordinates?.longitude ?? null
  }

  private get locationCoordinates(): NonAttribute<{ latitude: number; longitude: number } | null> {
    if (isNil(this.locationText)) return null

    const match = POINT_TEXT_PATTERN.exec(this.locationText)
    if (isNil(match)) return null

    const [, longitude, latitude] = match
    return { latitude: toNumber(latitude), longitude: toNumber(longitude) }
  }

  // Associations
  @HasMany(() => AirCrashInfoSource, {
    foreignKey: "yacsiNumber",
    sourceKey: "yacsiNumber",
    inverse: "airCrash",
  })
  declare infoSources?: NonAttribute<AirCrashInfoSource[]>

  static establishScopes(): void {
    this.addSearchScope(["yacsiNumber", "aircraftType", "aircraftRegistration"])

    this.addScope("crashDate", (crashDate: string) => ({
      where: sql.where(
        sql`
          CONVERT(
            varchar(10),
            ${sql.attribute("crashDate")},
            23
          )
        `,
        {
          [Op.like]: `%${crashDate}%`,
        }
      ),
    }))
    this.addScope("aircraftType", (aircraftType: string) => ({
      where: { aircraftType: { [Op.like]: `%${aircraftType}%` } },
    }))
    this.addScope("aircraftRegistration", (aircraftRegistration: string) => ({
      where: { aircraftRegistration: { [Op.like]: `%${aircraftRegistration}%` } },
    }))
    this.addScope("nation", (nation: string) => ({
      where: { nation: { [Op.like]: `%${nation}%` } },
    }))
    this.addScope("militaryCivilian", (militaryCivilian: string) => ({
      where: { militaryCivilian: { [Op.like]: `%${militaryCivilian}%` } },
    }))
    this.addScope("crashLocation", (crashLocation: string) => ({
      where: { crashLocation: { [Op.like]: `%${crashLocation}%` } },
    }))
    this.addScope("pilot", (pilot: string) => ({
      where: {
        [Op.or]: [
          { pilotFirstName: { [Op.like]: `%${pilot}%` } },
          { pilotLastName: { [Op.like]: `%${pilot}%` } },
        ],
      },
    }))
  }
}

export default AirCrash
