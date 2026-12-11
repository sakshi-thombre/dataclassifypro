import { useState } from 'react'
import { ShieldCheck, Upload, FileText, LogOut, AlertTriangle } from 'lucide-react'
import Monitoring from './components/Monitoring'
import PolicyEditor from './components/PolicyEditor'

const API = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '')

async function request(path, options = {}, token) {
  const headers = { ...options.headers, ...(token ? { Authorization: `Bearer ${token}` } : {}) }
  const response = await fetch(`${API}${path}`, { ...options, headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'Request failed.')
  return data
}

export default function App() {
  const [token, setToken] = useState('')
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [file, setFile] = useState(null)
  const [reports, setReports] = useState([])
  const [events, setEvents] = useState([])
  const [policy, setPolicy] = useState(null)
  const [selected, setSelected] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function loadReports(t = token) {
    const data = await request('/api/reports', {}, t)
    setReports(data.data)
    const observations = await request('/api/monitor/events', {}, t)
    setEvents(observations.data)
    const rules = await request('/api/policy', {}, t)
    setPolicy(rules.levels)
  }
  async function authenticate(event) {
    event.preventDefault(); setBusy(true); setMessage('')
    try {
      const data = await request(`/api/auth/${mode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      if (mode === 'register') { setMode('login'); setMessage('Account created. Please sign in.') }
      else { setToken(data.token); setForm({ name: '', email: '', password: '' }); await loadReports(data.token) }
    } catch (e) { setMessage(e.message) } finally { setBusy(false) }
  }
  async function scan(event) {
    event.preventDefault(); if (!file) return
    setBusy(true); setMessage('')
    try {
      const body = new FormData(); body.append('file', file)
      const result = await request('/api/upload/file', { method: 'POST', body }, token)
      setSelected({ _id: result.reportId, fileId: { originalName: result.fileName }, createdAt: result.scannedAt, classification: result.classification, summary: result.rationale, recommendations: result.recommendations, analysisResults: { findings: result.findings, limitations: result.limitations, ...result.datasetSummary } })
      setFile(null); event.target.reset(); await loadReports()
    } catch (e) { setMessage(e.message) } finally { setBusy(false) }
  }
  function download(name, data, type) {
    const url = URL.createObjectURL(new Blob([data], { type }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click(); URL.revokeObjectURL(url)
  }
  function downloadReport() {
    const report = { file: selected.fileId?.originalName, scannedAt: selected.createdAt, classification: selected.classification, rationale: selected.summary, recommendations: selected.recommendations, findings: selected.analysisResults?.findings, limitations: selected.analysisResults?.limitations }
    download('dataclassifypro-report.json', JSON.stringify(report, null, 2), 'application/json')
  }
  async function deleteReport() {
    if (!selected?._id || !window.confirm('Delete this saved scan result?')) return
    try { await request(`/api/report/${selected._id}`, { method: 'DELETE' }, token); setSelected(null); await loadReports() }
    catch (e) { setMessage(e.message) }
  }
  async function deleteEvent(id) {
    if (!window.confirm('Delete this monitoring observation?')) return
    try { await request(`/api/monitor/events/${id}`, { method: 'DELETE' }, token); await loadReports() }
    catch (e) { setMessage(e.message) }
  }
  async function savePolicy(levels) {
    try { await request('/api/policy', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ levels }) }, token); setPolicy(levels); setMessage('Classification rules saved for future scans.') }
    catch (e) { setMessage(e.message) }
  }
  async function saveNotes(id, notes) {
    try { await request(`/api/monitor/events/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ notes }) }, token); await loadReports(); setMessage('Review notes saved.') }
    catch (e) { setMessage(e.message) }
  }
  async function updateStatus(id, status) {
    setMessage('')
    try { await request(`/api/monitor/events/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }, token); await loadReports() }
    catch (e) { setMessage(e.message) }
  }
  function signOut() { setToken(''); setReports([]); setEvents([]); setPolicy(null); setSelected(null); setMessage('') }
  return <div className="min-h-screen bg-slate-50 text-slate-900">
    <header className="border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5"><div className="flex items-center gap-3"><div className="rounded-xl bg-blue-600 p-2 text-white"><ShieldCheck size={23}/></div><div><h1 className="text-lg font-bold">DataClassifyPro</h1><p className="text-xs text-slate-500">Sensitive data review prototype</p></div></div>{token && <button onClick={signOut} className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-700"><LogOut size={16}/> Sign out</button>}</div></header>
    <main className="mx-auto max-w-6xl px-6 py-10">
      {!token ? <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"><h2 className="text-2xl font-bold">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p className="mt-2 text-sm text-slate-500">Sign in to review your dataset scans.</p><form onSubmit={authenticate} className="mt-6 space-y-4">{mode === 'register' && <label className="block text-sm font-medium">Name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>}<label className="block text-sm font-medium">Email<input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label><label className="block text-sm font-medium">Password<input type="password" required minLength={mode === 'register' ? 10 : undefined} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>{mode === 'register' && <p className="text-xs text-slate-500">Use at least 10 characters, up to 72 UTF-8 bytes.</p>}<button disabled={busy} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white disabled:opacity-50">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button></form><button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setMessage('') }} className="mt-5 text-sm text-blue-700">{mode === 'login' ? 'Need an account? Register' : 'Already have an account? Sign in'}</button></div> : <>
        <div className="mb-8"><p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-700">Your workspace</p><h2 className="text-3xl font-bold">Scan and review</h2><p className="mt-2 text-slate-500">Identify possible sensitive information in a file and review the suggested classification.</p></div>
        <div className="mb-6 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><AlertTriangle className="shrink-0" size={19}/><p>Prototype: use synthetic data only. Pattern matches are suggestions and do not establish that a leak has occurred. Optional folder monitoring is limited to files you explicitly choose to watch.</p></div>
        <div className="mb-6 grid gap-4 sm:grid-cols-3">{[["Saved scans", reports.length], ["Recent observations", events.length], ["Recent awaiting review", events.filter(e => e.status === 'New' || e.status === 'Under Review').length]].map(([label, value]) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p></div>)}</div>
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]"><div className="space-y-6"><section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="flex items-center gap-2 text-lg font-semibold"><Upload size={20}/> Scan a file</h3><p className="mt-2 text-sm text-slate-500">CSV, XLSX, JSON, TXT, text-based PDF or DOCX · up to 10 MB · first Excel sheet only</p><form onSubmit={scan} className="mt-5 space-y-4"><input required type="file" accept=".csv,.xlsx,.json,.txt,.pdf,.docx" onChange={e => setFile(e.target.files[0])} className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-medium file:text-blue-700"/><button disabled={busy || !file} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Scanning…' : 'Scan file'}</button></form><button type="button" onClick={() => download("sample-data.csv", "name,email\nExample Person,person@example.com\n", "text/csv")} className="mt-4 text-sm font-medium text-blue-700 hover:underline">Download a synthetic sample CSV</button><p className="mt-4 text-xs leading-5 text-slate-500">Files are temporarily stored on the server for processing and deleted after the request. Scan summaries and filenames are saved.</p></section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="flex items-center gap-2 text-lg font-semibold"><FileText size={20}/> Scan history</h3><div className="mt-4 space-y-2">{reports.length === 0 ? <p className="text-sm text-slate-500">No saved scans yet.</p> : reports.map(report => <button key={report._id} onClick={() => setSelected(report)} className="flex w-full items-center justify-between gap-4 rounded-lg border border-slate-100 p-3 text-left hover:bg-slate-50"><span className="min-w-0"><span className="block truncate text-sm font-medium">{report.fileId?.originalName || 'File unavailable'}</span><span className="text-xs text-slate-500">{new Date(report.createdAt).toLocaleString()}</span></span><span className="text-xs font-semibold text-blue-700">{report.classification}</span></button>)}</div></section></div>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="text-lg font-semibold">Scan results</h3>{!selected ? <div className="py-20 text-center text-sm text-slate-500">Scan a file or select a previous result to see its findings.</div> : <div className="mt-5 space-y-6"><div><p className="text-sm text-slate-500">File</p><p className="break-all font-semibold">{selected.fileId?.originalName}</p></div><div><p className="text-sm text-slate-500">Suggested classification</p><span className="mt-1 inline-block rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">{selected.classification}</span></div><p className="text-sm leading-6 text-slate-700">{selected.summary}</p><div><h4 className="font-semibold">Pattern matches</h4>{selected.analysisResults?.findings?.length ? <ul className="mt-3 space-y-2">{selected.analysisResults.findings.map(item => <li key={item.type} className="flex justify-between rounded-lg bg-slate-50 px-4 py-3 text-sm"><span>{item.label}</span><strong>{item.count}</strong></li>)}</ul> : <p className="mt-2 text-sm text-slate-500">No configured patterns matched.</p>}</div><div><h4 className="font-semibold">Suggested next steps</h4><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">{(selected.recommendations || []).map(item => <li key={item}>{item}</li>)}</ul></div><p className="text-xs leading-5 text-slate-500">{selected.analysisResults?.limitations}</p><div className="flex flex-wrap gap-5"><button onClick={downloadReport} className="text-sm font-medium text-blue-700 hover:underline">Download JSON report</button><button onClick={deleteReport} className="text-sm font-medium text-red-700 hover:underline">Delete saved result</button></div></div>}</section></div>
        <Monitoring events={events} loading={busy} onRefresh={() => loadReports().catch(e => setMessage(e.message))} onStatus={updateStatus} onDelete={deleteEvent} onNotes={saveNotes} />
        {policy && <PolicyEditor key={JSON.stringify(policy)} initial={policy} onSave={savePolicy} />}
      </>}{message && <p role="alert" className="mt-6 rounded-lg bg-blue-50 p-4 text-sm text-blue-900">{message}</p>}
    </main>
  </div>
}
