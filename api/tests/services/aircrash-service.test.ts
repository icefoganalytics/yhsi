import { createLegacyAirCrash } from "@/support"

import { AircrashService } from "@/services"

function yacsiNumbersIn(rows: { yacsinumber: string }[]): string[] {
  return rows.map(({ yacsinumber }) => yacsinumber).sort()
}

describe("api/src/services/aircrash-service.ts", () => {
  describe("AircrashService", () => {
    describe("#doSearch", () => {
      describe("when searching by text", () => {
        beforeEach(async () => {
          await createLegacyAirCrash({
            YACSINumber: "1942-001",
            AircraftType: "Douglas C-47",
            AircraftRegistration: "CF-TES",
          })
          await createLegacyAirCrash({
            YACSINumber: "1950-002",
            AircraftType: "Norseman",
            AircraftRegistration: "N-1234",
          })
          await createLegacyAirCrash({
            YACSINumber: "1961-003",
            AircraftType: null,
            AircraftRegistration: null,
          })
        })

        test("when the text is part of a YACSI number, returns that crash", async () => {
          const { count, body } = await new AircrashService().doSearch(1, 10, {
            textToMatch: "1950",
          })

          expect(count).toEqual(1)
          expect(yacsiNumbersIn(body)).toEqual(["1950-002"])
        })

        test("when the text is part of an aircraft type, returns that crash", async () => {
          const { count, body } = await new AircrashService().doSearch(1, 10, {
            textToMatch: "douglas",
          })

          expect(count).toEqual(1)
          expect(yacsiNumbersIn(body)).toEqual(["1942-001"])
        })

        test("when the text is part of an aircraft registration, returns that crash", async () => {
          const { count, body } = await new AircrashService().doSearch(1, 10, {
            textToMatch: "N-12",
          })

          expect(count).toEqual(1)
          expect(yacsiNumbersIn(body)).toEqual(["1950-002"])
        })

        test("when other filters are set, requires them alongside the text match", async () => {
          const { count, body } = await new AircrashService().doSearch(1, 10, {
            textToMatch: "-00",
            aircrafttype: "Norseman",
          })

          expect(count).toEqual(1)
          expect(yacsiNumbersIn(body)).toEqual(["1950-002"])
        })

        test("when the text matches nothing, returns no crashes", async () => {
          const { count, body } = await new AircrashService().doSearch(1, 10, {
            textToMatch: "Boeing",
          })

          expect(count).toEqual(0)
          expect(body).toEqual([])
        })
      })
    })
  })
})
