import { HttpContext } from '@adonisjs/core/http'
import { PrismaClient } from '@prisma/client'
import { v4 as uuidv4 } from 'uuid'
import { scrapeQueue } from '#queues/index'

const prisma = new PrismaClient()

export default class JobsController {
  async scrape({ request, response }: HttpContext) {
    try {
      const { url } = request.all()
      if (!url) return response.status(400).json({ error: 'URL is required' })

      const job = await prisma.job.create({
        data: { url, status: 'pending' },
      })

      await scrapeQueue.add('scrape-and-analyze', { jobId: job.id, url }, {
        jobId: uuidv4(),
      })

      return response.json({ id: job.id, status: 'queued' })
    } catch (error) {
      console.error('[JobsController] scrape error:', error)
      return response.status(500).json({ error: 'Failed to enqueue scrape job' })
    }
  }

  async index({ response }: HttpContext) {
    try {
      const jobs = await prisma.job.findMany({
        orderBy: { scrapedAt: 'desc' },
        include: { analysis: true },
      })
      return response.json(jobs)
    } catch (error) {
      console.error('[JobsController] list error:', error)
      return response.status(500).json({ error: 'Failed to list jobs' })
    }
  }

  async show({ params, response }: HttpContext) {
    try {
      const { id } = params
      const job = await prisma.job.findUnique({
        where: { id },
        include: { formFields: true, analysis: true, mapping: true },
      })
      if (!job) return response.status(404).json({ error: 'Job not found' })
      return response.json(job)
    } catch (error) {
      console.error('[JobsController] get error:', error)
      return response.status(500).json({ error: 'Failed to get job' })
    }
  }
}
