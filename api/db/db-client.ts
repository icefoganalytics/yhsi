import { Sequelize, Options } from "@sequelize/core"
import { MsSqlDialect } from "@sequelize/mssql"
import { isEmpty, isNil } from "lodash"

import {
  DB_HOST,
  DB_NAME,
  DB_PASS,
  DB_PORT,
  DB_TRUST_SERVER_CERTIFICATE,
  DB_USER,
  NODE_ENV,
} from "@/config"

if (isEmpty(DB_NAME)) throw new Error("database name is unset.")
if (isEmpty(DB_USER)) throw new Error("database username is unset.")
if (isEmpty(DB_PASS)) throw new Error("database password is unset.")
if (isEmpty(DB_HOST)) throw new Error("database host is unset.")
if (isNil(DB_PORT) || isNaN(DB_PORT)) throw new Error("database port is unset.")

// See https://sequelize.org/docs/v7/databases/mssql/
export const SEQUELIZE_CONFIG: Options<MsSqlDialect> = {
  dialect: MsSqlDialect,
  server: DB_HOST,
  port: DB_PORT,
  database: DB_NAME,
  // Matches the legacy Knex runtime connection, which production already uses.
  encrypt: false,
  authentication: {
    type: "default",
    options: {
      userName: DB_USER,
      password: DB_PASS,
    },
  },
  schema: "dbo", // default - explicit for clarity
  trustServerCertificate: DB_TRUST_SERVER_CERTIFICATE,
  logging: NODE_ENV === "development" ? console.log : false,
  define: {
    // Legacy YHSI tables use PascalCase columns without audit timestamps;
    // models map column names per attribute.
    timestamps: false,
  },
}

const db = new Sequelize(SEQUELIZE_CONFIG)

export default db
