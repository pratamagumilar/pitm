import { z } from 'zod'

export const maxRabItems = 200
export const maxRabWorks = 30
export const rabStatusLabels = { DRAFT: 'Draf', ON_REVIEW: 'On Review', APPROVED: 'Disetujui', REJECTED: 'Ditolak', REVISION: 'Revisi' } as const

// ponytail: maintain one shared catalog in code; move it to a master table when users need to manage options.
export const services = {
  PENGUJIAN: 'Pemeriksaan dan Pengujian Instalasi',
  KOMISIONING: 'Komisioning Instalasi',
  AUDIT_ENERGI: 'Audit Energi Instalasi',
} as const

export const installations = {
  PLTD: 'Pembangkit Listrik Tenaga Diesel (PLTD)',
  PLTS: 'Pembangkit Listrik Tenaga Surya (PLTS)',
  PLTMH: 'Pembangkit Listrik Tenaga Air Skala Kecil dan Menengah (PLTMH)',
  PLTU: 'Pembangkit Listrik Tenaga Uap (PLTU)',
  PLTG: 'Pembangkit Listrik Tenaga Gas (PLTG)',
  PLTBM: 'Pembangkit Listrik Tenaga Biomassa (PLTBM)',
  PLTBG: 'Pembangkit Listrik Tenaga Biogas (PLTBG)',
  PLTB: 'Pembangkit Listrik Tenaga Bayu (PLTB)',
  BESS: 'Battery Energy Storage System (BESS)',
  GARDU_LUAR: 'Instalasi Gardu Distribusi Pasangan Luar',
  GARDU_DALAM: 'Instalasi Gardu Distribusi Pasangan Dalam',
  SKLTM: 'Instalasi Saluran Kabel Laut Tegangan Menengah (SKLTM)',
  SKTM: 'Instalasi Saluran Kabel Tegangan Menengah (SKTM)',
  SKUTM: 'Instalasi Saluran Kabel Udara Tegangan Menengah (SKUTM)',
  SUTM: 'Instalasi Saluran Kabel Tegangan Menengah (SUTM)',
  SKTR: 'Instalasi Saluran Kabel Tegangan Rendah (SKTR)',
  SUTR: 'Instalasi Saluran Udara Tegangan Rendah (SUTR)',
  SPLU: 'Instalasi Stasiun Pengisian Listrik Umum (SPLU)',
  PEMANFAATAN_TM: 'Instalasi Pemanfaatan Tenaga Listrik Tegangan Menengah',
  LAINNYA: 'Lainnya',
} as const

export const fixedVariableCosts = {
  IUPTLS: 'Biaya Pengurusan IUPTLS',
  SUKET_ESDM: 'Biaya Pengurusan Suket ESDM < 500 kW',
} as const

export const variableCosts = {
  ...fixedVariableCosts,
  TRANSPORT: 'Transportasi dan Akomodasi',
} as const

const serviceCode = z.enum(Object.keys(services) as (keyof typeof services)[])
const installationCode = z.enum(Object.keys(installations) as (keyof typeof installations)[])
const variableCode = z.enum(Object.keys(variableCosts) as (keyof typeof variableCosts)[])

const amounts = z.object({
  unit: z.string().trim().max(32),
  quantity: z.string().trim().regex(/^(?:\d{1,9}(?:[.,]\d{1,3})?)?$/).transform(value => value.replace(',', '.')),
  unitPrice: z.string().trim().regex(/^\d{0,15}$/),
})
const itemSchema = amounts.extend({ name: z.string().trim().max(200) })
const installationItem = itemSchema.extend({ code: installationCode })
const transportItem = itemSchema.extend({ remark: z.string().trim().max(200).default('') })

