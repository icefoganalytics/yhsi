import http from "@/api/http-client"
import { type FiltersOptions, type ModelOrder, type Policy } from "@/api/base-api"

/** Keep in sync with the StatusTable CASE in api/src/services/place-service.ts#doSearch */
export enum PlaceStatuses {
  EDITABLE = "Editable",
  EDITING = "Editing",
}

/**
 * Keep in sync with PLACE_FIELDS in api/src/data/place-entities.ts
 * and the dbo.Place columns in api/src/db/migrations/20261127130251_create-dbo-tables.ts
 */
export type Place = {
  id: number
  primaryName: string
  yHSIId: string
  jurisdiction: number
  statuteId: number
  statute2Id: number
  recognitionDate: string | null
  ownerConsent: number
  category: number
  isPubliclyAccessible: boolean
  nTSMapSheet: string | null
  bordenNumber: string | null
  geocode: string | null
  hectareArea: string | null
  latitude: string | null
  longitude: string | null
  locationComment: string | null
  resourceType: string | null
  buildingSize: string | null
  conditionComment: string | null
  currentUseComment: string | null
  yHSPastUse: string | null
  cIHBNumber: string | null
  groupYHSI: string | null
  yGBuildingNumber: string | null
  yGReserveNumber: string | null
  fHBRONumber: string | null
  zoning: string | null
  townSiteMapNumber: string | null
  siteDistrictNumber: string | null
  planNumber: string | null
  block: string | null
  lot: string | null
  slideNegativeIndex: string | null
  otherCommunity: string | null
  otherLocality: string | null
  previousAddress: string | null
  yHSThemes: string | null
  rollNumber: string | null
  locationContext: string | null
  communityId: number
  lAGroup: string | null
  siteStatus: number
  floorCondition: number
  wallCondition: number
  doorCondition: number
  roofCondition: number
  coordinateDetermination: number
  physicalAddress: string | null
  physicalProvince: string | null
  physicalCountry: string | null
  physicalPostalCode: string | null
  mailingAddress: string | null
  mailingProvince: string | null
  mailingCountry: string | null
  mailingPostalCode: string | null
  showInRegister: boolean
  siteCategories: string | null
  designations: string | null
  contributingResources: string | null
  records: string | null
  fR_PrimaryName: string | null
  fR_Designations: string | null
}

/** Keep in sync with Place.COMMA_DELIMITED_ARRAY_COLUMNS in api/src/models/place-legacy.ts */
type PlaceCommaDelimitedArrayColumns =
  "siteCategories" | "designations" | "contributingResources" | "records"

/** Keep in sync with api/src/services/association-service.ts#getFor */
export type PlaceAssociation = {
  id: number
  placeId: number
  type: number
  description: string | null
}

/** Keep in sync with api/src/services/construction-period-service.ts#getFor */
export type PlaceConstructionPeriod = {
  id: number
  placeId: number
  type: number
}

/** Keep in sync with api/src/services/contact-service.ts#getFor */
export type PlaceContact = {
  id: number
  placeId: number
  contactType: number
  description: string | null
  email: string | null
  firstName: string | null
  lastName: string | null
  mailingAddress: string | null
  phoneNumber: string | null
}

/** Keep in sync with api/src/services/date-service.ts#getFor */
export type PlaceDate = {
  id: number
  placeId: number
  type: number
  typeName?: string
  fromDate: string | null
  toDate: string | null
  details: string | null
}

/** Keep in sync with api/src/services/description-service.ts#getForPlace */
export type PlaceDescription = {
  id: number
  placeId: number
  type: number
  descriptionText: string | null
  fR_DescriptionText: string | null
}

/** Keep in sync with api/src/services/first-nation-association-service.ts#getFor */
export type PlaceFirstNationAssociation = {
  id: number
  placeId: number
  firstNationId: number
  firstNationAssociationType: number
  comments: string | null
}

/** Keep in sync with api/src/services/functional-use-service.ts#getFor */
export type PlaceFunctionalUse = {
  id: number
  placeId: number
  functionalTypeId: number
  functionalUseType: number
  description: string | null
}

/** Keep in sync with api/src/services/historical-pattern-service.ts#getFor */
export type PlaceHistoricalPattern = {
  id: number
  placeId: number
  comments: string | null
  historicalPatternType: number
  historicalPatternTypeName: string
}

