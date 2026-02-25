import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Document from './document.js'

export default class DocumentChunk extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  // relationship
  @column()
  declare documentId: number

  @belongsTo(() => Document)
  declare document: BelongsTo<typeof Document>

  // info
  @column()
  declare chunkIndex: number

  @column()
  declare chunkContent: string

  @column({
    prepare: (value: number[] | null) => JSON.stringify(value),
    serialize: () => null,
  })
  declare chunkEmbedding: number[] | null // vector(768)

  // timestamps
  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
