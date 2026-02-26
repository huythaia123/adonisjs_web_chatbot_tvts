import Document from '#models/document'
import DocumentChunk from '#models/document_chunk'
import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters'
import { readFileSync } from 'node:fs'
import db from '@adonisjs/lucid/services/db'
import GoogleGenaiService from '#services/google_genai_service'

export default class DocumentChunksController {
  private googleGenaiService = new GoogleGenaiService()

  async chunks({ params, session, response }: HttpContext) {
    const document = await Document.findOrFail(params.id)
    const docFilePath = app.makePath('storage', document.path)
    const docFileContent = readFileSync(docFilePath, 'utf-8')
    const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 700, chunkOverlap: 120 })
    const chunks = await splitter.createDocuments([docFileContent])

    // countTokens sẽ trả về tổng số token cho toàn bộ đoạn văn bản, không trả riêng lẻ cho từng đoạn
    // const countTokens = await this.embeddingService.countTokens({
    //   contents: chunks.map((item) => item.pageContent),
    //   model: 'gemini-embedding-001',
    // })

    // if (chunks.length > 0) document.chunkLength = chunks.length
    // if (countTokens.totalTokens) document.countTokens = countTokens.totalTokens

    await document.related('chunks').createMany(
      chunks.map(({ pageContent }, idx) => {
        // có thể thêm metadata
        return { chunkContent: pageContent, chunkIndex: idx }
      })
    )

    session.flash('success', 'Chunhing oke.')
    return response.redirect().back()
  }

  async embedding({ session, response }: HttpContext) {
    // ===============================
    // STEP 1: LOCK & GET CHUNKS
    // ===============================

    // const chunks = await db.transaction(async (trx) => {
    //   const rows = await DocumentChunk.query({ client: trx })
    //     .whereNull('chunk_embedding')
    //     .orderBy('id', 'asc')
    //     .forUpdate()
    //     .skipLocked()
    //     .limit(100)
    //   return rows
    // })

    const chunks = await DocumentChunk.query()
      .whereNull('chunk_embedding')
      .orderBy('id', 'asc')
      .forUpdate()
      .skipLocked()
      .limit(100)

    if (!chunks.length) {
      session.flash('error', 'No chunks left to embed')
      return response.redirect().back()
    }

    // ===============================
    // STEP 2: CALL EMBEDDING API
    // (NO TRANSACTION HERE)
    // ===============================

    const texts = chunks.map((c) => c.chunkContent)

    const embeddings = await this.googleGenaiService.embedDocuments(texts)

    if (!embeddings || embeddings.length !== chunks.length) {
      throw new Error('Embedding service returned invalid result')
    }

    // ===============================
    // STEP 3: BULK UPDATE (1 QUERY)
    // ===============================

    const updates = chunks.map((chunk, i) => ({ id: chunk.id, vector: embeddings[i] }))
    const valuesSql = updates.map(() => '(?::int, ?::text)').join(', ')
    const bindings = updates.flatMap((u) => [u.id, `[${u?.vector?.join(',')}]`])

    await db.rawQuery(
      `
      UPDATE document_chunks AS dc
      SET chunk_embedding = v.embedding::vector
      FROM (
        VALUES ${valuesSql}
      ) AS v(id, embedding)
      WHERE dc.id = v.id
      `,
      bindings
    )

    session.flash('success', `Embedded ${chunks.length} chunks`)
    return response.redirect().back()
  }
}
