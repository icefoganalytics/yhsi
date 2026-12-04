import express, { Request, Response } from "express"

import dbLegacy from "@/db/db-client-legacy"

export const placeThemesRouter = express.Router()

placeThemesRouter.get("/", (_req: Request, res: Response) => {
  return dbLegacy("PlaceTheme")
    .select("id", "category", "type")
    .then((results) => {
      res.json({ data: results })
    })
    .catch((error) => {
      return res.status(422).json({
        messages: [{ variant: "error", text: error.message }],
      })
    })
})
