import express, { Request, Response } from "express"

import dbLegacy from "@/db/db-client-legacy"

export const communitiesRouter = express.Router()

communitiesRouter.get("/", (_req: Request, res: Response) => {
  return dbLegacy
    .select("id", "name")
    .from("community")
    .then((results) => {
      return res.json({ data: results })
    })
})
