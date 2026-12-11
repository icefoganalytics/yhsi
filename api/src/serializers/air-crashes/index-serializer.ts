import { pick } from "lodash"

import { type AirCrash } from "@/models"
import BaseSerializer from "@/serializers/base-serializer"

export const AIR_CRASH_INDEX_ATTRIBUTES = [
  "yacsiNumber",
  "crashDate",
  "aircraftType",
  "aircraftRegistration",
  "nation",
  "militaryCivilian",
  "crashLocation",
  "remainsOnSite",
  "pilotFirstName",
  "pilotLastName",
  "soulsOnBoard",
  "injuries",
  "fatalities",
] as const

export type AirCrashAsIndex = Pick<AirCrash, (typeof AIR_CRASH_INDEX_ATTRIBUTES)[number]>

export class IndexSerializer extends BaseSerializer<AirCrash> {
  perform(): AirCrashAsIndex {
    return pick(this.record, AIR_CRASH_INDEX_ATTRIBUTES)
  }
}

export default IndexSerializer
