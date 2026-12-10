import http from "@/api/http-client"
import { type FiltersOptions, type ModelOrder, type Policy } from "@/api/base-api"

/** Keep in sync with PLACE_FIELDS in api/src/data/place-entities.ts and PlaceService.doSearch */
export type PlaceAsIndex = {
  id: number
  yHSIId: string
  primaryName: string
  communityId: number
  status: "Editable" | "Editing"
  [attribute: string]: unknown
}

/** Keep in sync with PLACE_FIELDS in api/src/data/place-entities.ts and PlaceService.getById */
export type PlaceAsShow = {
  id: number
  yHSIId: string
  primaryName: string
  [attribute: string]: unknown
}

export type PlaceRelationships = Record<string, { data: unknown[] }>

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
