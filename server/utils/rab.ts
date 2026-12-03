import { emptyRabDraft, fixedVariableCosts, installations, rabTransportDetails, services, type InstallationCode, type RabDraft, type RabDraftInput, type RabItemInput, type RabTransportItem, type ServiceCode } from '#shared/rab'
import { Prisma } from '../../generated/prisma/client'
import type { RabCostKind } from '../../generated/prisma/enums'

export function rabValues({ title, location, notes, ppn, works, nidi, variable, transport, legacy }: RabDraft) {
  function costRow(item: RabItemInput & { remark?: string }, kind: RabCostKind, workPosition: number | null, code: InstallationCode | null, position: number) {
    return {
      position, kind, workPosition, code,
      name: code && code !== 'LAINNYA' ? installations[code] : item.name,
      unit: item.unit,
      quantity: item.quantity ? new Prisma.Decimal(item.quantity) : null,
      unitPrice: item.unitPrice ? new Prisma.Decimal(item.unitPrice) : null,
      remark: item.remark || null,
    }
  }
  const items: ReturnType<typeof costRow>[] = []
  function add(item: RabItemInput & { remark?: string }, kind: RabCostKind, workPosition: number | null = null, code: InstallationCode | null = null) {
    items.push(costRow(item, kind, workPosition, code, items.length))
  }

  works.forEach((work, position) => {
    work.items.forEach(item => add(item, 'FIXED', position, item.code))
  })
  nidi.forEach(item => add(item, 'NIDI', null, item.code))
  for (const kind of Object.keys(fixedVariableCosts) as (keyof typeof fixedVariableCosts)[]) {
    const values = variable[kind]
    if (Object.values(values).some(value => value !== '')) add({ ...values, name: fixedVariableCosts[kind] }, kind)
  }
  rabTransportDetails({ variable, transport }).forEach(item => add(item, 'TRANSPORT'))
  legacy.forEach(item => add(item, 'LEGACY'))

  return {
    title, location, notes, ppn: ppn ? new Prisma.Decimal(ppn) : null, items,
    works: works.map(({ code }, position) => ({ code, position, name: services[code] })),
  }
}

export const draftDetail = {
  id: true, version: true, status: true, title: true, location: true, notes: true, ppn: true, legacyPpn: true,
  submissions: { where: { decision: { not: null } }, orderBy: { version: 'desc' }, take: 1,
    select: { decision: true, reason: true, decidedAt: true, reviewer: { select: { name: true } } } },
  works: { orderBy: { position: 'asc' }, select: { position: true, code: true, name: true } },
  items: { orderBy: { position: 'asc' }, select: {
    position: true, kind: true, workPosition: true, code: true, name: true, unit: true, quantity: true, unitPrice: true, remark: true,
  } },
} satisfies Prisma.RabDraftSelect

export function readRabDraft(id: string, creatorId: string) {
  return db().$transaction(tx => tx.rabDraft.findUnique({ where: { id, creatorId }, select: draftDetail }), {
    isolationLevel: 'RepeatableRead',
  })
}

export function serializeRabDraft(record: NonNullable<Awaited<ReturnType<typeof readRabDraft>>>) {
  const draft = emptyRabDraft()
  const works = new Map<number, RabDraftInput['works'][number]>()
  for (const row of record.works) {
    const work = { code: row.code as ServiceCode, name: row.name, items: [] }
    works.set(row.position, work)
    draft.works.push(work)
  }
  for (const row of record.items) {
    const amounts = { unit: row.unit, quantity: row.quantity?.toFixed() ?? '', unitPrice: row.unitPrice?.toFixed() ?? '' }
    const item = { ...amounts, name: row.name }
    switch (row.kind) {
      case 'FIXED':
        works.get(row.workPosition!)!.items.push({ ...item, code: row.code as InstallationCode })
        break
      case 'NIDI':
        draft.nidi.push({ ...item, code: row.code as InstallationCode })
        break
      case 'TRANSPORT':
        draft.transport.push({ ...item, remark: row.remark ?? '' })
        break
      case 'LEGACY':
        draft.legacy.push(item)
        break
      default:
        draft.variable[row.kind] = amounts
    }
  }
  return { ...draft, id: record.id, version: record.version, status: record.status, lastDecision: record.submissions[0] ?? null, title: record.title, location: record.location, notes: record.notes, ppn: record.ppn?.toFixed() ?? '', legacyPpn: record.legacyPpn?.toFixed() ?? '' }
}

export const draftSummary = {
  id: true,
  title: true,
  updatedAt: true,
  createdAt: true,
} satisfies Prisma.RabDraftSelect
