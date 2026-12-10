import { QueryTypes } from "@sequelize/core"
import { isNil } from "lodash"

import { DB_NAME } from "@/config"
import { logger } from "@/utils/logger"
import db from "@/db/db-client"

type TableMetadata = {
  qualifiedTableName: string
  hasConstraints: boolean
  hasIdentityColumn: boolean
}

// Reference data loaded by api/src/db/seeds/test; the code refers to these rows by id.
const PRESERVED_TABLES = [
  "[dbo].[knex_migrations]",
  "[dbo].[knex_migrations_lock]",
  "[Security].[SiteAccessType]",
]

async function loadTableMetadata(): Promise<TableMetadata[]> {
  const query = /* sql */ `
    SELECT
      QUOTENAME(SCHEMA_NAME(tables.schema_id)) + '.' + QUOTENAME(tables.name) AS "qualifiedTableName",
      CAST(
        CASE
          WHEN EXISTS (
            SELECT
              1
            FROM
              sys.foreign_keys
            WHERE
              parent_object_id = tables.object_id
          )
          OR EXISTS (
            SELECT
              1
            FROM
              sys.check_constraints
            WHERE
              parent_object_id = tables.object_id
          ) THEN 1
          ELSE 0
        END AS bit
      ) AS "hasConstraints",
      CAST(
        CASE
          WHEN EXISTS (
            SELECT
              1
            FROM
              sys.identity_columns
            WHERE
              object_id = tables.object_id
          ) THEN 1
          ELSE 0
        END AS bit
      ) AS "hasIdentityColumn"
    FROM
      sys.tables AS tables
    WHERE
      tables.is_ms_shipped = 0
  `

  const tableMetadata = await db.query<TableMetadata>(query, { type: QueryTypes.SELECT })
  return tableMetadata.filter(
    ({ qualifiedTableName }) => !PRESERVED_TABLES.includes(qualifiedTableName)
  )
}

async function buildCleanDatabaseQuery() {
  const tableMetadata = await loadTableMetadata()
  const tableNames = tableMetadata.map(({ qualifiedTableName }) => qualifiedTableName)
  const tableNamesWithConstraints = tableMetadata
    .filter((table) => table.hasConstraints)
    .map(({ qualifiedTableName }) => qualifiedTableName)
  const tableNamesWithIdentityColumn = tableMetadata
    .filter((table) => table.hasIdentityColumn)
    .map(({ qualifiedTableName }) => qualifiedTableName)
  const disableAllConstraintsQuery = tableNamesWithConstraints
    .map((tableName) => /* sql */ `ALTER TABLE ${tableName} NOCHECK CONSTRAINT ALL;`)
    .join("\n")
  const deleteAllInAllTablesQuery = tableNames
    .map(
      (tableName) => /* sql */ `
        -- Avoid DELETE statement overhead on empty tables.
        IF EXISTS (
          SELECT
            1
          FROM
            ${tableName}
        )
        DELETE FROM ${tableName}
        WHERE
          1 = 1;
      `
    )
    .join("\n")
  const resetIdentityColumnsQuery = tableNamesWithIdentityColumn
    .map(
      (tableName) => /* sql */ `
        IF IDENT_CURRENT('${tableName}') <> 0 DBCC CHECKIDENT ('${tableName}', RESEED, 0);
      `
    )
    .join("\n")
  const enableAllConstraintsQuery = tableNamesWithConstraints
    .map((tableName) => /* sql */ `ALTER TABLE ${tableName} CHECK CONSTRAINT ALL;`)
    .join("\n")
  const cleanupQuery = [
    disableAllConstraintsQuery,
    deleteAllInAllTablesQuery,
    resetIdentityColumnsQuery,
    enableAllConstraintsQuery,
  ].join("\n")
  return cleanupQuery
}

let cleanDatabaseQuery: string | null = null

export async function cleanDatabase() {
  // Tests share the development env file, so refuse to wipe anything but a dedicated test database.
  if (!DB_NAME.endsWith("_test")) {
    throw new Error(
      `Refusing to clean database "${DB_NAME}": test database names must end in "_test".`
    )
  }

  try {
    if (isNil(cleanDatabaseQuery)) {
      cleanDatabaseQuery = await buildCleanDatabaseQuery()
    }

    await db.query(cleanDatabaseQuery, { raw: true })
  } catch (error) {
    logger.error(`Error cleaning database: ${error}`, { error })
    throw error
  }
}

export default cleanDatabase