/** Keep in sync with api/src/services/name-service.ts#getFor */
export type PlaceName = {
  id: number
  placeId: number
  description: string | null
}

/** Keep in sync with api/src/services/ownership-service.ts#getFor */
export type PlaceOwnership = {
  id: number
  placeId: number
  ownershipType: number
  comments: string | null
}

/** Keep in sync with api/src/services/previous-ownership-service.ts#getFor */
export type PlacePreviousOwnership = {
  id: number
  placeId: number
  ownershipNumber: string | null
  ownershipName: string | null
  ownershipDate: string | null
}

/** Keep in sync with api/src/services/revision-log-service.ts#getFor */
export type PlaceRevisionLog = {
  id: number
  placeId: number
  revisionLogType: number
  revisionDate: string | null
  revisedBy: string | null
  details: string | null
}

/** Keep in sync with api/src/services/theme-service.ts#getFor */
export type PlaceTheme = {
  id: number
  placeId: number
  placeThemeId: number
}

/** Keep in sync with api/src/services/web-link-service.ts#getForPlace */
export type PlaceWebLink = {
  id: number
  placeId: number
  type: number
  address: string | null
}

/** Keep in sync with api/src/services/place-service.ts#doSearch */
export type PlaceAsIndex = Place & {
  status: PlaceStatuses
  secondaryNames: string | null
}

/** Keep in sync with api/src/services/place-service.ts#getById */
export type PlaceAsShow = Omit<Place, PlaceCommaDelimitedArrayColumns> & {
  siteCategories: string[]
  designations: string[]
  contributingResources: string[]
  records: string[]
  communityName: string | null
  coordinateDeterminationName: string
  hasPendingChanges: boolean
  associations: PlaceAssociation[]
  constructionPeriods: PlaceConstructionPeriod[]
  contacts: PlaceContact[]
  dates: PlaceDate[]
  descriptions: PlaceDescription[]
  firstNationAssociations: PlaceFirstNationAssociation[]
  functionalUses: PlaceFunctionalUse[]
  historicalPatterns: PlaceHistoricalPattern[]
  names: PlaceName[]
  ownerships: PlaceOwnership[]
  revisionLogs: PlaceRevisionLog[]
  themes: PlaceTheme[]
  previousOwnerships: PlacePreviousOwnership[]
  webLinks: PlaceWebLink[]
}

/** Keep in sync with relationships in api/src/services/place-service.ts#getById */
export type PlaceRelationships = {
  photos: { data: unknown[] }
}

/** Keep in sync with SUPPORTED_QUERIES in api/src/services/place-service.ts#doSearch */
export type PlaceFiltersOptions = FiltersOptions<{
  search: string
  includingCommunityIds: number[]
  excludingCommunityIds: number[]
  includingNtsMapSheets: string[]
  excludingNtsMapSheets: string[]
  includingConstructionPeriodValues: number[]
  excludingConstructionPeriodValues: number[]
  includingSiteStatusIds: number[]
  excludingSiteStatusIds: number[]
  includingFirstNationIds: number[]
  excludingFirstNationIds: number[]
  includingFirstNationAssociationTypes: number[]
  excludingFirstNationAssociationTypes: number[]
  includingRevisionTypes: number[]
  excludingRevisionTypes: number[]
  revisedByContains: string
  revisedDateContains: string
  addressContains: string
  constructionStyleContains: string
  culturalHistoryContains: string
  includingOwnershipTypes: number[]
  excludingOwnershipTypes: number[]
}>

export type PlaceQueryOptions = {
  filters?: PlaceFiltersOptions
  order?: ModelOrder[]
  page?: number
  perPage?: number
}

export const placesApi = {
  async list(params: PlaceQueryOptions = {}): Promise<{
    places: PlaceAsIndex[]
    totalCount: number
  }> {
    const { data } = await http.get("/api/place", { params })
    return data
  },
  async get(placeId: number): Promise<{
    place: PlaceAsShow
    relationships: PlaceRelationships
    policy: Policy
  }> {
    const { data } = await http.get(`/api/place/${placeId}`)
    return data
  },
}

export default placesApi
