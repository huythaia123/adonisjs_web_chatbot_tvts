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
    return await db.transaction(async (trx) => {
      // Lấy 100 chunk chưa embed và lock chúng
      const chunks = await DocumentChunk.query({ client: trx })
        .whereNull('chunk_embedding')
        .orderBy('id', 'asc')
        .forUpdate()
        .skipLocked()
        .limit(100)

      if (!chunks.length) {
        session.flash('error', 'No chunks left to embed')
        return response.redirect().back()
      }

      // Lấy nội dung text để gửi đi embed
      const texts = chunks.map((chunk) => chunk.chunkContent)

      // Gọi service embed
      const embedContent = await this.googleGenaiService.embedDocuments(texts)
      // embedContent: (number[] | undefined)[] | undefined

      if (!embedContent || embedContent.length !== chunks.length) {
        throw new Error('Embedding service returned invalid result')
      }

      // NEED OPTIMIZATION =======================
      // NEED OPTIMIZATION =======================
      // NEED OPTIMIZATION =======================
      // update chunk embedding
      for (const [i, chunk] of chunks.entries()) {
        const vector = embedContent[i]

        if (!vector) continue // skip nếu API trả undefined

        chunk.useTransaction(trx)
        chunk.chunkEmbedding = vector
        await chunk.save()
      }
      // làm sau
      // NEED OPTIMIZATION =======================
      // NEED OPTIMIZATION =======================
      // NEED OPTIMIZATION =======================

      session.flash('success', `Embedded ${chunks.length} chunks`)
      return response.redirect().back()
    })
  }
}
