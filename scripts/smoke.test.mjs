import 'dotenv/config'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import test from 'node:test'
import { db } from '../server/utils/db.ts'
import { makePasswordHash } from '../server/utils/password.ts'
import { emptyRabDraft, rabDraftSchema, rabSubtotal, rabTaxSummary, rabTransportDetails } from '../shared/rab.ts'
import { initialOffer, offerContentSchema, offerNumber, offerPaymentTerms, offerTaxNote } from '../shared/offer.ts'

test('login, draf RAB, pengajuan ulang, dan keputusan bersamaan', async (t) => {
  const base = new URL(process.env.PITM_TEST_URL || 'http://127.0.0.1:3000')
  const database = new URL(process.env.DATABASE_URL)
  const localHosts = ['localhost', '127.0.0.1', '[::1]']
  assert.ok(localHosts.includes(base.hostname) && localHosts.includes(database.hostname), 'Gunakan server dan database lokal.')

  const client = db()
  const users = []
  t.after(async () => {
    try {
      await client.offer.deleteMany({ where: { replacesId: { not: null }, creatorId: { in: users } } })
      await client.offer.deleteMany({ where: { creatorId: { in: users } } })
      await client.rabSubmission.deleteMany({ where: { draft: { creatorId: { in: users } } } })
      await client.rabDraft.deleteMany({ where: { creatorId: { in: users } } })
      await client.user.deleteMany({ where: { id: { in: users } } })
    } finally {
      await client.$disconnect()
    }
  })

  const password = randomUUID()
  const passwordHash = await makePasswordHash(password)
  async function createUser(role) {
    const account = await client.user.create({ data: { email: `${randomUUID()}@example.test`, name: role, role, passwordHash } })
    users.push(account.id)
    return account
  }

  async function request(path, status, { cookie, method, body } = {}) {
    const headers = new Headers()
    if (cookie) headers.set('cookie', cookie)
    if (body) headers.set('content-type', 'application/json')
    const response = await fetch(new URL(path, base), { headers, method, body: body && JSON.stringify(body), redirect: 'manual' })
    assert.equal(response.status, status, `${method || 'GET'} ${path}: expected ${status}, got ${response.status}`)
    return response
  }

  async function login(email, secret = password, expected = 200) {
    const response = await request('/api/auth/login', expected, { method: 'POST', body: { email, password: secret } })
    return response.headers.getSetCookie().findLast(value => value.startsWith('nuxt-auth-session='))?.split(';')[0]
  }

  await request('/', 302)
  await request('/rab', 302)
  await request('/api/rab', 401)
  const owner = await createUser('ADMIN')
  const other = await createUser('ADMIN')
  const approver = await createUser('OPERASIONAL')
  const director = await createUser('DIREKSI')
  await login(owner.email, 'wrong-password', 401)
  const cookie = await login(owner.email)
  const otherCookie = await login(other.email)
  const approverCookie = await login(approver.email)
  const directorCookie = await login(director.email)
  assert.ok(cookie && otherCookie && approverCookie, 'Cookies sesi harus dibuat saat login berhasil.')
  await request('/api/rab', 403, { cookie: approverCookie })
  await request('/rab', 302, { cookie: approverCookie })
  const approverHome = await (await request('/', 200, { cookie: approverCookie })).text()
  assert.match(approverHome, /Menu utama/)
  assert.doesNotMatch(approverHome, /id="recent-title"/)

  const id = randomUUID()
  const oldId = randomUUID()
  await client.rabDraft.create({ data: {
    id: oldId, creatorId: owner.id, title: 'Draf format awal', notes: '',
    items: { create: [
      { position: 0, kind: 'LEGACY', name: 'Kabel lama', unit: 'm', quantity: '2', unitPrice: '80' },
      { position: 1, kind: 'TRANSPORT', name: 'Transportasi dan Akomodasi', unit: 'Ls', quantity: '2', unitPrice: '75' },
    ] },
  } })
  const oldDraft = await (await request(`/api/rab/${oldId}`, 200, { cookie })).json()
  assert.deepEqual(oldDraft.legacy, [{ name: 'Kabel lama', unit: 'm', quantity: '2', unitPrice: '80' }])
  assert.deepEqual(oldDraft.works, [])
  assert.deepEqual(oldDraft.transport, [{ name: 'Transportasi dan Akomodasi', unit: 'Ls', quantity: '2', unitPrice: '75', remark: '' }])
  await request(`/api/rab/${oldId}`, 200, { method: 'PUT', cookie, body: { version: oldDraft.version, draft: oldDraft } })
  const reopened = await (await request(`/api/rab/${oldId}`, 200, { cookie })).json()
  assert.deepEqual(reopened.legacy, oldDraft.legacy)
  assert.deepEqual(reopened.transport, oldDraft.transport)
  const legacySnapshot = {
    ...emptyRabDraft(), transport: undefined,
    variable: { ...oldDraft.variable, TRANSPORT: { unit: 'Ls', quantity: '2', unitPrice: '75' } },
  }
  assert.deepEqual(rabTransportDetails(rabDraftSchema.parse(legacySnapshot)), oldDraft.transport)

  const pltd = { code: 'PLTD', name: '', unit: '1.500 kVA', quantity: '1,025', unitPrice: '100' }
  const draft = {
    ...emptyRabDraft(), title: 'Panel uji', location: 'Bandung', ppn: '11,5',
    works: [
      { code: 'PENGUJIAN', items: [pltd, { ...pltd, unit: '250 kVA', unitPrice: '' }] },
      { code: 'KOMISIONING', items: [{ ...pltd, code: 'LAINNYA', name: 'Instalasi uji' }] },
    ],
    nidi: [{ ...pltd, code: 'PLTS', unitPrice: '70' }, { ...pltd, code: 'LAINNYA', name: 'Instalasi NIDI', unitPrice: '90' }],
    transport: [
      { name: 'Hotel internal', unit: '', quantity: '2', unitPrice: '500000', remark: 'Dua malam' },
      { name: 'Transport lokal internal', unit: '', quantity: '1,025', unitPrice: '801', remark: '' },
    ],
  }
  const transport = [draft.transport[0], { ...draft.transport[1], quantity: '1.025' }]
  assert.equal(rabSubtotal(transport), 'Rp 1.000.821,025')
  assert.equal(rabSubtotal([pltd]), 'Rp 102,5')
  assert.deepEqual(rabTaxSummary([pltd], draft.ppn), { tax: 'Rp 11,7875', total: 'Rp 114,2875' })
  assert.deepEqual(rabTaxSummary([pltd], ''), { tax: 'Rp 0', total: 'Rp 102,5' })
  assert.equal(rabTaxSummary([pltd], '100,01'), null)
  const create = { method: 'POST', cookie, body: { id, draft } }
  await request('/api/rab', 201, create)
  await request('/api/rab', 200, create)
  await request('/api/rab', 409, { ...create, body: { id, draft: { ...draft, ppn: '0' } } })
  await request('/api/rab', 400, { ...create, body: { id, draft: { ...draft, ppn: '-1' } } })
  await request('/api/rab', 400, { ...create, body: { id, draft: { ...draft, ppn: '100.01' } } })
  await request('/api/rab', 409, { ...create, body: { id, draft: { ...draft, title: 'Isi berbeda' } } })
  await request('/api/rab', 409, { ...create, body: { id, draft: { ...draft, nidi: [] } } })
  await request('/api/rab', 409, { ...create, body: { id, draft: { ...draft, transport: [{ ...transport[0], remark: 'Berbeda' }, transport[1]] } } })
  await request('/api/rab', 400, { ...create, body: { id, draft: { ...draft, nidi: [{ ...pltd, code: 'INVALID' }] } } })
  await request(`/api/rab/${id}`, 404, { cookie: otherCookie })
  const list = await (await request('/api/rab', 200, { cookie })).json()
  assert.deepEqual(list.entries.map(item => item.id), [id, oldId])
  const home = await (await request('/', 200, { cookie })).text()
  assert.match(home, /RAB terbaru/)
  assert.match(home, /Panel uji/)
  const listPage = await (await request('/rab', 200, { cookie })).text()
  assert.match(listPage, /Menu utama/)
  assert.match(listPage, /Panel uji/)
  assert.match(listPage, /<th\b[^>]*>Aksi<\/th>/)
  assert.match(listPage, /aria-label="Edit Panel uji"/)
  assert.match(listPage, /aria-label="Hapus Panel uji"/)
  const page = await (await request(`/rab/${id}`, 200, { cookie })).text()
  assert.match(page, /Panel uji/)
  assert.match(page, /4\. Transportasi dan Akomodasi[\s\S]*Rp 1\.000\.821,025[\s\S]*Tambah rincian transportasi/)

  const responseCodes = await Promise.all(['Edit A', 'Edit B'].map(title => fetch(new URL(`/api/rab/${id}`, base), {
    method: 'PUT',
    headers: { cookie, 'content-type': 'application/json' },
    body: JSON.stringify({ version: 1, draft: { ...draft, title, works: draft.works.slice(0, 1) } }),
  }).then(response => response.status)))
  assert.deepEqual(responseCodes.sort(), [200, 409])

  const logout = await request('/api/_auth/session', 200, { method: 'DELETE', cookie })
  assert.ok(logout.headers.getSetCookie().some(value => value.startsWith('nuxt-auth-session=;')))
  const nextSession = await login(owner.email)
  const saved = await (await request(`/api/rab/${id}`, 200, { cookie: nextSession })).json()
  assert.equal(saved.version, 2)
  assert.match(saved.title, /^Edit [AB]$/)
  assert.equal(saved.location, 'Bandung')
  assert.equal(saved.ppn, '11.5')
  assert.equal(oldDraft.ppn, '')
  assert.equal(saved.works.length, 1)
  assert.equal(saved.works[0].items[0].quantity, '1.025')
  assert.equal(saved.works[0].items[1].unitPrice, '')
  assert.deepEqual(saved.nidi.map(item => [item.code, item.unitPrice]), [['PLTS', '70'], ['LAINNYA', '90']])
  assert.equal(saved.nidi[1].name, 'Instalasi NIDI')
  assert.deepEqual(saved.transport, transport)
  assert.equal(saved.variable.IUPTLS.unitPrice, '')

  const removal = { method: 'DELETE', body: { version: saved.version } }
  await request(`/api/rab/${id}`, 404, { ...removal, cookie: otherCookie })
  await request(`/api/rab/${id}`, 403, { ...removal, cookie: approverCookie })
  await request(`/api/rab/${id}`, 409, { ...removal, cookie: nextSession, body: { version: 1 } })
  await request(`/api/rab/${id}`, 204, { ...removal, cookie: nextSession })
  await request(`/api/rab/${id}`, 404, { cookie: nextSession })
  assert.equal(await client.rabWork.count({ where: { draftId: id } }), 0)
  assert.equal(await client.rabItem.count({ where: { draftId: id } }), 0)

  const extras = Array.from({ length: 10 }, (_, index) => ({
    id: randomUUID(), creatorId: owner.id, title: `Draf halaman ${index + 1}`, notes: '',
    createdAt: new Date(Date.now() + index + 1),
  }))
  await client.rabDraft.createMany({ data: extras })
  const first = await (await request('/api/rab?page=1', 200, { cookie: nextSession })).json()
  assert.equal(first.totalPages, 2)
  assert.equal(first.total, 11)
  assert.equal(first.offset, 0)
  assert.deepEqual(first.entries.map(entry => entry.id), extras.slice().reverse().map(entry => entry.id))
  const second = await (await request('/api/rab?page=2', 200, { cookie: nextSession })).json()
  assert.equal(second.offset, 10)
  assert.deepEqual(second.entries.map(entry => entry.id), [oldId])
  const secondPage = await (await request('/rab?page=2', 200, { cookie: nextSession })).text()
  assert.match(secondPage, /<td\b[^>]*class="rab-row-number"[^>]*>11<\/td>/)
  assert.match(secondPage, /aria-current="page" aria-label="Halaman 2"/)
  await request('/api/rab?page=0', 400, { cookie: nextSession })
  await request(`/api/rab/${oldId}`, 204, { ...removal, cookie: nextSession, body: { version: reopened.version } })
  const clamped = await (await request('/api/rab?page=2', 200, { cookie: nextSession })).json()
  assert.equal(clamped.page, 1)
  assert.equal(clamped.totalPages, 1)

  const reviewId = randomUUID()
  const detailPath = `/api/rab/${reviewId}`
  const submitPath = `${detailPath}/submit`
  const reviewPath = `/api/approval/${reviewId}`
  const submit = { method: 'POST', cookie, body: { version: 1 } }
  await request('/api/rab', 201, { method: 'POST', cookie, body: { id: reviewId, draft: emptyRabDraft() } })
  await request('/api/approval', 403, { cookie })
  await request(reviewPath, 404, { cookie: approverCookie })
  await request(submitPath, 404, { ...submit, cookie: otherCookie })
  await request(submitPath, 204, submit)
  await request(submitPath, 409, submit)
  const submitted = await (await request(reviewPath, 200, { cookie: approverCookie })).json()
  const directorView = await (await request(reviewPath, 200, { cookie: directorCookie })).json()
  assert.deepEqual(directorView, submitted)
  const reviewPage = await (await request(`/persetujuan/${reviewId}`, 200, { cookie: approverCookie })).text()
  assert.match(reviewPage, /On Review/)
  assert.match(reviewPage, /Setujui/)
  const locked = await (await request(detailPath, 200, { cookie })).json()
  assert.equal(locked.status, 'ON_REVIEW')
  await request(detailPath, 409, { cookie, method: 'PUT', body: { version: locked.version, draft } })
  await request(detailPath, 409, { cookie, method: 'DELETE', body: { version: locked.version } })
  const reject = { method: 'POST', body: { version: submitted.version, decision: 'REJECTED' } }
  await request(reviewPath, 403, { ...reject, cookie })
  await request(reviewPath, 204, { ...reject, cookie: directorCookie })
  await request(reviewPath, 404, { cookie: approverCookie })
  const rejected = await (await request(detailPath, 200, { cookie })).json()
  assert.equal(rejected.status, 'REJECTED')
  assert.equal(rejected.lastDecision.reason, null)
  const edited = await (await request(detailPath, 200, { cookie, method: 'PUT', body: { version: rejected.version, draft } })).json()
  await request(submitPath, 204, { ...submit, body: { version: edited.version } })
  const current = await (await request(reviewPath, 200, { cookie: approverCookie })).json()
  assert.equal(current.snapshot.title, draft.title)
  assert.deepEqual(current.snapshot.transport, transport)
  const reviewed = await (await request(`/persetujuan/${reviewId}`, 200, { cookie: directorCookie })).text()
  assert.match(reviewed, /4\. Transportasi dan Akomodasi[\s\S]*Rp 1\.000\.821,025[\s\S]*Hotel internal[\s\S]*Dua malam/)
  await request(reviewPath, 409, { ...reject, cookie: directorCookie })
  const decisions = await Promise.all([[approverCookie, 'APPROVED'], [directorCookie, 'REJECTED']].map(([session, decision]) =>
    fetch(new URL(reviewPath, base), {
      method: 'POST', headers: { cookie: session, 'content-type': 'application/json' },
      body: JSON.stringify({ version: current.version, decision }),
    }).then(response => response.status)))
  assert.deepEqual(decisions.slice().sort(), [204, 409])
  const history = await client.rabSubmission.findMany({ where: { draftId: reviewId }, orderBy: { version: 'asc' } })
  assert.equal(history.length, 2)
  assert.equal(history[0].snapshot.title, '')
  assert.equal(history[0].decision, 'REJECTED')
  assert.equal(history[0].reviewerId, director.id)
  assert.equal(history[1].reviewerId, decisions[0] === 204 ? approver.id : director.id)
  assert.equal(history[1].decision, decisions[0] === 204 ? 'APPROVED' : 'REJECTED')
  await request(reviewPath, 404, { cookie: directorCookie })
  if (history[1].decision === 'REJECTED') {
    await request(submitPath, 204, { ...submit, body: { version: current.version } })
    await request(reviewPath, 204, { method: 'POST', cookie: approverCookie, body: { version: current.version + 1, decision: 'APPROVED' } })
  }
  const approved = await (await request(detailPath, 200, { cookie })).json()
  assert.equal(approved.status, 'APPROVED')
  assert.equal(approved.lastDecision.reviewer.name, approver.name)
  await request(detailPath, 409, { cookie, method: 'PUT', body: { version: approved.version, draft } })

  assert.equal(offerNumber(229, new Date('2026-12-31T17:30:00Z')), '229/11/PITM-BDG/I/2027')
  assert.match(offerTaxNote(''), /belum termasuk/)
  assert.match(offerTaxNote('0'), /sudah termasuk/)
  assert.deepEqual(offerPaymentTerms('30,25'), { dp: '30,25%', balance: '69,75%' })
  assert.deepEqual(offerPaymentTerms('0'), { dp: '0%', balance: '100%' })
  assert.deepEqual(offerPaymentTerms('100'), { dp: '100%', balance: '0%' })
  const { dpPercent, ...legacyOffer } = initialOffer
  assert.equal(offerContentSchema.parse(legacyOffer).dpPercent, dpPercent)

  // PDF issuance intentionally consumes real sequence numbers; use the opt-in on a disposable database.
  if (process.env.PITM_TEST_OFFER !== '1') return
  assert.match(database.pathname, /^\/pitm_test(?:_|$)/, 'Gunakan database pitm_test* untuk uji penerbitan.')

  const offers = `/api/penawaran/rab/${reviewId}`
  const unsavedPreview = `${offers}/preview?version=${approved.version}`
  await request(unsavedPreview, 404, { cookie: otherCookie })
  await request(unsavedPreview, 403, { cookie: directorCookie })
  const firstPreview = await (await request(unsavedPreview, 200, { cookie })).text()
  assert.match(firstPreview, /\[Nomor surat saat terbit\]/)
  assert.match(firstPreview, /\[Tanggal terbit\]/)
  assert.match(firstPreview, /data-offer-field="recipient"/)
  assert.match(firstPreview, /offer-table-scroll/)
  assert.match(firstPreview, /<td>Transportasi dan Akomodasi<\/td><td>Ls<\/td><td class="amount">1<\/td><td class="amount">Rp 1\.000\.821,025<\/td><td class="amount">Rp 1\.000\.821,025<\/td>/)
  assert.equal(firstPreview.match(/<td>Transportasi dan Akomodasi<\/td>/g)?.length, 1)
  assert.doesNotMatch(firstPreview, /Hotel internal|Dua malam|Transport lokal internal/)
  const approvedItems = [...draft.works.flatMap(work => work.items), ...draft.nidi, ...transport]
  assert.ok(firstPreview.includes(rabSubtotal(approvedItems)))
  assert.ok(firstPreview.includes(rabTaxSummary(approvedItems, draft.ppn).total))
  assert.equal(await client.offer.count({ where: { draftId: reviewId } }), 0)
  const content = { ...initialOffer, recipient: 'PT Contoh <Uji>', address: 'Bandung', owner: 'Pemilik Contoh', signer: 'Admin Uji', dpPercent: '30,25' }
  const offerId = randomUUID()
  const saveOffer = { cookie, method: 'POST', body: { id: offerId, version: 0, rabVersion: approved.version, content } }
  await request(offers, 409, { ...saveOffer, cookie: otherCookie })
  await request(offers, 400, { ...saveOffer, body: { ...saveOffer.body, content: { ...content, dpPercent: '100,01' } } })
  await request(offers, 200, saveOffer)
  await request(offers, 200, saveOffer)
  await request(`/api/penawaran/${offerId}/pdf`, 404, { cookie })
  await request(`/api/penawaran/${offerId}/preview`, 403, { cookie: directorCookie })
  const preview = await (await request(`/api/penawaran/${offerId}/preview`, 200, { cookie })).text()
  assert.match(preview, /PT Contoh &lt;Uji&gt;/)
  assert.match(preview, /data:image\/jpeg;base64,/)
  assert.match(preview, /Harga tersebut sudah termasuk PPN/)
  assert.match(preview, /<h2 id="offer-notes-title">Catatan:<\/h2>\s*<ol>/)
  assert.match(preview, /data-offer-field="dp"[^>]*>30,25%<\/span>/)
  assert.match(preview, /Pelunasan sebesar <span[^>]*>69,75%<\/span> dibayarkan setelah pekerjaan selesai\./)
  assert.doesNotMatch(preview, /data-offer-field="notes"/)
  const offerPage = await (await request(`/penawaran/rab/${reviewId}/surat?draf=${offerId}`, 200, { cookie })).text()
  assert.match(offerPage, /Pratinjau surat penawaran/)
  const issueOffer = async (id) => (await request(`/api/penawaran/${id}/issue`, 200, { cookie, method: 'POST', body: { version: 1 } })).json()
  const firstOffer = await issueOffer(offerId)
  assert.deepEqual(await issueOffer(offerId), firstOffer)
  const correctionPreview = await (await request(`${unsavedPreview}&koreksi=${offerId}`, 200, { cookie })).text()
  assert.match(correctionPreview, /PT Contoh &lt;Uji&gt;/)
  const bytes = async (id) => Buffer.from(await (await request(`/api/penawaran/${id}/pdf?download=1`, 200, { cookie })).arrayBuffer())
  const pdf = await bytes(offerId)
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-')
  assert.ok((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length >= 2, 'Catatan harus memiliki halaman tersendiri.')
  await request(offers, 409, { ...saveOffer, body: { ...saveOffer.body, version: 1 } })

  const corrections = [randomUUID(), randomUUID()]
  for (const id of corrections) {
    await request(offers, 200, { ...saveOffer, body: { ...saveOffer.body, id, replacesId: offerId, content: { ...content, address: 'Alamat baru' } } })
  }
  const issued = await Promise.all(corrections.map(issueOffer))
  assert.notEqual(issued[0].number, issued[1].number)
  assert.deepEqual(await bytes(offerId), pdf)

  await request(`${detailPath}/revise`, 204, { cookie, method: 'POST', body: { version: approved.version } })
  await request(offers, 409, { ...saveOffer, body: { ...saveOffer.body, id: randomUUID() } })
  const revision = await (await request(detailPath, 200, { cookie })).json()
  assert.equal(revision.status, 'REVISION')
  const editedRevision = await (await request(detailPath, 200, { cookie, method: 'PUT', body: { version: revision.version, draft: { ...draft, ppn: '0', title: 'Panel setelah negosiasi' } } })).json()
  await request(submitPath, 204, { ...submit, body: { version: editedRevision.version } })
  await request(reviewPath, 204, { cookie: directorCookie, method: 'POST', body: { version: editedRevision.version + 1, decision: 'APPROVED' } })
  const revisedOfferId = randomUUID()
  await request(offers, 200, { ...saveOffer, body: { ...saveOffer.body, id: revisedOfferId, rabVersion: editedRevision.version + 1 } })
  const zeroPreview = await (await request(`/api/penawaran/${revisedOfferId}/preview`, 200, { cookie })).text()
  assert.match(zeroPreview, /PPN \(0%\)/)
  assert.match(zeroPreview, /sudah termasuk PPN/)
  assert.match(zeroPreview, /Panel setelah negosiasi/)
  await issueOffer(revisedOfferId)
  const savedOffers = await (await request(offers, 200, { cookie })).json()
  assert.equal(savedOffers.offers.filter(offer => offer.issuedAt).length, 4)
  assert.deepEqual(await bytes(offerId), pdf)
})
