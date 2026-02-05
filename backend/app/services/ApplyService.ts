import { chromium } from 'playwright'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export class ApplyService {
  static async applyForJob(jobId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const job = await prisma.job.findUnique({
        where: { id: jobId },
        include: {
          mapping: { include: { formField: true } }
        }
      })

      if (!job) throw new Error('Job not found')
      if (job.appliedAt) throw new Error('Already applied to this job')

      const applyUrl = job.url.replace(/\/?$/, '/apply')

      // group mappings by field name for checkbox/radio multi-value support
      const fieldValues = new Map<string, string[]>()
      for (const m of job.mapping) {
        if (!m.mappedValue) continue
        const name = m.formField.name
        if (!fieldValues.has(name)) fieldValues.set(name, [])
        fieldValues.get(name)!.push(m.mappedValue)
      }

      const browser = await chromium.launch({ headless: false })
      const page = await browser.newPage()
      await page.goto(applyUrl, { waitUntil: 'domcontentloaded' })

      const normalizeUrl = (value: string): string => {
        const trimmed = value.trim()
        if (!trimmed) return trimmed
        if (/^https?:\/\//i.test(trimmed)) return trimmed
        return `https://${trimmed}`
      }

      for (const [name, values] of fieldValues) {
        const formField = job.mapping.find(m => m.formField.name === name)?.formField
        if (!formField) continue

        try {
          switch (formField.type) {
            case 'text':
            case 'email':
            case 'tel':
              await page.fill(`[name="${name}"]`, values[0])
              break
            case 'url':
              await page.fill(`[name="${name}"]`, normalizeUrl(values[0]))
              break
            case 'textarea':
              await page.fill(`[name="${name}"]`, values[0])
              break
            case 'select':
              await page.selectOption(`[name="${name}"]`, values[0])
              break
            case 'checkbox':
              for (const val of values) {
                await page.check(`input[name="${name}"][value="${val}"]`)
              }
              break
            case 'radio':
              await page.check(`input[name="${name}"][value="${values[0]}"]`)
              break
          }
        } catch (err) {
          console.error(`Failed to fill field ${name}:`, err)
          // Continue with other fields
        }
      }

      const getValidationErrors = async (): Promise<{ name: string; message: string }[]> => {
        return await page.evaluate(() => {
          const invalid = Array.from(document.querySelectorAll(':invalid')) as HTMLInputElement[]
          return invalid.map(el => ({
            name: el.getAttribute('name') || el.id || el.tagName,
            message: (el as HTMLInputElement).validationMessage || 'Invalid value'
          }))
        })
      }

      await page.click('button[type="submit"]')

      try {
        await page.waitForSelector('text=Application Submitted', { timeout: 15000 })
      } catch (err) {
        const validationErrors = await getValidationErrors()
        if (validationErrors.length > 0) {
          const message = validationErrors.map(e => `${e.name}: ${e.message}`).join('; ')
          throw new Error(`Form validation failed: ${message}`)
        }
        throw err
      }

      await browser.close()

      const appData: any = { jobId }
      for (const [name, values] of fieldValues) {
        if (name === 'firstName') appData.firstName = values[0]
        else if (name === 'lastName') appData.lastName = values[0]
        else if (name === 'email') appData.email = values[0]
        else if (name === 'phone') appData.phone = values[0]
        else if (name === 'linkedinUrl') appData.linkedinUrl = values[0]
        else if (name === 'githubUrl') appData.githubUrl = values[0]
        else if (name === 'yearsExperience') appData.yearsExperience = values[0]
        else if (name === 'educationLevel') appData.educationLevel = values[0]
        else if (name === 'skills') appData.skills = values
        else if (name === 'resume') appData.resume = values[0]
        else if (name === 'coverLetter') appData.coverLetter = values[0]
        else if (name === 'referralSource') appData.referralSource = values[0]
      }

      await prisma.application.create({ data: appData })

      await prisma.job.update({
        where: { id: jobId },
        data: { appliedAt: new Date() }
      })

      return { success: true }
    } catch (error: any) {
      console.error('[ApplyService] Error applying for job:', error)
      return { success: false, error: error.message }
    }
  }
}
