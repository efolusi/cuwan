import { describe, expect, it } from 'vitest'
import { rememberLanguage } from './language-memory'

describe('the language a reader opened', () => {
  it('is stored in the lang cookie for a year, for the whole site', () => {
    const page = { cookie: '' }
    rememberLanguage(page, 'en')
    expect(page.cookie).toBe('lang=en; Path=/; Max-Age=31536000; SameSite=Lax; Secure')
  })

  it('replaces the other language', () => {
    const page = { cookie: 'theme=dark; lang=id' }
    rememberLanguage(page, 'en')
    expect(page.cookie).toMatch(/^lang=en;/)
  })

  it('is not written again when the cookie already holds it', () => {
    let writes = 0
    const page = {
      get cookie() {
        return 'theme=dark; lang=id'
      },
      set cookie(_value: string) {
        writes++
      },
    }
    rememberLanguage(page, 'id')
    expect(writes).toBe(0)
  })
})
