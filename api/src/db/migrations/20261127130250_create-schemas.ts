import type { Knex } from "knex"

export async function up(knex: Knex): Promise<void> {
  await knex.raw("IF SCHEMA_ID(N'AirCrash') IS NULL EXEC(N'CREATE SCHEMA [AirCrash]')")
  await knex.raw("IF SCHEMA_ID(N'Boat') IS NULL EXEC(N'CREATE SCHEMA [Boat]')")
  await knex.raw("IF SCHEMA_ID(N'Burial') IS NULL EXEC(N'CREATE SCHEMA [Burial]')")
  await knex.raw(
    "IF SCHEMA_ID(N'InterpretiveSite') IS NULL EXEC(N'CREATE SCHEMA [InterpretiveSite]')"
  )
  await knex.raw("IF SCHEMA_ID(N'Person') IS NULL EXEC(N'CREATE SCHEMA [Person]')")
  await knex.raw("IF SCHEMA_ID(N'Place') IS NULL EXEC(N'CREATE SCHEMA [Place]')")
  await knex.raw("IF SCHEMA_ID(N'Security') IS NULL EXEC(N'CREATE SCHEMA [Security]')")
  await knex.raw("IF SCHEMA_ID(N'YHIS') IS NULL EXEC(N'CREATE SCHEMA [YHIS]')")
  await knex.raw("IF SCHEMA_ID(N'YRHP') IS NULL EXEC(N'CREATE SCHEMA [YRHP]')")
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw("DROP SCHEMA [YRHP]")
  await knex.raw("DROP SCHEMA [YHIS]")
  await knex.raw("DROP SCHEMA [Security]")
  await knex.raw("DROP SCHEMA [Place]")
  await knex.raw("DROP SCHEMA [Person]")
  await knex.raw("DROP SCHEMA [InterpretiveSite]")
  await knex.raw("DROP SCHEMA [Burial]")
  await knex.raw("DROP SCHEMA [Boat]")
  await knex.raw("DROP SCHEMA [AirCrash]")
}
