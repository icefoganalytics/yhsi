import { mockCurrentUser, request } from "@/support"

import dbLegacy from "@/db/db-client-legacy"
import { User } from "@/models"

import { userFactory } from "@/factories"

async function createPhotoOwner(name: string): Promise<number> {
  const [{ Id }] = await dbLegacy("PhotoOwner").insert({ Name: name }).returning("Id")
  return Id
}

describe("api/src/routes/static-router.ts", () => {
  describe("POST /api/photo-owner", () => {
    test("when no one is signed in, responds with 401", async () => {
      // Act
      const response = await request().post("/api/photo-owner").send({ name: "Test Owner" })

      // Assert
      expect(response.status).toEqual(401)
    })

    describe("when signed in", () => {
      beforeEach(async () => {
        const user = await userFactory.create({ roles: User.Roles.PHOTO_EDITOR })
        mockCurrentUser(user)
      })

      test("when the name is new, creates the owner", async () => {
        // Act
        const response = await request().post("/api/photo-owner").send({ name: "Test Owner" })

        // Assert
        expect(response.status).toEqual(200)
        expect(response.body).toEqual({
          data: [expect.objectContaining({ id: expect.any(Number), name: "Test Owner" })],
        })
      })

      describe("when an owner with the same name exists", () => {
        beforeEach(async () => {
          await createPhotoOwner("Test Owner")
        })

        test("when the name differs only in case and whitespace, responds with 409 and does not create the owner", async () => {
          // Act
          const response = await request().post("/api/photo-owner").send({ name: " test owner " })

          // Assert
          expect(response.status).toEqual(409)
          expect(response.body).toEqual({
            errors: [{ msg: 'A photo owner named "Test Owner" already exists' }],
          })
          expect(await dbLegacy("PhotoOwner").count({ count: "*" })).toEqual([{ count: 1 }])
        })
      })
    })
  })

  describe("PUT /api/photo-owner/:id", () => {
    describe("when signed in", () => {
      beforeEach(async () => {
        const user = await userFactory.create({ roles: User.Roles.PHOTO_EDITOR })
        mockCurrentUser(user)
      })

      describe("when another owner has the requested name", () => {
        let ownerId: number

        beforeEach(async () => {
          await createPhotoOwner("Test Owner")
          ownerId = await createPhotoOwner("Other Owner")
        })

        test("responds with 409 and keeps the owner's name", async () => {
          // Act
          const response = await request()
            .put(`/api/photo-owner/${ownerId}`)
            .send({ name: "TEST OWNER" })

          // Assert
          expect(response.status).toEqual(409)
          expect(response.body).toEqual({
            errors: [{ msg: 'A photo owner named "Test Owner" already exists' }],
          })
          expect(await dbLegacy("PhotoOwner").where({ Id: ownerId }).first("Name")).toEqual({
            Name: "Other Owner",
          })
        })
      })

      describe("when the owner keeps its own name", () => {
        let ownerId: number

        beforeEach(async () => {
          ownerId = await createPhotoOwner("Test Owner")
        })

        test("updates the owner", async () => {
          // Act
          const response = await request()
            .put(`/api/photo-owner/${ownerId}`)
            .send({ name: "Test Owner", email: "Owner@Example.com" })

          // Assert
          expect(response.status).toEqual(200)
          expect(response.body).toEqual({
            data: [
              expect.objectContaining({
                id: ownerId,
                name: "Test Owner",
                email: "owner@example.com",
              }),
            ],
          })
        })
      })
    })
  })
})