export const rabDraftSchema = z.object({
  title: z.string().trim().max(160),
  location: z.string().trim().max(160),
  notes: z.string().trim().max(2000),
  ppn: z.string().trim().regex(/^(?:100(?:[.,]0{1,2})?|\d{1,2}(?:[.,]\d{1,2})?)?$/).optional().transform(value => (value ?? '').replace(',', '.')),
  works: z.array(z.object({ code: serviceCode, name: z.string().max(200).optional(), items: z.array(installationItem).max(maxRabItems) })).max(maxRabWorks),
  nidi: z.array(installationItem).max(maxRabItems),
  variable: z.record(variableCode, amounts),
  transport: z.array(transportItem).max(maxRabItems).optional(),
  legacy: z.array(itemSchema).max(maxRabItems),
}).refine(draft => draft.legacy.length + draft.nidi.length
  // The first detail replaces the old fixed row, even in drafts already at the item limit.
  + Math.max(0, (draft.transport?.length ?? 0) - 1)
  + draft.works.reduce((total, work) => total + work.items.length, 0) <= maxRabItems)

export type RabDraftInput = z.input<typeof rabDraftSchema>
export type RabDraft = z.output<typeof rabDraftSchema>
export type RabAmounts = z.input<typeof amounts>
export type RabItemInput = z.input<typeof itemSchema>
export type RabTransportItem = z.output<typeof transportItem>
export type InstallationCode = z.infer<typeof installationCode>
export type ServiceCode = z.infer<typeof serviceCode>

export function emptyAmounts(): RabAmounts {
  return { unit: '', quantity: '', unitPrice: '' }
}

export function emptyRabDraft(): RabDraftInput & { transport: RabTransportItem[] } {
  return {
    title: '', location: '', notes: '', ppn: '', works: [], nidi: [], transport: [], legacy: [],
    variable: { IUPTLS: emptyAmounts(), SUKET_ESDM: emptyAmounts(), TRANSPORT: emptyAmounts() },
  }
}

export function rabTransportDetails(draft: Pick<RabDraft, 'transport' | 'variable'>): RabTransportItem[] {
  if (draft.transport?.length) return draft.transport
  const old = draft.variable.TRANSPORT
  return old.unit || old.quantity || old.unitPrice ? [{ ...old, name: variableCosts.TRANSPORT, remark: '' }] : []
}

const numberFormat = new Intl.NumberFormat('id-ID')
const decimalScale = BigInt(1000)

// ponytail: whole Rupiah prices and three decimal places of quantity are for draft preview only; revisit with the official RAB template.
export function rabSubtotal(items: RabAmounts[], empty = 'Rp 0') {
  const { thousandths, hasAmount } = subtotalThousandths(items)
  return hasAmount ? formatScaled(thousandths, 3) : empty
}

function subtotalThousandths(items: RabAmounts[]) {
  let thousandths = BigInt(0)
  let hasAmount = false
  for (const item of items) {
    const { quantity, unitPrice } = item
    if (!/^\d{1,9}(?:[.,]\d{1,3})?$/.test(quantity) || !/^\d{1,15}$/.test(unitPrice)) continue
    hasAmount = true
    const [whole = '', fraction = ''] = quantity.split(/[.,]/)
    thousandths += BigInt(whole + fraction.padEnd(3, '0')) * BigInt(unitPrice)
  }

  return { thousandths, hasAmount }
}

function formatScaled(value: bigint, digits: number) {
  const scale = BigInt(10) ** BigInt(digits)
  const fraction = String(value % scale).padStart(digits, '0').replace(/0+$/, '')
  return `Rp ${numberFormat.format(value / scale)}${fraction ? `,${fraction}` : ''}`
}

// ponytail: show exact fractional Rupiah until official rounding rules are agreed.
export function rabTaxSummary(items: RabAmounts[], ppn: string) {
  const { thousandths } = subtotalThousandths(items)
  if (!/^(?:100(?:[.,]0{1,2})?|\d{1,2}(?:[.,]\d{1,2})?)?$/.test(ppn)) return null
  const [whole = '0', fraction = ''] = (ppn || '0').split(/[.,]/)
  const rate = BigInt(whole) * BigInt(100) + BigInt(fraction.padEnd(2, '0'))
  const tax = thousandths * rate
  const total = thousandths * BigInt(10000) + tax
  return { tax: formatScaled(tax, 7), total: formatScaled(total, 7) }
}
