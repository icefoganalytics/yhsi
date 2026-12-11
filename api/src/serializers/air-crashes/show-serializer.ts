import { pick } from "lodash"

import { type AirCrash, type AirCrashInfoSource } from "@/models"
import BaseSerializer from "@/serializers/base-serializer"
import { AIR_CRASH_INDEX_ATTRIBUTES } from "@/serializers/air-crashes/index-serializer"

export const AIR_CRASH_SHOW_ATTRIBUTES = [
  ...AIR_CRASH_INDEX_ATTRIBUTES,
  "extentOfRemainsOnSite",
  "otherLocationsOfRemains",
  "pilot",
  "pilotRank",
  "descriptionOfCrashEvent",
  "comments",
  "significanceOfAircraft",
  "sources",
  "photographs",
  "inYukon",
  "accuracy",
  "aircraftCaption",
  "aircraftAfterCrashCaption",
  "dateDescriptor",
  "dateNote",
  "latitude",
  "longitude",
] as const

export type AirCrashInfoSourceAsShow = Pick<
  AirCrashInfoSource,
  "id" | "yacsiNumber" | "source" | "type"
>

export type AirCrashAsShow = Pick<AirCrash, (typeof AIR_CRASH_SHOW_ATTRIBUTES)[number]> & {
  infoSources?: AirCrashInfoSourceAsShow[]
}

// Includes infoSources only when they were loaded with the air crash.
export class ShowSerializer extends BaseSerializer<AirCrash> {
  perform(): AirCrashAsShow {
    const { infoSources } = this.record

    return {
      ...pick(this.record, AIR_CRASH_SHOW_ATTRIBUTES),
      ...(infoSources && {
        infoSources: infoSources.map((infoSource) =>
          pick(infoSource, ["id", "yacsiNumber", "source", "type"])
        ),
      }),
    }
  }
}

export default ShowSerializer
