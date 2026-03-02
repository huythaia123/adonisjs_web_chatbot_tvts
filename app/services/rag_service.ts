import Database from '@adonisjs/lucid/services/db'
import EmbeddingService from './embedding_service.js'
import { GoogleGenAI } from '@google/genai'

export default class RagService {
  private ai = new GoogleGenAI({})
  private embeddingService = new EmbeddingService()

  async answerQuestion(question: string) {
    // 1️⃣ Embed query
    const queryEmbedding = await this.embeddingService.embedQuery(question)
    // console.log(JSON.stringify(queryEmbedding))

    // 2️⃣ Vector search
    const results = await Database.rawQuery(
      `
      SELECT chunk_content
      FROM document_chunks
      ORDER BY chunk_embedding <-> ?
      LIMIT 5
    `,
      [JSON.stringify(queryEmbedding)]
    )

    const context = results.rows.map((r: any) => r.chunk_content).join('\n---\n')
    // console.log(context)

    // 3️⃣ Build RAG prompt
    const prompt = `
      Bạn là chatbot tư vấn tuyển sinh chính thức của trường đại học.

      Nguyên tắc:
      - Chỉ được trả lời dựa trên tài liệu cung cấp.
      - Nếu không có thông tin, hãy nói: "Thông tin này không có trong tài liệu chính thức."
      - Trả lời rõ ràng, dễ hiểu.

      TÀI LIỆU:
      ${context}

      CÂU HỎI:
      ${question}
    `

    // 4️⃣ Call Gemini
    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    })
    // console.log(response.text)

    return response.text
  }
}
