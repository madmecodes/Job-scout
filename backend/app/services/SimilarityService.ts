import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Cosine similarity queries via pgvector (<=> operator, 1 - distance)
export class SimilarityService {
  static async computeSimilarity(jobId: string): Promise<number> {
    console.log(`[SimilarityService] Computing similarity for job ${jobId}...`)

    const check = await prisma.$queryRaw<Array<{ job_has: boolean; profile_has: boolean }>>`
      SELECT
        (SELECT embedding IS NOT NULL FROM "Job" WHERE id = ${jobId}) as job_has,
        (SELECT embedding IS NOT NULL FROM "Profile" WHERE id = 'singleton') as profile_has
    `
    console.log(`[SimilarityService] Job embedding exists: ${check[0]?.job_has}, Profile embedding exists: ${check[0]?.profile_has}`)

    if (!check[0]?.job_has || !check[0]?.profile_has) {
      console.log(`[SimilarityService] Missing embeddings for job ${jobId}`)
      return 0
    }

    const result = await prisma.$queryRaw<Array<{ similarity: number }>>`
      SELECT 1 - (
        "Job".embedding <=> (
          SELECT embedding FROM "Profile" WHERE id = 'singleton'
        )
      ) AS similarity
      FROM "Job"
      WHERE "Job".id = ${jobId}
        AND "Job".embedding IS NOT NULL
    `

    const similarity = Number(result[0]?.similarity ?? 0)
    console.log(`[SimilarityService] Similarity computed: ${similarity.toFixed(4)}`)
    return similarity
  }

  static async rankJobs(): Promise<Array<{ jobId: string; similarity: number }>> {
    const results = await prisma.$queryRaw<Array<{ id: string; similarity: number }>>`
      SELECT
        "Job".id,
        1 - (
          "Job".embedding <=> (
            SELECT embedding FROM "Profile" WHERE id = 'singleton'
          )
        ) AS similarity
      FROM "Job"
      WHERE "Job".embedding IS NOT NULL
        AND (SELECT embedding FROM "Profile" WHERE id = 'singleton') IS NOT NULL
      ORDER BY similarity DESC
    `
    return results.map((r) => ({ jobId: r.id, similarity: Number(r.similarity) }))
  }
}
