import { useState } from 'react'
const categories = { email: 'Email addresses', phone: 'Possible phone numbers', pan: 'Possible PAN identifiers', card: 'Possible card numbers', aws_key: 'Possible AWS access key IDs' }
const levels = ['Public', 'Internal', 'Confidential', 'Highly Confidential']
export default function PolicyEditor({ initial, onSave }) {
  const [values, setValues] = useState(initial)
  const [busy, setBusy] = useState(false)
  async function submit(event) { event.preventDefault(); setBusy(true); try { await onSave(values) } finally { setBusy(false) } }
  return <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-lg font-semibold">Classification rules</h3><p className="mt-2 text-sm leading-6 text-slate-500">Choose how each matched category contributes to future scan suggestions. These rules apply to your account; existing results stay unchanged. Classifications still require human review.</p><form onSubmit={submit} className="mt-5 space-y-3">{Object.entries(categories).map(([key, label]) => <label key={key} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{label}</span><select value={values[key]} onChange={e => setValues({ ...values, [key]: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2">{levels.map(level => <option key={level}>{level}</option>)}</select></label>)}<button disabled={busy} className="mt-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{busy ? 'Saving…' : 'Save rules'}</button></form></section>
}
