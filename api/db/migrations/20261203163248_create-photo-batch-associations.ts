import type { Knex } from "knex"

export async function up(knex: Knex): Promise<void> {
  if (!(await knex.schema.withSchema("dbo").hasTable("PhotoBatchAssociation"))) {
    await knex.schema.withSchema("dbo").createTable("PhotoBatchAssociation", (table) => {
      table.increments("Id", { primaryKey: false })
      table.integer("PhotoBatchId").notNullable()
      table.string("RecordType", 50).notNullable()
      table.string("RecordId", 50).notNullable()
      table.primary(["Id"], { constraintName: "PK_PhotoBatchAssociation" })
      table
        .foreign("PhotoBatchId", "FK_PhotoBatchAssociation_PhotoBatch")
        .references("Id")
        .inTable("dbo.PhotoBatch")
        .onDelete("CASCADE")
      // useConstraint avoids Knex's filtered unique index, which breaks DML from QUOTED_IDENTIFIER OFF sessions.
      table.unique(["PhotoBatchId", "RecordType", "RecordId"], {
        indexName: "UQ_PhotoBatchAssociation_Record",
        useConstraint: true,
      })
    })
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.withSchema("dbo").dropTable("PhotoBatchAssociation")
}
