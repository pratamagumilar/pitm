import { existsSync } from 'node:fs'
import puppeteer, { type Browser } from 'puppeteer-core'

let browserPromise: Promise<Browser> | undefined

async function launchBrowser() {
  const configured = process.env.PITM_CHROME_EXECUTABLE
  const macChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  if (configured || (process.platform === 'darwin' && existsSync(macChrome))) {
    return puppeteer.launch({ executablePath: configured || macChrome, headless: true, timeout: 15_000 })
  }
  const { default: chromium } = await import('@sparticuz/chromium')
  return puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: 'shell', timeout: 15_000 })
}

// ponytail: reuse one browser per process; add a render worker only when volume requires it.
export async function offerBrowser() {
  browserPromise ??= launchBrowser().then(browser => {
    browser.once('disconnected', () => { browserPromise = undefined })
    return browser
  }).catch((error: unknown) => {
    browserPromise = undefined
    throw error
  })
  return browserPromise
}

export async function renderOfferPdf(browser: Browser, { html, headerTemplate, footerTemplate }: Awaited<ReturnType<typeof renderOffer>>) {
  const page = await browser.newPage()
  try {
    await page.setJavaScriptEnabled(false)
    await page.setOfflineMode(true)
    await page.setContent(html, { waitUntil: 'load', timeout: 8000 })
    const pdf = await page.pdf({
      format: 'A4', printBackground: true, timeout: 8000,
      displayHeaderFooter: true, headerTemplate, footerTemplate,
      margin: { top: '45mm', right: '24mm', bottom: '28mm', left: '24mm' },
    })
    if (!pdf.length || pdf.length > 4_000_000) throw new Error('PDF kosong atau melebihi batas ukuran.')
    return new Uint8Array(pdf)
  } finally {
    await page.close()
  }
}
