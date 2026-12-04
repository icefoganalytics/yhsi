import express, { Request, Response } from "express"

import dbLegacy from "@/db/db-client-legacy"

export const ntsMapSheetsRouter = express.Router()

// eslint-disable-next-line @typescript-eslint/no-unused-vars
ntsMapSheetsRouter.get("/", (req: Request, res: Response) => {
  return dbLegacy
    .select("Map50k as name")
    .from("YHIS.MapSheetLookup")
    .distinct()
    .then((results) => {
      return res.json({ data: results })
    })
})
