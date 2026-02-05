import { HttpContext } from '@adonisjs/core/http'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default class AnalysisController {
  async show({ params, response }: HttpContext) {
    try {
      const { jobId } = params
      const analysis = await prisma.analysisResult.findFirst({ where: { jobId } })
      if (!analysis) return response.status(404).json({ error: 'Analysis not found' })
      return response.json(analysis)
    } catch (error) {
      console.error('[AnalysisController] get error:', error)
      return response.status(500).json({ error: 'Failed to get analysis' })
    }
  }

  async showFieldMapping({ params, response }: HttpContext) {
    try {
      const { jobId } = params
      const mappings = await prisma.fieldMapping.findMany({
        where: { jobId },
        include: { formField: true },
      })
      return response.json(mappings)
    } catch (error) {
      console.error('[AnalysisController] getFieldMapping error:', error)
      return response.status(500).json({ error: 'Failed to get field mappings' })
    }
  }
}
