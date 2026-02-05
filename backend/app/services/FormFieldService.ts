import { chromium } from 'playwright'

export interface ExtractedFormField {
  name: string
  label: string
  type: string       // text | email | tel | url | select | textarea | file | checkbox | radio
  placeholder: string
  options: string[]  // for select / checkbox / radio
  required: boolean
}

// Extracts form fields from apply pages via Playwright DOM evaluation
export class FormFieldService {
  static async extractFormFields(applyUrl: string): Promise<ExtractedFormField[]> {
    console.log(`[FormFieldService] Extracting form fields from: ${applyUrl}`)
    const browser = await chromium.launch({ headless: true })
    const page = await browser.newPage()

    console.log(`[FormFieldService] Navigating to ${applyUrl}...`)
    await page.goto(applyUrl, { waitUntil: 'networkidle' })
    console.log(`[FormFieldService] Page loaded`)

    const fields = await page.evaluate(() => {
      const results: Array<{
        name: string
        label: string
        type: string
        placeholder: string
        options: string[]
        required: boolean
      }> = []

      const elements = document.querySelectorAll('input, select, textarea')

      elements.forEach((el) => {
        const name = el.getAttribute('name') || ''
        if (!name) return

        if (el.getAttribute('type') === 'radio') return

        // resolve label via for-attribute, parent label, or fallback to name
        let label = ''
        const id = el.getAttribute('id')
        if (id) {
          const labelEl = document.querySelector(`label[for="${id}"]`)
          if (labelEl) label = labelEl.textContent?.trim() || ''
        }
        if (!label) {
          const parentLabel = el.closest('label')
          if (parentLabel) label = parentLabel.textContent?.trim() || ''
        }
        if (!label) label = name

        let type = 'text'
        if (el.tagName === 'SELECT') type = 'select'
        else if (el.tagName === 'TEXTAREA') type = 'textarea'
        else type = el.getAttribute('type') || 'text'

        const options: string[] = []
        if (el.tagName === 'SELECT') {
          el.querySelectorAll('option').forEach((opt) => {
            if (opt.value) options.push(opt.value)
          })
        }

        results.push({
          name,
          label,
          type,
          placeholder: el.getAttribute('placeholder') || '',
          options,
          required: el.hasAttribute('required'),
        })
      })

      // group radio buttons by name into single entries
      const radios = document.querySelectorAll('input[type="radio"]')
      const radioGroups = new Map<string, { label: string; options: string[]; required: boolean }>()

      radios.forEach((radio) => {
        const name = radio.getAttribute('name') || ''
        if (!name) return

        const value = radio.getAttribute('value') || ''

        if (!radioGroups.has(name)) {
          let groupLabel = name
          const parent = radio.closest('div')
          if (parent) {
            const labelEl = parent.querySelector('label:not(:has(input))')
            if (labelEl) groupLabel = labelEl.textContent?.trim() || name
          }
          radioGroups.set(name, { label: groupLabel, options: [], required: radio.hasAttribute('required') })
        }

        radioGroups.get(name)!.options.push(value)
      })

      radioGroups.forEach((group, name) => {
        results.push({
          name,
          label: group.label,
          type: 'radio',
          placeholder: '',
          options: group.options,
          required: group.required,
        })
      })

      return results
    })

    console.log(`[FormFieldService] Extracted ${fields.length} form fields:`)
    fields.forEach((f, i) => {
      console.log(`  [${i + 1}] name="${f.name}", type="${f.type}", label="${f.label}", required=${f.required}${f.options.length ? `, options=[${f.options.join(', ')}]` : ''}`)
    })

    await browser.close()

    return fields
  }
}
