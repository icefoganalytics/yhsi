import knex from "knex"

import { DB_CONFIG, KNEX_LOGGING, NODE_ENV } from "@/config"

const dbLegacy = knex(DB_CONFIG)

if (KNEX_LOGGING) {
  dbLegacy.on("query", (query) => {
    // Bindings can hold user data, so production logs only the SQL.
    if (NODE_ENV === "production") {
      console.log(`Executing: ${query.sql}`)
    } else {
      const safeBindings = (query.bindings || []).map((b: unknown) =>
        Buffer.isBuffer(b) ? `<Buffer ${b.length} bytes>` : b
      )
      console.log(`Executing (default): ${query.sql} ${JSON.stringify(safeBindings)}`)
    }
  })
}

export default dbLegacy
