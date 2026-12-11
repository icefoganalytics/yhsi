import type { Knex } from "knex"

// A new site only requires Primary Name, NTS Map Sheet, Site Status, Latitude, Longitude, and
// Record Status, so the rest of the columns the old create form demanded become nullable.
const OPTIONAL_COLUMNS = [
  "Jurisdiction",
  "StatuteId",
  "Statute2Id",
  "OwnerConsent",
  "Category",
  "CommunityId",
  "FloorCondition",
  "WallCondition",
  "DoorCondition",
  "RoofCondition",
  "CoordinateDetermination",
]

const RECORD_STATUS_ACTIVE = 1

export async function up(knex: Knex): Promise<void> {
  await knex.schema.withSchema("dbo").alterTable("Place", (table) => {
    OPTIONAL_COLUMNS.forEach((column) => table.integer(column).nullable().alter())
    table
      .integer("RecordStatus")
      .notNullable()
      .defaultTo(RECORD_STATUS_ACTIVE, { constraintName: "DF_Place_RecordStatus" })
  })

  await knex.schema.withSchema("dbo").alterTable("PlaceEdit", (table) => {
    OPTIONAL_COLUMNS.forEach((column) => table.integer(column).nullable().alter())
    table.integer("RecordStatus").nullable()
  })
}

// Fails while any place or place edit still has a null value in one of the optional columns.
export async function down(knex: Knex): Promise<void> {
  await knex.schema.withSchema("dbo").alterTable("PlaceEdit", (table) => {
    table.dropColumn("RecordStatus")
    OPTIONAL_COLUMNS.forEach((column) => table.integer(column).notNullable().alter())
  })

  await knex.schema.withSchema("dbo").alterTable("Place", (table) => {
    table.dropColumn("RecordStatus")
    OPTIONAL_COLUMNS.forEach((column) => table.integer(column).notNullable().alter())
  })
}
