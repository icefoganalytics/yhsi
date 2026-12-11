import { mockCurrentUser, request } from "@/support"

import { User } from "@/models"

import { airCrashFactory, userFactory } from "@/factories"

describe("api/src/controllers/air-crashes/export-controller.ts", () => {
  describe("ExportController", () => {
    describe(".index", () => {
      test("when filtered, exports only the matching crashes as CSV", async () => {
        // Arrange
        await airCrashFactory.create({ yacsiNumber: "1942-001", aircraftType: "Norseman" })
        await airCrashFactory.create({ yacsiNumber: "1950-002", aircraftType: "Douglas C-47" })
        const viewer = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_VIEWER })
        mockCurrentUser(viewer)

        // Act
        const response = await request()
          .get("/api/aircrash/export")
          .query({ filters: { search: "norse" } })

        // Assert
        expect(response.status).toEqual(200)
        expect(response.headers["content-type"]).toMatch(/^text\/csv/)
        const [header, ...rows] = response.text.split("\n")
        expect(header).toContain('"yacsiNumber"')
        expect(rows).toEqual([expect.stringContaining('"1942-001"')])
      })

      test("when the user has no airplane crash role, exports only the header row", async () => {
        // Arrange
        await airCrashFactory.create()
        const user = await userFactory.create({ roles: User.Roles.SITE_VIEWER })
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/aircrash/export")

        // Assert
        expect(response.status).toEqual(200)
        expect(response.text.split("\n")).toEqual([expect.stringContaining('"yacsiNumber"')])
      })
    })
  })
})
