import { DateTime } from 'luxon'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import DocumentChunk from './document_chunk.js'

export default class Document extends BaseModel {
  public serializeExtras = true

  @column({ isPrimary: true })
  declare id: number

  // relationship
  @hasMany(() => DocumentChunk)
  declare chunks: HasMany<typeof DocumentChunk>

  // info
  @column()
  declare name: string

  @column()
  declare path: string

  // timestamps
  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
