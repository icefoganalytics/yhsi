import { request } from "@/support"

import db from "@/db/db-client"

describe("api/src/utils/healthCheck.ts", () => {
  describe("doHealthCheck", () => {
    test("when the database is reachable, reports the check passed", async () => {
      // Act
      const response = await request().get("/api/healthCheck")

      // Assert
      expect(response.status).toEqual(200)
      expect(response.text).toEqual("Health check passed: database is connected and functioning.")
    })

    test("when the database is unreachable, responds with 500", async () => {
      // Arrange
      vi.spyOn(db, "authenticate").mockRejectedValue(new Error("connection refused"))

      // Act
      const response = await request().get("/api/healthCheck")

      // Assert
      expect(response.status).toEqual(500)
      expect(response.text).toEqual("Health check failed: database is not connected.")
    })
  })
})
