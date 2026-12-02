import { z } from 'zod'

export const defaultOfferDp = '50'
export const offerDpPattern = '(?:100(?:[.,]0{1,2})?|[0-9]{1,2}(?:[.,][0-9]{1,2})?)'
const offerDpSchema = z.string().trim().regex(new RegExp(`^${offerDpPattern}$`)).transform(value => value.replace(',', '.'))

export const offerContentSchema = z.object({
  recipient: z.string().trim().max(240),
  address: z.string().trim().max(1500),
  owner: z.string().trim().max(240),
  opening: z.string().trim().max(3500),
  closing: z.string().trim().max(3500),
  signer: z.string().trim().max(180),
  signerTitle: z.string().trim().max(180),
  dpPercent: offerDpSchema.default(defaultOfferDp),
})

export type OfferContent = z.infer<typeof offerContentSchema>

export const initialOffer: OfferContent = {
  recipient: '', address: '', owner: '', signer: '', signerTitle: 'Direktur Operasi', dpPercent: defaultOfferDp,
  opening: 'Sehubungan dengan kebutuhan pemeriksaan dan pengujian instalasi ketenagalistrikan, kami bermaksud mengajukan penawaran harga untuk pekerjaan berikut.',
  closing: 'Demikian surat penawaran ini kami sampaikan. Jika Perusahaan Bapak/Ibu berminat, kami siap melakukan pembicaraan lebih lanjut.\n\nAtas perhatian dan kerja samanya, kami ucapkan terima kasih.',
}

const percentFormat = new Intl.NumberFormat('id-ID', { style: 'percent', maximumFractionDigits: 2 })

export function offerPaymentTerms(value: string) {
  const parsed = offerDpSchema.safeParse(value)
  if (!parsed.success) return { dp: '—', balance: '—' }

  const [whole, fraction = ''] = parsed.data.split('.')
  const hundredths = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  return { dp: percentFormat.format(hundredths / 10_000), balance: percentFormat.format((10_000 - hundredths) / 10_000) }
}

const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const numberDate = new Intl.DateTimeFormat('en-GB', { month: 'numeric', year: 'numeric', timeZone: 'Asia/Jakarta' })

export function offerNumber(sequence: number, issuedAt: Date) {
  const parts = numberDate.formatToParts(issuedAt)
  const month = Number(parts.find(part => part.type === 'month')?.value)
  const year = parts.find(part => part.type === 'year')?.value
  return `${sequence}/11/PITM-BDG/${romans[month - 1]}/${year}`
}

export function offerTaxNote(ppn: string) {
  return ppn === '' ? 'Harga tersebut belum termasuk PPN.' : 'Harga tersebut sudah termasuk PPN.'
}
