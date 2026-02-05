import OpenAI from 'openai'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const client = new OpenAI({
  apiKey: process.env.FIREWORKS_API_KEY,
  baseURL: 'https://api.fireworks.ai/inference/v1',
})

const EMBEDDING_MODEL = 'nomic-ai/nomic-embed-text-v1.5'
const VECTOR_DIM = 192

// Generates and stores pgvector embeddings via Fireworks nomic-embed-text
export class EmbeddingService {
  static async generateEmbedding(text: string): Promise<number[]> {
    console.log(`[EmbeddingService] Generating embedding for text (${text.length} chars)...`)
    console.log(`[EmbeddingService]   Text: ${text.slice(0, 100)}${text.length > 100 ? '...' : ''}`)

    const response = await client.embeddings.create({
      model: EMBEDDING_MODEL,
      input: text,
    })

    const embedding = response.data[0].embedding
    console.log(`[EmbeddingService] Embedding generated: ${embedding.length} dimensions`)
    return embedding
  }

  static async storeJobEmbedding(jobId: string, text: string): Promise<void> {
    const embedding = await this.generateEmbedding(text)
    const embeddingStr = `[${embedding.join(',')}]`

    await prisma.$executeRaw`
      UPDATE "Job"
      SET embedding = ${embeddingStr}::vector(192)
      WHERE id = ${jobId}
    `
  }

  static async storeProfileEmbedding(text: string): Promise<void> {
    const embedding = await this.generateEmbedding(text)
    const embeddingStr = `[${embedding.join(',')}]`

    await prisma.$executeRaw`
      UPDATE "Profile"
      SET embedding = ${embeddingStr}::vector(192)
      WHERE id = 'singleton'
    `
  }
}
