import dbLegacy from "@/db/db-client-legacy"

// dbo.Place and its join tables have no Sequelize models yet, so they can't use FactoryShark
// factories; these helpers insert the minimum required columns through the Knex client.

type LegacyPlaceAttributes = {
  PrimaryName?: string
  YHSIId?: string
  NTSMapSheet?: string | null
  CommunityId?: number | null
  Jurisdiction?: number | null
}

let placeSequence = 0

export async function createLegacyPlace(attributes: LegacyPlaceAttributes = {}): Promise<number> {
  placeSequence += 1
  const [{ Id: placeId }] = await dbLegacy("Place")
    .insert({
      PrimaryName: `Place ${placeSequence}`,
      YHSIId: `YH${placeSequence.toString().padStart(4, "0")}`,
      NTSMapSheet: null,
      CommunityId: 0,
      Jurisdiction: 1,
      StatuteId: 1,
      Statute2Id: 1,
      OwnerConsent: 1,
      Category: 1,
      IsPubliclyAccessible: true,
      SiteStatus: 1,
      FloorCondition: 1,
      WallCondition: 1,
      DoorCondition: 1,
      RoofCondition: 1,
      CoordinateDetermination: 1,
      ShowInRegister: false,
      ...attributes,
    })
    .returning("Id")

  return placeId
}

export async function createLegacyCommunity(name: string): Promise<number> {
  const [{ Id: communityId }] = await dbLegacy("Community").insert({ Name: name }).returning("Id")
  return communityId
}

export async function createLegacyFirstNation(description: string): Promise<number> {
  const [{ Id: firstNationId }] = await dbLegacy("FirstNation")
    .insert({ Description: description })
    .returning("Id")
  return firstNationId
}

export async function createLegacyFirstNationAssociation(
  placeId: number,
  firstNationId: number
): Promise<void> {
  await dbLegacy("FirstNationAssociation").insert({
    PlaceId: placeId,
    FirstNationId: firstNationId,
    FirstNationAssociationType: 1,
  })
}
