import { Queue, Worker } from 'bullmq'
import Redis from 'ioredis'
import { PrismaClient } from '@prisma/client'
import { ScraperService } from '../services/ScraperService.js'
import { FormFieldService } from '../services/FormFieldService.js'
import { EmbeddingService } from '../services/EmbeddingService.js'
import { SimilarityService } from '../services/SimilarityService.js'
import { AIAnalysisService } from '../services/AIAnalysisService.js'
import { FieldMappingService } from '../services/FieldMappingService.js'

const prisma = new PrismaClient()

const redisConnection = {
  connection: new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
  }),
}

export const scrapeQueue = new Queue('scrape-jobs', redisConnection)

// Orchestrates scrape -> extract -> embed -> analyze -> map pipeline per job
export function initWorker() {
  const worker = new Worker(
    'scrape-jobs',
    async (job) => {
      const { jobId, url } = job.data

      await prisma.job.update({ where: { id: jobId }, data: { status: 'scraping' } })

      try {
        console.log(`[Worker] Step 1 -- Scraping job listing: ${url}`)
        const jobData = await ScraperService.scrapeJobListing(url)

        await prisma.job.update({
          where: { id: jobId },
          data: { ...jobData, status: 'analyzing' },
        })

        const applyUrl = url.replace(/\/?$/, '/apply')
        console.log(`[Worker] Step 2 -- Extracting form fields via CDP: ${applyUrl}`)
        const formFields = await FormFieldService.extractFormFields(applyUrl)

        for (const field of formFields) {
          await prisma.formField.create({
            data: {
              jobId,
              name: field.name,
              label: field.label,
              type: field.type,
              placeholder: field.placeholder,
              options: field.options,
              required: field.required,
            },
          })
        }

        console.log('[Worker] Step 3 -- Generating embeddings (Fireworks nomic-embed-text)...')
        const jobText = [
          jobData.title,
          jobData.company,
          jobData.description,
          `Required: ${jobData.requiredSkills.join(', ')}`,
          `Preferred: ${jobData.preferredSkills.join(', ')}`,
        ].join('. ')

        console.log(`[Worker] Storing job embedding for job ${jobId}...`)
        await EmbeddingService.storeJobEmbedding(jobId, jobText)
        console.log(`[Worker] Job embedding stored`)

        const profile = await prisma.profile.findUnique({ where: { id: 'singleton' } })
        console.log(`[Worker] Profile found: ${profile ? profile.name : 'none'}`)

        if (profile) {
          const profileText =
            profile.resume ||
            [
              profile.name,
              `Skills: ${profile.skills.join(', ')}`,
              `${profile.yearsExp} years experience`,
              `Education: ${profile.education}`,
              profile.bio,
            ].join('. ')

          console.log(
            `[Worker] Storing profile embedding (using ${profile.resume ? 'full resume' : 'profile fields'})...`
          )
          await EmbeddingService.storeProfileEmbedding(profileText)
          console.log(`[Worker] Profile embedding stored`)

          console.log(`[Worker] Computing cosine similarity...`)
          const similarity = await SimilarityService.computeSimilarity(jobId)
          console.log(`[Worker] pgvector cosine similarity: ${similarity.toFixed(3)}`)
        }

        console.log('[Worker] Step 4 -- Running AI scoring (Deepseek)...')
        if (profile) {
          console.log('[Worker] Calling Deepseek for job match analysis...')
          const scores = await AIAnalysisService.analyzeMatch(
            {
              name: profile.name,
              skills: profile.skills,
              yearsExp: profile.yearsExp,
              education: profile.education,
              bio: profile.bio,
              resume: profile.resume,
            },
            jobData
          )
          console.log(
            `[Worker] AI scores received: overall=${scores.overallScore}/10, skillMatch=${scores.skillMatch}/10`
          )

          console.log('[Worker] Saving analysis result to DB...')
          await prisma.analysisResult.create({
            data: { jobId, ...scores },
          })
          console.log('[Worker] Analysis result saved')
        }

        console.log('[Worker] Step 5 -- Mapping profile to form fields...')
        if (profile) {
          console.log(
            `[Worker] Calling Deepseek to map profile to ${formFields.length} form fields...`
          )
          const mappings = await FieldMappingService.mapProfileToFields(
            {
              name: profile.name,
              email: profile.email,
              skills: profile.skills,
              yearsExp: profile.yearsExp,
              education: profile.education,
              bio: profile.bio,
              resume: profile.resume,
            },
            formFields
          )
          console.log(`[Worker] Field mappings received: ${mappings.length} fields mapped`)

          console.log('[Worker] Saving field mappings to DB...')
          for (const mapping of mappings) {
            const formField = await prisma.formField.findFirst({
              where: { jobId, name: mapping.formFieldName },
            })
            if (formField) {
              await prisma.fieldMapping.create({
                data: {
                  jobId,
                  formFieldId: formField.id,
                  mappedValue: mapping.mappedValue,
                  confidence: mapping.confidence,
                  reasoning: mapping.reasoning,
                },
              })
            }
          }
          console.log('[Worker] Field mappings saved')
        }

        await prisma.job.update({ where: { id: jobId }, data: { status: 'done' } })
        console.log(`[Worker] Job ${jobId} complete`)
      } catch (error) {
        console.error(`[Worker] Error processing job ${jobId}:`, error)
        await prisma.job.update({
          where: { id: jobId },
          data: {
            status: 'error',
            errorMessage: error instanceof Error ? error.message : 'Unknown error',
          },
        })
        throw error
      }
    },
    {
      ...redisConnection,
      concurrency: 1,
    }
  )

  worker.on('completed', (job) => console.log(`[BullMQ] Job ${job.id} completed`))
  worker.on('failed', (job, err) => console.error(`[BullMQ] Job ${job?.id} failed:`, err.message))

  return worker
}
