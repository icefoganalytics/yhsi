import FactoryShark from "factory-shark"

import { AirCrashInfoSource } from "@/models"

import airCrashFactory from "@/factories/air-crash-factory"

export const airCrashInfoSourceFactory = FactoryShark.define<AirCrashInfoSource>(
  AirCrashInfoSource,
  ({ sequence, associate }) => {
    associate("airCrash", airCrashFactory)

    return {
      source: `Source ${sequence}`,
      type: "Reference",
    }
  }
)

export default airCrashInfoSourceFactory
