import type { Knex } from "knex"

export async function up(knex: Knex): Promise<void> {
  await knex.schema.withSchema("dbo").alterTable("Photo", (table) => {
    table.integer("CommunityId").nullable().alter()
    table.integer("OriginalMediaId").nullable().alter()
    table.integer("Program").nullable().alter()
  })
}

// Fails while any photo still has a null CommunityId, OriginalMediaId, or Program.
export async function down(knex: Knex): Promise<void> {
  await knex.schema.withSchema("dbo").alterTable("Photo", (table) => {
    table.integer("CommunityId").notNullable().alter()
    table.integer("OriginalMediaId").notNullable().alter()
    table.integer("Program").notNullable().alter()
  })
}
