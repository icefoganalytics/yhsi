import { Response } from "express"

import dbLegacy from "@/db/db-client-legacy"
import { type AuthorizationRequest } from "@/middleware/authorization-middleware"

import { buildDatabaseSort, PlaceService } from "../services"
import type User from "@/models/user"
import { NotFoundError } from "../utils/validation"
import { PlacePolicy, PlacePolicyScope } from "../policies"

const placeService = new PlaceService()

export function getPlace(req: AuthorizationRequest, res: Response) {
  const id = parseInt(req.params.id)
  const currentUser = req.currentUser as User

  return placeService
    .getById(id)
    .then(({ place, relationships }) => {
      const policy = new PlacePolicy(currentUser, place)
      if (policy.show()) {
        return res.json({
          data: place,
          relationships,
        })
      }

      return res.status(403).json({
        messages: [
          {
            variant: "error",
            text: "You are not authorized to access this content.",
          },
        ],
      })
    })
    .catch((error) => {
      if (error instanceof NotFoundError) {
        return res.status(404).send("Not found")
      }

      console.log("error", error)

      return res.status(422).json({
        messages: [{ variant: "error", text: error.message }],
      })
    })
}

export function searchPlaces(req: AuthorizationRequest, res: Response) {
  const { query, sortBy, sortDesc, page, itemsPerPage } = req.body
  const currentUser = req.currentUser as User
  const sort = buildDatabaseSort(sortBy, sortDesc)

  const skip = (page - 1) * itemsPerPage
  const take = itemsPerPage

  const allPlaces = dbLegacy("Place")
  const placePolicyScope = new PlacePolicyScope(allPlaces, currentUser)

  const permittedPlaces = placePolicyScope.resolve()

  return placeService
    .doSearch(permittedPlaces, query, sort, page, itemsPerPage, skip, take)
    .then((results) => {
      return res.json(results)
    })
    .catch((error) => {
      return res.status(422).json({
        messages: [{ variant: "error", text: error.message }],
      })
    })
}

export default {
  getPlace,
  searchPlaces,
}
