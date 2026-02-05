import { chromium } from 'playwright'

export interface ScrapedJob {
  title: string
  company: string
  description: string
  requiredSkills: string[]
  preferredSkills: string[]
  experience: string
  education: string
  responsibilities: string[]
}

// Scrapes job listing pages via Playwright using data-testid selectors
export class ScraperService {
  static async scrapeJobListing(url: string): Promise<ScrapedJob> {
    console.log(`[ScraperService] Starting scrape of: ${url}`)
    const browser = await chromium.launch({ headless: true })
    const page = await browser.newPage()

    console.log(`[ScraperService] Navigating to ${url}...`)
    await page.goto(url, { waitUntil: 'networkidle' })
    console.log(`[ScraperService] Page loaded`)

    const jobData = await page.evaluate(() => {
      console.log('[ScraperService] Extracting DOM elements...')
      return {
        title: (document.querySelector('[data-testid="job-title"]') as any)?.textContent?.trim() || '',
        company: (document.querySelector('[data-testid="job-company"]') as any)?.textContent?.trim() || '',
        description: (document.querySelector('[data-testid="job-description"]') as any)?.textContent?.trim() || '',
        requiredSkills: Array.from(document.querySelectorAll('[data-testid="required-skills"] [data-testid="skill-tag"]'))
          .map((el: any) => el.textContent?.trim() || '')
          .filter(Boolean),
        preferredSkills: Array.from(document.querySelectorAll('[data-testid="preferred-skills"] [data-testid="skill-tag"]'))
          .map((el: any) => el.textContent?.trim() || '')
          .filter(Boolean),
        experience: ((document.querySelector('[data-testid="job-experience"]') as any)?.textContent?.trim() || '').replace('Experience: ', ''),
        education: ((document.querySelector('[data-testid="job-education"]') as any)?.textContent?.trim() || '').replace('Education: ', ''),
        responsibilities: Array.from(document.querySelectorAll('[data-testid="responsibilities"] li'))
          .map((el: any) => el.textContent?.trim() || '')
          .filter(Boolean),
      }
    })

    console.log(`[ScraperService] Scraped data:`)
    console.log(`  - Title: ${jobData.title}`)
    console.log(`  - Company: ${jobData.company}`)
    console.log(`  - Required Skills: ${jobData.requiredSkills.join(', ')}`)
    console.log(`  - Preferred Skills: ${jobData.preferredSkills.join(', ')}`)
    console.log(`  - Experience: ${jobData.experience}`)
    console.log(`  - Education: ${jobData.education}`)

    await browser.close()
    return jobData
  }
}
