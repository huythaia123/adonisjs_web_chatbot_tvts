import { GoogleGenAI } from '@google/genai'

export default class GoogleGenaiService {
  private ai = new GoogleGenAI({})

  // Normalize vì dùng vector 768 chiều
  static normalize(vec: number[]) {
    const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0))
    return vec.map((v) => v / norm)
  }

  // Embed DOCUMENTS
  async embedDocuments(docs: string[]) {
    const response = await this.ai.models.embedContent({
      model: 'gemini-embedding-001',
      contents: docs,
      config: { taskType: 'RETRIEVAL_DOCUMENT', outputDimensionality: 768 },
    })

    const embedContent = response.embeddings?.map(({ values }) => {
      if (values) return GoogleGenaiService.normalize(values)
      return null
    })

    return embedContent
  }
}

// // Embed QUERY
// async function embedQuery(query: string) {
//   const response = await ai.models.embedContent({
//     model: MODEL,
//     contents: query,
//     taskType: "RETRIEVAL_QUERY",
//     outputDimensionality: 768,
//   });

//   return normalize(response.embeddings[0].values);
// }

// async function main() {
//   const documents = [
//     "AdonisJS là một Node.js framework theo mô hình MVC.",
//     "Gemini Embeddings được dùng để xây dựng hệ thống RAG.",
//     "PostgreSQL là cơ sở dữ liệu quan hệ phổ biến."
//   ];

//   const userQuestion = "Gemini dùng để làm RAG như thế nào?";

//   const docEmbeddings = await embedDocuments(documents);
//   const queryEmbedding = await embedQuery(userQuestion);

//   const scores = docEmbeddings.map((docVec, index) => ({
//     document: documents[index],
//     score: cosineSimilarity(queryEmbedding, docVec) ?? 0,
//   }));

//   scores.sort((a, b) => b.score - a.score);

//   console.log("Top matched document:");
//   console.log(scores[0]);
// }

// main();
