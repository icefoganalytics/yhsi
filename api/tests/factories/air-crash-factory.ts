import FactoryShark from "factory-shark"

import { AirCrash } from "@/models"

export const airCrashFactory = FactoryShark.define<AirCrash>(AirCrash, ({ sequence }) => {
  return {
    yacsiNumber: `${1940 + (sequence % 50)}-${sequence.toString().padStart(3, "0")}`,
    aircraftType: `Aircraft Type ${sequence}`,
    aircraftRegistration: `CF-${sequence}`,
  }
})

export default airCrashFactory
