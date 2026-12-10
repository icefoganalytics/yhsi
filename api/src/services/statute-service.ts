import dbLegacy from "@/db/db-client-legacy"
import { Statute } from "../models"

export class StatuteService {
  getAll() {
    return dbLegacy<Statute>("Statute").select(
      "id",
      "recognitionAuthority",
      "recognitionType",
      "description",
      "allStatute"
    )
  }
}
