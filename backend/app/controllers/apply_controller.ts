import { HttpContext } from '@adonisjs/core/http'
import { ApplyService } from '#services/ApplyService'

export default class ApplyController {
  async apply({ params, response }: HttpContext) {
    try {
      const { id } = params
      const result = await ApplyService.applyForJob(id)

      if (result.success) {
        return response.json({ success: true, message: 'Application submitted successfully' })
      } else {
        return response.status(400).json({ success: false, error: result.error })
      }
    } catch (error: any) {
      console.error('[ApplyController] apply error:', error)
      return response.status(500).json({ success: false, error: 'Failed to apply for job' })
    }
  }
}
