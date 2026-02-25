import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'document_chunks'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      // info ==============
      table
        .integer('document_id')
        .notNullable()
        .unsigned()
        .references('documents.id')
        .onDelete('cascade')
      table.integer('chunk_index').notNullable().unsigned()
      table.text('chunk_content').notNullable()
      table.specificType('chunk_embedding', 'vector(768)')
      // ===================
      table.timestamps(true)
    })

    // Tạo HNSW index cho cosine search
    this.schema.raw(`
      CREATE INDEX document_chunks_embedding_hnsw_idx
      ON document_chunks
      USING hnsw (chunk_embedding vector_cosine_ops)
      WITH (m = 16, ef_construction = 64);
    `)
  }

  async down() {
    this.schema.raw(`DROP INDEX IF EXISTS document_chunks_embedding_hnsw_idx;`)
    this.schema.dropTable(this.tableName)
  }
}
