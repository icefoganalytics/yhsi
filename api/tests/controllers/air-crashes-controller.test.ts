import { mockCurrentUser, request } from "@/support"

import { AirCrash, AirCrashInfoSource, User } from "@/models"
import { UpdateLocationService } from "@/services/air-crashes"

import { airCrashFactory, airCrashInfoSourceFactory, userFactory } from "@/factories"

function yacsiNumbersIn(body: { airCrashes: { yacsiNumber: string }[] }): string[] {
  return body.airCrashes.map(({ yacsiNumber }) => yacsiNumber).sort()
}

describe("api/src/controllers/air-crashes-controller.ts", () => {
  describe("AirCrashesController", () => {
    describe(".index", () => {
      describe("when searching by text", () => {
        beforeEach(async () => {
          await airCrashFactory.create({
            yacsiNumber: "1942-001",
            aircraftType: "Douglas C-47",
            aircraftRegistration: "CF-TES",
          })
          await airCrashFactory.create({
            yacsiNumber: "1950-002",
            aircraftType: "Norseman",
            aircraftRegistration: "N-1234",
          })
          await airCrashFactory.create({
            yacsiNumber: "1961-003",
            aircraftType: null,
            aircraftRegistration: null,
          })
          const viewer = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_VIEWER })
          mockCurrentUser(viewer)
        })

        test("when the text is part of a YACSI number, returns that crash", async () => {
          // Act
          const response = await request()
            .get("/api/aircrash")
            .query({ filters: { search: "1950" } })

          // Assert
          expect(response.status).toEqual(200)
          expect(yacsiNumbersIn(response.body)).toEqual(["1950-002"])
          expect(response.body.totalCount).toEqual(1)
        })

        test("when the text is part of an aircraft type in another case, returns that crash", async () => {
          // Act
          const response = await request()
            .get("/api/aircrash")
            .query({ filters: { search: "douglas" } })

          // Assert
          expect(response.status).toEqual(200)
          expect(yacsiNumbersIn(response.body)).toEqual(["1942-001"])
        })

        test("when the text is part of an aircraft registration, returns that crash", async () => {
          // Act
          const response = await request()
            .get("/api/aircrash")
            .query({ filters: { search: "N-12" } })

          // Assert
          expect(response.status).toEqual(200)
          expect(yacsiNumbersIn(response.body)).toEqual(["1950-002"])
        })

        test("when a column filter is also set, requires it alongside the text match", async () => {
          // Act
          const response = await request()
            .get("/api/aircrash")
            .query({ filters: { search: "-00", aircraftType: "Norse" } })

          // Assert
          expect(response.status).toEqual(200)
          expect(yacsiNumbersIn(response.body)).toEqual(["1950-002"])
          expect(response.body.totalCount).toEqual(1)
        })
      })

      test("when filtering by pilot, matches the first or last name", async () => {
        // Arrange
        await airCrashFactory.create({ yacsiNumber: "A", pilotFirstName: "Grant" })
        await airCrashFactory.create({ yacsiNumber: "B", pilotLastName: "McConachie" })
        await airCrashFactory.create({ yacsiNumber: "C", pilotFirstName: "Wop" })
        const viewer = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_VIEWER })
        mockCurrentUser(viewer)

        // Act
        const firstNameResponse = await request()
          .get("/api/aircrash")
          .query({ filters: { pilot: "gran" } })
        const lastNameResponse = await request()
          .get("/api/aircrash")
          .query({ filters: { pilot: "conach" } })

        // Assert
        expect(yacsiNumbersIn(firstNameResponse.body)).toEqual(["A"])
        expect(yacsiNumbersIn(lastNameResponse.body)).toEqual(["B"])
      })

      test("when filtering by crash date, matches part of the YYYY-MM-DD date", async () => {
        // Arrange
        await airCrashFactory.create({ yacsiNumber: "A", crashDate: new Date("1942-05-01") })
        await airCrashFactory.create({ yacsiNumber: "B", crashDate: new Date("1950-05-01") })
        const viewer = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_VIEWER })
        mockCurrentUser(viewer)

        // Act
        const response = await request()
          .get("/api/aircrash")
          .query({ filters: { crashDate: "1942-05" } })

        // Assert
        expect(response.status).toEqual(200)
        expect(yacsiNumbersIn(response.body)).toEqual(["A"])
      })

      test("when paginating and ordering, returns the requested page in that order with the full count", async () => {
        // Arrange
        await airCrashFactory.create({ yacsiNumber: "A" })
        await airCrashFactory.create({ yacsiNumber: "B" })
        await airCrashFactory.create({ yacsiNumber: "C" })
        const viewer = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_VIEWER })
        mockCurrentUser(viewer)

        // Act
        const response = await request()
          .get("/api/aircrash")
          .query("order[0][0]=yacsiNumber&order[0][1]=DESC&page=2&perPage=2")

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
          airCrashes: [expect.objectContaining({ yacsiNumber: "A" })],
          totalCount: 3,
        })
      })

      test("when the user has no airplane crash role, returns no crashes", async () => {
        // Arrange
        await airCrashFactory.create()
        const user = await userFactory.create({ roles: User.Roles.SITE_VIEWER })
        mockCurrentUser(user)

        // Act
        const response = await request().get("/api/aircrash")

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({ airCrashes: [], totalCount: 0 })
      })

      test("when the user is signed out, responds with 401", async () => {
        // Act
        const response = await request().get("/api/aircrash")

        // Assert
        expect(response.status).toEqual(401)
      })
    })

    describe(".show", () => {
      test("when the user is a viewer, returns the crash with its location, info sources, and policy", async () => {
        // Arrange
        const airCrash = await airCrashFactory.create({
          yacsiNumber: "1942-001",
          crashDate: new Date("1942-05-01"),
        })
        await UpdateLocationService.perform(airCrash.yacsiNumber, 60.7212, -135.0568)
        const infoSource = await airCrashInfoSourceFactory.create({
          yacsiNumber: airCrash.yacsiNumber,
          source: "Yukon Archives",
        })
        const viewer = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_VIEWER })
        mockCurrentUser(viewer)

        // Act
        const response = await request().get(`/api/aircrash/${airCrash.yacsiNumber}`)

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
          airCrash: expect.objectContaining({
            yacsiNumber: "1942-001",
            crashDate: "1942-05-01T00:00:00.000Z",
            latitude: 60.7212,
            longitude: -135.0568,
            infoSources: [
              {
                id: infoSource.id,
                yacsiNumber: "1942-001",
                source: "Yukon Archives",
                type: "Reference",
              },
            ],
          }),
          policy: { show: true, create: false, update: false, destroy: false },
        })
      })

      test("when the crash does not exist, responds with 404", async () => {
        // Arrange
        const viewer = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_VIEWER })
        mockCurrentUser(viewer)

        // Act
        const response = await request().get("/api/aircrash/missing")

        // Assert
        expect(response.status).toEqual(404)
      })

      test("when the user has no airplane crash role, responds with 403", async () => {
        // Arrange
        const airCrash = await airCrashFactory.create()
        const user = await userFactory.create({ roles: User.Roles.SITE_VIEWER })
        mockCurrentUser(user)

        // Act
        const response = await request().get(`/api/aircrash/${airCrash.yacsiNumber}`)

        // Assert
        expect(response.status).toEqual(403)
      })
    })

    describe(".create", () => {
      test("when the user is an editor, creates the crash with its location and info sources", async () => {
        // Arrange
        const editor = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_EDITOR })
        mockCurrentUser(editor)

        // Act
        const response = await request()
          .post("/api/aircrash")
          .send({
            yacsiNumber: "1942-001",
            crashDate: "1942-05-01",
            aircraftType: "Douglas C-47",
            remainsOnSite: 1,
            latitude: 60.7212,
            longitude: -135.0568,
            infoSources: [{ source: "Yukon Archives", type: "Reference" }],
          })

        // Assert
        expect(response.status).toEqual(201)
        expect(response.body).toEqual({
          airCrash: expect.objectContaining({
            yacsiNumber: "1942-001",
            crashDate: "1942-05-01T00:00:00.000Z",
            aircraftType: "Douglas C-47",
            remainsOnSite: 1,
            latitude: 60.7212,
            longitude: -135.0568,
            infoSources: [
              {
                id: expect.any(Number),
                yacsiNumber: "1942-001",
                source: "Yukon Archives",
                type: "Reference",
              },
            ],
          }),
        })
        expect(await AirCrash.count()).toEqual(1)
      })

      test("when the YACSI number already exists, responds with 409", async () => {
        // Arrange
        const airCrash = await airCrashFactory.create({ aircraftType: "Norseman" })
        const editor = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_EDITOR })
        mockCurrentUser(editor)

        // Act
        const response = await request()
          .post("/api/aircrash")
          .send({ yacsiNumber: airCrash.yacsiNumber, aircraftType: "Douglas C-47" })

        // Assert
        expect(response.status).toEqual(409)
        await airCrash.reload()
        expect(airCrash.aircraftType).toEqual("Norseman")
      })

      test("when the YACSI number is missing, responds with 422", async () => {
        // Arrange
        const editor = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_EDITOR })
        mockCurrentUser(editor)

        // Act
        const response = await request().post("/api/aircrash").send({ aircraftType: "Norseman" })

        // Assert
        expect(response.status).toEqual(422)
        expect(await AirCrash.count()).toEqual(0)
      })

      test("when the user is a viewer, responds with 403", async () => {
        // Arrange
        const viewer = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_VIEWER })
        mockCurrentUser(viewer)

        // Act
        const response = await request().post("/api/aircrash").send({ yacsiNumber: "1942-001" })

        // Assert
        expect(response.status).toEqual(403)
        expect(await AirCrash.count()).toEqual(0)
      })
    })

    describe(".update", () => {
      test("when the user is an editor, updates the crash, its location, and makes its info sources match the list", async () => {
        // Arrange
        const airCrash = await airCrashFactory.create({ aircraftType: "Norseman" })
        const keptInfoSource = await airCrashInfoSourceFactory.create({
          yacsiNumber: airCrash.yacsiNumber,
          source: "Old text",
        })
        const removedInfoSource = await airCrashInfoSourceFactory.create({
          yacsiNumber: airCrash.yacsiNumber,
        })
        const editor = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_EDITOR })
        mockCurrentUser(editor)

        // Act
        const response = await request()
          .put(`/api/aircrash/${airCrash.yacsiNumber}`)
          .send({
            aircraftType: "Douglas C-47",
            latitude: 61.5,
            longitude: -139.25,
            infoSources: [
              { id: keptInfoSource.id, source: "New text", type: "Reference" },
              { source: "Added", type: "Reference" },
            ],
          })

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body.airCrash).toEqual(
          expect.objectContaining({
            aircraftType: "Douglas C-47",
            latitude: 61.5,
            longitude: -139.25,
            infoSources: [
              expect.objectContaining({ id: keptInfoSource.id, source: "New text" }),
              expect.objectContaining({ source: "Added" }),
            ],
          })
        )
        expect(await AirCrashInfoSource.findByPk(removedInfoSource.id)).toBeNull()
      })

      test("when the body omits info sources and the location, leaves them unchanged", async () => {
        // Arrange
        const airCrash = await airCrashFactory.create()
        await UpdateLocationService.perform(airCrash.yacsiNumber, 60.5, -135.5)
        await airCrashInfoSourceFactory.create({ yacsiNumber: airCrash.yacsiNumber })
        const editor = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_EDITOR })
        mockCurrentUser(editor)

        // Act
        const response = await request()
          .put(`/api/aircrash/${airCrash.yacsiNumber}`)
          .send({ nation: "Canadian" })

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body.airCrash).toEqual(
          expect.objectContaining({
            nation: "Canadian",
            latitude: 60.5,
            longitude: -135.5,
            infoSources: [expect.any(Object)],
          })
        )
      })

      test("when the body changes the YACSI number, keeps the original", async () => {
        // Arrange
        const airCrash = await airCrashFactory.create({ yacsiNumber: "1942-001" })
        const editor = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_EDITOR })
        mockCurrentUser(editor)

        // Act
        const response = await request()
          .put(`/api/aircrash/${airCrash.yacsiNumber}`)
          .send({ yacsiNumber: "1999-999", nation: "American" })

        // Assert
        expect(response.status).toEqual(200)
        expect(await AirCrash.findByPk("1942-001")).toEqual(
          expect.objectContaining({ nation: "American" })
        )
        expect(await AirCrash.findByPk("1999-999")).toBeNull()
      })

      test("when the user is a viewer, responds with 403", async () => {
        // Arrange
        const airCrash = await airCrashFactory.create({ nation: "Canadian" })
        const viewer = await userFactory.create({ roles: User.Roles.AIRPLANE_CRASH_VIEWER })
        mockCurrentUser(viewer)

        // Act
        const response = await request()
          .put(`/api/aircrash/${airCrash.yacsiNumber}`)
          .send({ nation: "American" })

        // Assert
        expect(response.status).toEqual(403)
        await airCrash.reload()
        expect(airCrash.nation).toEqual("Canadian")
      })
    })
  })
})
