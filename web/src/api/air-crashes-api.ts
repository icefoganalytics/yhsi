import http from "@/api/http-client"
import {
  type FiltersOptions,
  type Policy,
  type QueryOptions,
  type WhereOptions,
} from "@/api/base-api"

/** Keep in sync with api/src/serializers/air-crashes/index-serializer.ts */
export type AirCrashAsIndex = {
  yacsiNumber: string
  crashDate: string | null
  aircraftType: string | null
  aircraftRegistration: string | null
  nation: string | null
  militaryCivilian: string | null
  crashLocation: string | null
  remainsOnSite: number | null
  pilotFirstName: string | null
  pilotLastName: string | null
  soulsOnBoard: number | null
  injuries: number | null
  fatalities: number | null
}

export type AirCrashInfoSource = {
  id: number
  yacsiNumber: string
  source: string
  type: string | null
}

/** Keep in sync with api/src/serializers/air-crashes/show-serializer.ts */
export type AirCrashAsShow = AirCrashAsIndex & {
  extentOfRemainsOnSite: string | null
  otherLocationsOfRemains: string | null
  pilot: string | null
  pilotRank: string | null
  descriptionOfCrashEvent: string | null
  comments: string | null
  significanceOfAircraft: string | null
  sources: string | null
  photographs: string | null
  inYukon: string | null
  accuracy: string | null
  aircraftCaption: string | null
  aircraftAfterCrashCaption: string | null
  dateDescriptor: string | null
  dateNote: string | null
  latitude: number | null
  longitude: number | null
  infoSources: AirCrashInfoSource[]
}

/** Keep in sync with api/src/policies/air-crashes-policy.ts#permittedAttributes */
export type AirCrashAttributes = Partial<
  Omit<AirCrashAsShow, "yacsiNumber" | "crashDate" | "infoSources">
> & {
  crashDate?: string | null
  infoSources?: { id?: number; source: string; type: string | null }[]
}

export type AirCrashFiltersOptions = FiltersOptions<{
  search: string
  crashDate: string
  aircraftType: string
  aircraftRegistration: string
  nation: string
  militaryCivilian: string
  crashLocation: string
  pilot: string
}>

export type AirCrashWhereOptions = WhereOptions<
  AirCrashAsIndex,
  "yacsiNumber" | "soulsOnBoard" | "injuries" | "fatalities"
>

export type AirCrashQueryOptions = QueryOptions<AirCrashWhereOptions, AirCrashFiltersOptions>

export const airCrashesApi = {
  async list(params: AirCrashQueryOptions = {}): Promise<{
    airCrashes: AirCrashAsIndex[]
    totalCount: number
  }> {
    const { data } = await http.get("/api/aircrash", { params })
    return data
  },
  async get(yacsiNumber: string): Promise<{
    airCrash: AirCrashAsShow
    policy: Policy
  }> {
    const { data } = await http.get(`/api/aircrash/${encodeURIComponent(yacsiNumber)}`)
    return data
  },
  async create(attributes: AirCrashAttributes & { yacsiNumber: string }): Promise<{
    airCrash: AirCrashAsShow
  }> {
    const { data } = await http.post("/api/aircrash", attributes)
    return data
  },
  async update(
    yacsiNumber: string,
    attributes: AirCrashAttributes
  ): Promise<{
    airCrash: AirCrashAsShow
  }> {
    const { data } = await http.put(`/api/aircrash/${encodeURIComponent(yacsiNumber)}`, attributes)
    return data
  },
  async downloadPdf(yacsiNumber: string): Promise<Blob> {
    const { data } = await http.get(`/api/aircrash/${encodeURIComponent(yacsiNumber)}/pdf`, {
      responseType: "blob",
    })
    return data
  },
  async downloadGridPdf(params: AirCrashQueryOptions = {}): Promise<Blob> {
    const { data } = await http.get("/api/aircrash/pdf", { params, responseType: "blob" })
    return data
  },
  async downloadCsv(params: AirCrashQueryOptions = {}): Promise<string> {
    const { data } = await http.get("/api/aircrash/export", { params, responseType: "text" })
    return data
  },
}

export default airCrashesApi
