import dbLegacy from "@/db/db-client-legacy"

// AirCrash.AirCrash has no Sequelize model yet, so it can't use FactoryShark factories; this
// helper inserts the row through the Knex client.

type LegacyAirCrashAttributes = {
  YACSINumber?: string
  AircraftType?: string | null
  AircraftRegistration?: string | null
}

let airCrashSequence = 0

export async function createLegacyAirCrash(
  attributes: LegacyAirCrashAttributes = {}
): Promise<string> {
  airCrashSequence += 1
  const [{ YACSINumber: yacsiNumber }] = await dbLegacy("AirCrash.AirCrash")
    .insert({
      YACSINumber: `Y${airCrashSequence.toString().padStart(4, "0")}`,
      AircraftType: null,
      AircraftRegistration: null,
      ...attributes,
    })
    .returning("YACSINumber")

  return yacsiNumber
}
