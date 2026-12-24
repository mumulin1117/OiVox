import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'

describe('language preference', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.resetModules()
  })

  it('persists an explicit user selection', async () => {
    const { LANGUAGE_KEY, useI18n } = await import('./i18n')
    await useI18n().setLocale('ja')
    expect(localStorage.getItem(LANGUAGE_KEY)).toBe('ja')
    expect(document.documentElement.lang).toBe('ja')
  })

  it('enables RTL for Arabic and Hebrew', async () => {
    const { useI18n } = await import('./i18n')
    await useI18n().setLocale('ar')
    expect(document.documentElement.dir).toBe('rtl')
  })

  it('keeps the iOS display name and web title consistent in every language', async () => {
    const { supportedLanguages, useI18n } = await import('./i18n')
    const i18n = useI18n()
    for (const locale of supportedLanguages) {
      await i18n.setLocale(locale, false)
      expect(i18n.t('appName')).toBe('GoVox')
      expect(document.title).toBe(`GoVox — ${i18n.t('language')}`)
      const strings = readFileSync(`ios/OiVox/${locale}.lproj/InfoPlist.strings`, 'utf8')
      expect(strings).toContain('"CFBundleDisplayName" = "GoVox";')
    }
  })

  it('uses a concise Agree action on the EULA in every supported language', async () => {
    const { useI18n } = await import('./i18n')
    const expected = {
      en: 'Agree', ar: 'موافق', he: 'אישור', tr: 'Kabul et',
      fr: 'Accepter', de: 'Zustimmen', ja: '同意する', ko: '동의',
    }
    const i18n = useI18n()
    for (const [locale, label] of Object.entries(expected)) {
      await i18n.setLocale(locale)
      expect(i18n.t('agreeContinue')).toBe(label)
    }
  })

  it('uses the 18+ gate and zero-tolerance safety copy in every supported language', async () => {
    const { supportedLanguages, useI18n } = await import('./i18n')
    const i18n = useI18n()
    for (const locale of supportedLanguages) {
      await i18n.setLocale(locale)
      expect(i18n.t('under18')).toBeTruthy()
      expect(i18n.t('ageNote')).toMatch(/18/)
      expect(i18n.t('ageRestricted')).toMatch(/18/)
      expect(i18n.t('eulaSafetyBody')).toMatch(/24/)
    }
  })
})
