import { offerContentSchema, offerPaymentTerms, offerTaxNote } from '#shared/offer'
import { rabDraftSchema, rabSubtotal, rabTaxSummary, services, variableCosts, type RabAmounts, type RabItemInput } from '#shared/rab'
import type { H3Event } from 'h3'

function escapeHtml(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' })
const rupiah = new Intl.NumberFormat('id-ID')

export async function sendOfferPreview(event: H3Event, content: unknown, snapshot: unknown) {
  setResponseHeaders(event, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': "default-src 'none'; img-src data:; style-src 'unsafe-inline'; frame-ancestors 'self'; sandbox allow-same-origin",
    'Cache-Control': 'private, no-store',
  })
  return (await renderOffer(content, snapshot)).html
}

export async function renderOffer(input: unknown, snapshot: unknown, number?: string, issuedAt?: Date) {
  const content = offerContentSchema.parse(input)
  const fields = { ...content, ...offerPaymentTerms(content.dpPercent) }
  function field(key: keyof typeof fields, fallback = '') {
    return `<span data-offer-field="${key}" data-fallback="${fallback}">${escapeHtml(fields[key] || fallback)}</span>`
  }
  const rab = rabDraftSchema.parse(snapshot)
  const groups: { name: string, items: (RabItemInput & { details?: RabAmounts[] })[] }[] = [
    ...rab.works.map(work => ({ name: `Fixed Cost — ${work.name || services[work.code]}`, items: work.items })),
    { name: 'Variable Cost', items: [
      ...rab.nidi.map(item => ({ ...item, name: `Pengurusan NIDI — ${item.name || 'Lainnya'}` })),
      ...Object.entries(rab.variable).filter(([code, item]) => (code !== 'TRANSPORT' || !rab.transport?.length) && (item.unit || item.quantity || item.unitPrice))
        .map(([code, item]) => ({ ...item, name: variableCosts[code as keyof typeof variableCosts] })),
      ...(rab.transport?.length ? [{ name: variableCosts.TRANSPORT, unit: 'Ls', quantity: '1', unitPrice: '', details: rab.transport }] : []),
    ] },
    { name: 'Rincian RAB lama', items: rab.legacy },
  ]
  const groupRows = groups.filter(group => group.items.length > 0)
  const items = groupRows.flatMap(group => group.items.flatMap(item => item.details ?? [item]))
  const totals = rabTaxSummary(items, rab.ppn)
  const [header, footer, watermark] = await Promise.all(['header', 'footer', 'watermark'].map(name => useStorage('assets:server').getItemRaw<Buffer>(`offer/${name}.jpeg`)))
  const watermarkUrl = watermark ? `url(data:image/jpeg;base64,${Buffer.from(watermark).toString('base64')})` : 'none'
  const letterhead = header ? `<img alt="PITM" style="display:block;width:100%;height:auto" src="data:image/jpeg;base64,${Buffer.from(header).toString('base64')}">` : '<strong>PT Pemeriksa Instalasi Tegangan Menengah (PITM)</strong>'
  const contact = footer ? `<img alt="Kontak PT Pemeriksa Instalasi Tegangan Menengah" style="display:block;width:100%;height:auto" src="data:image/jpeg;base64,${Buffer.from(footer).toString('base64')}">` : ''
  const rows = groupRows.map(group => `<tr class="group"><th colspan="6" scope="rowgroup">${escapeHtml(group.name)}</th></tr>${group.items.map((item, index) => {
    // Sum details directly: their total can contain fractional Rupiah even if each price is whole.
    const amount = rabSubtotal(item.details ?? [item], '—')
    const price = item.details ? amount : item.unitPrice ? `Rp ${rupiah.format(BigInt(item.unitPrice))}` : '—'
    return `<tr><td>${index + 1}</td><td>${escapeHtml(item.name || '—')}</td><td>${escapeHtml(item.unit || '—')}</td><td class="amount">${escapeHtml(item.quantity.replace('.', ',') || '—')}</td><td class="amount">${price}</td><td class="amount">${amount}</td></tr>`
  }).join('')}`).join('')

  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Surat Penawaran Harga</title><style>
    * { box-sizing: border-box; } body { margin: 0 auto; max-width: 178mm; color: #202420; font: 10.5pt/1.48 Arial, sans-serif; overflow-wrap: anywhere; }
    @media screen { body { padding: 18px; } } @media print { body { max-width: none; } }
    p { margin: 0 0 10pt; } header { margin-bottom: 15pt; } header img, footer img { width: 100%; height: auto; display: block; }
    .meta { display: flex; justify-content: space-between; gap: 10pt; margin-bottom: 12pt; } .text { white-space: pre-wrap; }
    .preview { text-align: center; color: #41673e; font-size: 9pt; margin-bottom: 8pt; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 8.5pt; margin-bottom: 12pt; }
    th, td { border: 1px solid #8c9a89; padding: 4pt; vertical-align: top; text-align: left; }
    thead th { background: #426d34; color: white; white-space: nowrap; } thead { display: table-header-group; } tr { break-inside: avoid; }
    @media screen { .offer-table-scroll { overflow-x: auto; margin-bottom: 12pt; } table { min-width: 36rem; margin-bottom: 0; } }
    .group th { background: #eaf0e6; } .group { break-after: avoid; } .amount { text-align: right; }
    .signature { break-inside: avoid; margin-top: 10pt; } .signature-name { margin-top: 25pt; }
    .notes { min-height: 205mm; border-top: 1px solid #9fae9b; margin-top: 12pt; padding-top: 8pt; }
    @media screen { .notes { background: ${watermarkUrl} center 95mm / min(60%, 95mm) auto no-repeat; } }
    .notes h2 { font-size: inherit; font-style: italic; margin: 0 0 14pt; }
    .notes ol { margin: 0; padding-inline-start: 9mm; }
    .notes li { padding-inline-start: 3mm; margin-bottom: 5pt; }
    .notes ol ol { margin-top: 4pt; }
    footer { margin-top: 15pt; break-inside: avoid; }
    @media print {
      body::before { content: ''; position: fixed; inset: 0; z-index: -1; background: ${watermarkUrl} center / 85mm auto no-repeat; }
      .notes { break-before: page; border: 0; margin: 0; padding: 0; min-height: 220mm; }
    }
    @media screen and (max-width: 480px) { .meta { flex-direction: column; gap: 0; } th, td { padding: 3px; } }
    </style></head><body>
    ${number ? '' : '<p class="preview">PRATINJAU — BELUM TERBIT</p>'}
    ${number ? '' : `<header>${letterhead}</header>`}
    <div class="meta"><div><strong>Nomor</strong>: ${escapeHtml(number ?? '[Nomor surat saat terbit]')}<br><strong>Lampiran</strong>: —<br><strong>Perihal</strong>: Penawaran Harga</div><p>Bandung, ${issuedAt ? dateFormat.format(issuedAt) : '[Tanggal terbit]'}</p></div>
    <p class="text">Kepada Yth.<br><strong>${field('recipient', '—')}</strong><br>${field('address')}</p>
    <p>Dengan hormat,</p><p class="text">${field('opening')}</p>
    <p><strong>Pemilik Instalasi</strong>: ${field('owner', '—')}<br><strong>Lokasi Instalasi</strong>: ${escapeHtml(rab.location || '—')}${rab.title ? `<br><strong>Pekerjaan</strong>: ${escapeHtml(rab.title)}` : ''}</p>
    <div class="offer-table-scroll" tabindex="0" role="region" aria-label="Rincian penawaran"><table><colgroup><col style="width:6%"><col style="width:30%"><col style="width:19%"><col style="width:10%"><col style="width:17%"><col style="width:18%"></colgroup>
    <thead><tr><th>No.</th><th>Uraian Pekerjaan</th><th>Kapasitas / Satuan</th><th>Volume</th><th>Harga Satuan</th><th>Jumlah</th></tr></thead><tbody>
    ${rows || '<tr><td colspan="6">Tidak ada rincian biaya pada RAB sumber.</td></tr>'}
    <tr><th colspan="5" class="amount">Subtotal</th><td class="amount">${rabSubtotal(items)}</td></tr>
    <tr><th colspan="5" class="amount">PPN${rab.ppn !== '' ? ` (${escapeHtml(rab.ppn.replace('.', ','))}%)` : ''}</th><td class="amount">${totals?.tax}</td></tr>
    <tr class="group"><th colspan="5" class="amount">Jumlah Total</th><td class="amount"><strong>${totals?.total}</strong></td></tr></tbody></table></div>
    <p class="text">${field('closing')}</p>
    <div class="signature"><p>Hormat kami,</p><p class="signature-name text"><strong>${field('signer', '—')}</strong><br>${field('signerTitle')}</p></div>
    <section class="notes" aria-labelledby="offer-notes-title">
      <h2 id="offer-notes-title">Catatan:</h2>
      <ol>
        <li><strong>${offerTaxNote(rab.ppn)}</strong></li>
        <li>Mekanisme pembayaran pelaksanaan pekerjaan terbagi menjadi 2 (dua) termin, yaitu:
          <ol type="a"><li><em>Down Payment</em> (DP) sebesar ${field('dp')} dibayarkan setelah persyaratan administrasi dipenuhi dan diterbitkan SPK / PO.</li></ol>
        </li>
        <li>Pelunasan sebesar ${field('balance')} dibayarkan setelah pekerjaan selesai.</li>
        <li>Pemberi pekerjaan wajib menyediakan hal-hal yang dibutuhkan terkait persyaratan sesuai yang telah ditentukan dalam Permen ESDM No. 12 Tahun 2021 dan PP No. 5 Tahun 2021.</li>
        <li>Biaya tersebut hanya untuk satu kali pemeriksaan dan pengujian. Jika pemeriksaan dan pengujian harus diulang karena instalasi belum siap atau tidak memenuhi syarat untuk dioperasikan, biaya pemeriksaan dan pengujian ulang ditanggung pemilik instalasi.</li>
      </ol>
    </section>
    ${!number && contact ? `<footer>${contact}</footer>` : ''}
    </body></html>`

  return {
    html,
    headerTemplate: `<div style="width:100%;padding-top:5mm;text-align:center;font-size:12pt">${letterhead}</div>`,
    footerTemplate: `<div style="width:140mm;margin:0 auto;padding-bottom:6mm">${contact}</div>`,
  }
}
