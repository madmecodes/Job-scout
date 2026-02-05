import { HttpContext } from '@adonisjs/core/http'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default class ProfileController {
  async show({ response }: HttpContext) {
    try {
      const profile = await prisma.profile.findUnique({ where: { id: 'singleton' } })
      return response.json(profile || null)
    } catch (error) {
      console.error('[ProfileController] get error:', error)
      return response.status(500).json({ error: 'Failed to get profile' })
    }
  }

  async store({ request, response }: HttpContext) {
    try {
      const { name, email, skills, yearsExp, education, bio, resume } = request.all()

      const profile = await prisma.profile.upsert({
        where: { id: 'singleton' },
        update: { name, email, skills, yearsExp, education, bio, resume },
        create: { id: 'singleton', name, email, skills, yearsExp, education, bio, resume },
      })

      return response.json(profile)
    } catch (error) {
      console.error('[ProfileController] save error:', error)
      return response.status(500).json({ error: 'Failed to save profile' })
    }
  }
}
