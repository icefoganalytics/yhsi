import type { Knex } from "knex"

export async function up(knex: Knex): Promise<void> {
  await knex.schema.withSchema("dbo").alterTable("Photo", (table) => {
    table.integer("MediaStorage").nullable().alter()
    table.integer("PhotoProjectId").nullable().alter()
  })
}

// Fails while any photo still has a null MediaStorage or PhotoProjectId.
export async function down(knex: Knex): Promise<void> {
  await knex.schema.withSchema("dbo").alterTable("Photo", (table) => {
    table.integer("MediaStorage").notNullable().alter()
    table.integer("PhotoProjectId").notNullable().alter()
  })
}
