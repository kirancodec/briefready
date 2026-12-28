import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { auditRequest, bookingExample, example, type Draft } from './brief'

const paths = {
  logo: 'M7 3h7l4 4v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 0v5h5m-10 5 2 2 4-4',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', spark: 'M12 2l2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z',
  source: 'M4 4h16v12H9l-5 4V4Zm4 5h8m-8 3h5', down: 'm6 9 6 6 6-6', edit: 'm15 5 4 4M5 19l4-1L20 7l-4-4L5 14l-1 6Z',
  audit: 'M4 19h16M6 15v-4m6 4V5m6 10v-6', brief: 'M6 3h9l4 4v14H6V3Zm9 0v5h4M9 12h7m-7 4h7',
  list: 'm4 7 2 2 3-4m3 3h8M4 15l2 2 3-4m3 3h8', question: 'M4 4h16v13h-8l-4 4v-4H4V4Zm6 5a2 2 0 1 1 3 2c-1 .5-1 1-1 1m0 2h.01',
  lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4', quote: 'M10 7H5v6h4l-2 4m12-10h-5v6h4l-2 4',
  confirmed: 'm5 12 4 4L19 6', unclear: 'M12 5v8m0 4h.01', missing: 'M6 12h12', markdown: 'M4 5h16v14H4zM7 15v-5l2 2 2-2v5m5-5v5m-2-2 2 2 2-2',
} as const
type IconName = keyof typeof paths
function Icon({ name, className = 'size-[18px]' }: { name: IconName; className?: string }) {
  return <svg className={`shrink-0 ${className}`} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

const secondary = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-control bg-panel px-3.5 text-sm font-semibold text-ink hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50'
const primary = 'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-bold text-canvas shadow-[0_0_22px_#40dfff20] hover:bg-brand-hover disabled:cursor-wait disabled:opacity-70'
const field = 'w-full rounded-lg border border-control bg-surface px-3.5 py-3 text-sm text-ink placeholder:text-muted'
const panels = 'min-w-0 rounded-xl border border-line bg-panel shadow-[0_8px_30px_#02061340]'
const tabs = [
  ['Audit', 'audit'], ['Editable Brief', 'brief'], ['Checklist', 'list'], ['Client Questions', 'question'],
] as const
const statuses = [
  { key: 'confirmed', title: 'Confirmed', badge: 'text-confirmed bg-confirmed-bg', dot: 'bg-confirmed', icon: 'bg-confirmed-bg text-confirmed' },
  { key: 'unclear', title: 'Unclear', badge: 'text-unclear bg-unclear-bg', dot: 'bg-unclear', icon: 'bg-unclear-bg text-unclear' },
  { key: 'missing', title: 'Missing', badge: 'text-missing bg-missing-bg', dot: 'bg-missing', icon: 'bg-missing-bg text-missing' },
] as const
type Result = ReturnType<typeof auditRequest>
const limit = 5000

function Signal() {
  return <svg aria-hidden="true" className="signal absolute -z-10 hidden sm:block" viewBox="0 0 900 150" preserveAspectRatio="none" fill="none">
    <defs>
      <linearGradient id="wave">
        <stop stopColor="#316cff" stopOpacity="0" />
        <stop offset=".38" stopColor="#407cff" />
        <stop offset=".72" stopColor="#47e2ff" />
        <stop offset="1" stopColor="#397bff" stopOpacity=".25" />
      </linearGradient>
    </defs>
    <g stroke="url(#wave)" strokeWidth=".85" opacity=".77">
      {Array.from({ length: 31 }, (_, i) => <path key={i} d={`M0 ${75+i*1.8} C180 ${-65+i*6} 245 ${210-i*5} 420 ${93-i*1.6} S630 ${-6+i*5} 745 ${54+i*.8} S860 ${98-i*4} 910 ${55-i}`} />)}
    </g>
    <path stroke="#75dfff" opacity=".65" d="M231 39h10m-5-5v10M484 114h10m-5-5v10M698 24h10m-5-5v10M823 93h10m-5-5v10" />
  </svg>
}

function Notice({ icon, title, children, action, tone = 'neutral' }: {
  icon: IconName; title: string; children: ReactNode; action?: ReactNode
  tone?: 'neutral' | 'error' | 'success'
}) {
  const tint = tone === 'success' ? 'bg-confirmed-bg text-confirmed' : tone === 'error' ? 'bg-missing-bg text-missing' : 'bg-indigo-wash text-indigo-text'
  return <div className="flex flex-col items-center rounded-lg border border-dashed border-line bg-surface px-5 py-9 text-center">
    <span className={`mb-4 grid size-12 place-items-center rounded-xl ${tint}`}><Icon name={icon} className="size-6" /></span>
    <h3 className="font-semibold">{title}</h3>
    <p className="mt-1.5 max-w-sm text-sm leading-6 text-muted">{children}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
}

function AuditLoading() {
  return <div role="status" className="space-y-4">
    <div className="flex items-center gap-3 rounded-lg bg-indigo-wash p-4 text-sm font-semibold text-indigo-text">
      <span className="size-5 rounded-full border-2 border-brand border-t-transparent motion-safe:animate-spin" />
      Checking requirements and source quotes…
    </div>
    {[1, 2, 3].map(i => <div key={i} aria-hidden="true" className="space-y-3 rounded-lg border border-line bg-surface p-5 motion-safe:animate-pulse">
      <div className="h-5 w-24 rounded-full bg-line" />
      <div className="h-3 w-3/4 rounded bg-line" />
      <div className="h-3 w-1/2 rounded bg-line" />
    </div>)}
  </div>
}

function HighlightedSource({ source, result }: { source: string; result: Result }) {
  const terms = [
    ...result.confirmed.map(item => ({ phrase: item.highlight ?? item.quote, confirmed: true })),
    ...result.unclear.map(item => ({ phrase: item.highlight ?? item.quote, confirmed: false })),
    ...Array.from(source.matchAll(/\b(?:clean|fast|affordable|launch soon)\b/gi), match => ({ phrase: match[0], confirmed: false })),
  ]
  const ranges = terms.flatMap(({ phrase, confirmed }) => {
    if (!phrase) return []
    const start = source.indexOf(phrase)
    return start >= 0 ? [{ start, end: start + phrase.length, confirmed }] : []
  }).sort((a, b) => a.start - b.start || b.end - a.end)
  let end = 0
  return <>{ranges.map(range => {
    if (range.start < end) return null
    const preceding = source.slice(end, range.start)
    end = range.end
    return <Fragment key={range.start}>{preceding}<mark className={`rounded-sm px-[3px] py-[2px] font-medium [box-decoration-break:clone] ${range.confirmed ? 'bg-confirmed-bg text-confirmed' : 'bg-unclear-bg text-unclear'}`}>{source.slice(range.start, end)}</mark></Fragment>
  })}{source.slice(end)}</>
}

function Audit({ result }: { result: Result }) {
  return <div className="grid gap-5">
    {statuses.map(({ key, title, badge, icon }) => <section key={key} aria-labelledby={`finding-${key}`}>
      <h3 id={`finding-${key}`} className={`mb-2.5 inline-flex items-center gap-2 rounded-md px-2.5 py-1 font-mono text-xs font-bold tracking-wide uppercase ${badge}`}>
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />{title}<span>{result[key].length}</span>
      </h3>
      {result[key].length ? <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
        {result[key].map((item, index) => <li key={`${item.label}-${index}`} className="flex items-start gap-3 px-3.5 py-3">
          <span className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-md ${icon}`}><Icon name={key} className="size-4" /></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <p className="text-sm leading-5 font-semibold wrap-anywhere">{item.label}{key === 'unclear' && item.quote && item.quote.length <= 18 && <span className="ml-2 text-unclear">“{item.quote}”</span>}</p>
              {key === 'missing' && <span className="text-sm text-muted">To be confirmed</span>}
            </div>
            {key !== 'missing' && item.note && <p className="mt-1 text-sm leading-5 text-muted">{item.note}</p>}
            {item.quote && (key === 'confirmed' || item.quote.length > 18) && <blockquote className="mt-2 flex w-fit max-w-full items-start gap-2 rounded-md border-l-2 border-line bg-panel px-2.5 py-1.5 text-sm leading-5 text-muted"><Icon name="quote" className="mt-0.5 size-4" /><span className="wrap-anywhere">“{item.quote}”</span></blockquote>}
          </div>
        </li>)}
      </ul> : <p className="rounded-lg border border-line bg-surface px-3.5 py-3 text-sm text-muted">No {title.toLowerCase()} findings.</p>}
    </section>)}
  </div>
}

export default function Workspace() {
  const [source, setSource] = useState(bookingExample)
  const [input, setInput] = useState(bookingExample)
  const [editingSource, setEditingSource] = useState(false)
  const [tab, setTab] = useState(0)
  const [editedDraft, setEditedDraft] = useState<Draft | null>(null)
  const [checked, setChecked] = useState<string[]>([])
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [manualCopy, setManualCopy] = useState('')
  const sourceInput = useRef<HTMLTextAreaElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const copyDialog = useRef<HTMLDialogElement>(null)
  const [result, setResult] = useState(() => auditRequest(bookingExample))
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [replacement, setReplacement] = useState<string | null>(null)
  const replaceDialog = useRef<HTMLDialogElement>(null)
  const worker = useRef<Worker | null>(null)
  const empty = !input.trim()
  const excess = input.length - limit
  const validation = excess > 0 ? `Remove ${excess.toLocaleString()} more character${excess === 1 ? '' : 's'} to analyze this request. Your full text is still here.` : error
  const ready = !busy && !failed && !validation && input === source
  const draft = editedDraft ?? result.draft
  const weightedConfirmed = result.confirmed.length * 5
  const readiness = Math.round(100 * weightedConfirmed / (weightedConfirmed + result.unclear.length * .75 + result.missing.length * 1.5 || 1))
  const questionText = result.questions.map((question, index) => `${index + 1}. ${question}`).join('\n')
  const completed = draft.deliverables.filter(item => checked.includes(item)).length

  useEffect(() => { if (editingSource) sourceInput.current?.focus() }, [editingSource])
  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(''), 2800)
    return () => window.clearTimeout(timer)
  }, [feedback])
  useEffect(() => { if (manualCopy) copyDialog.current?.showModal() }, [manualCopy])
  useEffect(() => { if (replacement !== null) replaceDialog.current?.showModal() }, [replacement])
  useEffect(() => () => worker.current?.terminate(), [])

  function changeInput(value: string) {
    setInput(value); setError(''); setFailed(false); setFeedback('')
    setEditingSource(true)
  }
  function run(value: string, approved = false) {
    if (busy) return
    if (!value.trim() || value.length > limit || !/\p{L}/u.test(value)) {
      setError(!value.trim() ? 'Paste or type a project request before analyzing.' : 'Describe the work you need, not just numbers or symbols.')
      setEditingSource(true)
      sourceInput.current?.focus()
      return
    }
    if (!approved && ((source !== value && (editedDraft || checked.length)) || (input !== source && input.trim() && input !== value))) {
      setReplacement(value)
      return
    }
    setBusy(true); setInput(value); setTab(0); setFailed(false); setError(''); setFeedback('')
    function finish() {
      worker.current?.terminate()
      worker.current = null
      setBusy(false)
    }
    function fail() {
      finish(); setFailed(true); setEditingSource(true)
    }
    try {
      const task = new Worker(new URL('./audit.worker.ts', import.meta.url), { type: 'module' })
      worker.current = task
      task.onmessage = ({ data }: MessageEvent<Result>) => {
        finish()
        if (source !== value) { setEditedDraft(null); setChecked([]) }
        setResult(data); setSource(value); setEditingSource(false)
      }
      task.onerror = event => { event.preventDefault(); fail() }
      task.onmessageerror = fail
      task.postMessage(value)
    } catch { fail() }
  }
  async function copy(text: string, message: string) {
    try { await navigator.clipboard.writeText(text); setFeedback(message) }
    catch { setManualCopy(text) }
  }
  function copyBrief() {
    const checklist = draft.deliverables.map(item => `- [${checked.includes(item) ? 'x' : ' '}] ${item}`).join('\n') || 'To be confirmed'
    const details = draft.details.map(item => `- **${item.label}:** ${item.note}`).join('\n')
    const pending = result.pending.map(item => `- ${item}`).join('\n')
    void copy([`# ${draft.title.trim() || 'Project brief'}`, draft.summary, `## Deliverables\n${checklist}`, details && `## Project details\n${details}`, pending && `## To be confirmed\n${pending}`, questionText && `## Client questions\n${questionText}`].filter(Boolean).join('\n\n'), 'Markdown copied')
  }

  return <>
    <header className="border-b border-line bg-panel">
      <nav aria-label="Workspace navigation" className="mx-auto grid min-h-[76px] w-full max-w-[1600px] grid-cols-1 items-center gap-x-4 gap-y-3 px-4 py-3 sm:grid-cols-[auto_1fr] sm:px-7 lg:grid-cols-[1fr_auto_1fr] lg:px-10">
        <div className="flex items-center gap-2.5 font-bold tracking-[-.035em]">
          <span className="grid size-9 place-items-center rounded-lg bg-brand text-canvas"><Icon name="logo" className="size-5" /></span><span className="text-[21px]">Brief<span className="text-indigo-text">Ready</span></span>
        </div>
        <div className="flex w-fit max-w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-line bg-canvas px-3.5 py-2 sm:justify-self-end lg:justify-self-center" title="An estimate based on the balance of confirmed, unclear, and missing findings.">
          <span className="text-sm font-medium text-muted">Readiness Score: <strong className="ml-0.5 font-mono text-brand">{ready ? `${readiness}%` : '—'}</strong></span>
          <span role="progressbar" aria-label="Readiness score" aria-valuenow={ready ? readiness : undefined} aria-valuemin={0} aria-valuemax={100} className="meter h-3 w-[100px] overflow-hidden bg-control"><span className="block h-full bg-brand transition-[width]" style={{ width: ready ? `${readiness}%` : '0%' }} /></span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 sm:col-span-2 lg:col-span-1 lg:justify-self-end">
          <button className={secondary} disabled={!ready || !questionText} onClick={() => copy(questionText, 'Questions copied')}><Icon name="copy" />{feedback === 'Questions copied' ? feedback : 'Copy Questions'}</button>
          <button className={primary} disabled={busy} onClick={() => run(input)}><Icon name="spark" />{busy ? 'Analyzing…' : 'Analyze Request'}</button>
        </div>
      </nav>
    </header>

    <main className="mx-auto max-w-[1600px] px-4 pt-7 pb-6 sm:px-7 lg:px-10">
      <div className="workspace-heading relative isolate mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <Signal />
          <p className="mb-2 flex items-center gap-2 font-mono text-xs font-bold tracking-[.16em] text-indigo-text uppercase"><span aria-hidden="true" className="h-px w-6 bg-brand" />Project workspace</p>
          <h1 className="text-[29px] leading-tight font-bold tracking-[-.045em] sm:text-[34px]">Request to brief</h1>
          <p className="mt-2 text-sm leading-6 text-muted">Turn a client message into a clear, quote-backed project brief.</p>
        </div>
        <p className="inline-flex items-center gap-2 text-sm text-muted"><Icon name="lock" className="size-4" />Processed in this browser</p>
      </div>

      <div className="grid items-stretch gap-5 lg:grid-cols-2">
        <section aria-labelledby="source-title" className={`${panels} flex flex-col`}>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line p-4 sm:px-5 sm:py-[17px]">
            <div className="flex min-w-0 items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-indigo-line bg-indigo-wash text-indigo-text"><Icon name="source" className="size-5" /></span>
              <div><h2 id="source-title" className="text-base leading-6 font-bold">Original Client Request</h2><p className="text-sm text-muted">The source for every finding.</p></div>
            </div>
            <div className="relative">
              <select aria-label="Load Example" value="" disabled={busy} onChange={event => run(event.target.value)} className={`${secondary} appearance-none pr-9`}>
                <option value="" disabled>Load Example</option>
                <option value={bookingExample}>Booking app</option><option value={example}>Bakery website</option>
              </select>
              <Icon name="down" className="pointer-events-none absolute top-3.5 right-3 size-4 text-muted" />
            </div>
          </div>
          <div className="flex flex-1 flex-col p-4 sm:p-5">
            <div className={`overflow-hidden rounded-lg border bg-surface ${validation ? 'border-missing' : 'border-line'}`}>
              <div className="flex flex-wrap items-center justify-between gap-x-2 border-b border-line bg-panel/55 px-4 py-1">
                <span className="flex items-center gap-2 font-mono text-xs font-bold tracking-[.11em] text-muted uppercase"><Icon name="brief" className="size-4" />Client message</span>
                <div className="flex items-center gap-4 text-sm font-semibold">
                  {input && <button disabled={busy} className="min-h-11 cursor-pointer text-muted hover:text-missing" onClick={() => { changeInput(''); sourceInput.current?.focus() }}>Clear</button>}
                  <button disabled={busy} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-indigo-text hover:underline" onClick={() => { if (editingSource) { setInput(source); setError(''); setFailed(false) }; setEditingSource(!editingSource) }}><Icon name="edit" className="size-4" />{editingSource ? 'Cancel' : 'Edit request'}</button>
                </div>
              </div>
              {editingSource || busy ? <textarea ref={sourceInput} readOnly={busy} aria-label="Client request text" aria-invalid={!!validation} aria-describedby={validation ? 'request-error request-count' : 'request-count'} value={input} onChange={e => changeInput(e.target.value)} className="block min-h-[237px] w-full resize-y px-4 py-5 text-base leading-[1.95] placeholder:text-muted focus-visible:-outline-offset-2 sm:px-5" placeholder="Paste a client email, conversation, or project request here…" />
                : <blockquote className="min-h-[237px] px-4 py-5 text-base leading-[1.95] wrap-anywhere whitespace-pre-wrap sm:px-5"><HighlightedSource source={source} result={result} /></blockquote>}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 text-sm text-muted"><span>{busy ? 'Analyzing request…' : excess === 0 ? 'Character limit reached' : editingSource ? 'Analyze to update the audit' : 'Original wording preserved'}</span><span id="request-count" className={`shrink-0 font-mono tabular-nums ${excess > 0 ? 'font-semibold text-missing' : excess >= -250 ? 'font-semibold text-unclear' : ''}`}>{input.length.toLocaleString()} / 5,000</span></div>
            </div>
            {validation && <p id="request-error" role="alert" className="mt-3 rounded-lg bg-missing-bg p-3 text-sm text-missing">{validation}</p>}
            {editingSource ? <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">{excess >= -250 && excess < 0 ? `${-excess} characters remaining` : 'Include scope, dates and budget if known.'}</p>
              <button disabled={busy} className={primary} onClick={() => run(input)}><Icon name="spark" />{busy ? 'Analyzing…' : 'Analyze Request'}</button>
            </div> : <div className="mt-5 rounded-lg border border-line bg-canvas/50 px-4 py-4">
              <p className="mb-3 text-sm font-semibold">Source highlights</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
                <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-confirmed" />Explicit requirement</span>
                <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-unclear" />Needs clarification</span>
              </div>
            </div>}
            <p className="mt-auto flex gap-2 pt-5 text-sm leading-5 text-muted"><Icon name="lock" className="mt-0.5 size-4" />Your request and edits stay in this tab. Copy the brief to save it.</p>
          </div>
        </section>

        <section aria-labelledby="audit-title" className={`${panels} flex flex-col`}>
          <div className="flex items-start gap-3 px-4 pt-[17px] sm:px-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-indigo-line bg-indigo-wash text-indigo-text"><Icon name="audit" className="size-5" /></span>
            <div><h2 id="audit-title" className="text-base leading-6 font-bold">Structured Brief Audit</h2><p className="text-sm text-muted">Review what’s ready and what needs an answer.</p></div>
          </div>
          {!ready ? <div className="flex-1 p-5">
            {busy ? <AuditLoading /> : failed ?
              <Notice icon="unclear" title="Analysis couldn’t finish" tone="error" action={<button className={secondary} onClick={() => run(input, true)}>Try again</button>}>Your request is still in the editor. Retry the analysis or cancel to restore the previous audit.</Notice>
              : empty ? <Notice icon="source" title="Waiting for a client request" action={<button className={secondary} onClick={() => run(bookingExample)}>Load booking example</button>}>Paste a message and select Analyze Request to see the confirmed scope, open decisions and client questions here.</Notice>
              : validation ? <Notice icon="edit" title={excess > 0 ? 'Request is too long' : 'Check your request'} tone="error" action={<button className={secondary} onClick={() => sourceInput.current?.focus()}>Return to editor</button>}>{excess > 0 ? 'Keep the project requirements and remove unrelated conversation to fit the 5,000-character limit.' : 'Include a written description of what the client wants to build.'}</Notice>
              : <Notice icon="audit" title="Request changed">Analyze the updated message to refresh the score, brief and checklist. Cancel to go back to the previous audit.</Notice>}
          </div> : <>
          <div role="tablist" aria-label="Brief views" className="mx-4 mt-4 grid grid-cols-2 gap-1 rounded-lg border border-line bg-canvas p-1 sm:mx-5 sm:grid-cols-[.75fr_1.1fr_.95fr_1.3fr]">
            {tabs.map(([label, icon], index) => <button key={label} type="button" ref={node => { tabRefs.current[index] = node }} role="tab" aria-selected={tab === index} aria-controls="brief-view" id={`view-${index}`} tabIndex={tab === index ? 0 : -1}
              onClick={() => setTab(index)} onKeyDown={event => {
                const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1
                if (next !== -1) { event.preventDefault(); setTab(next); tabRefs.current[next]?.focus() }
              }}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-md px-1.5 text-center text-sm leading-tight font-semibold ${tab === index ? 'bg-indigo-wash text-brand ring-1 ring-inset ring-indigo-line' : 'text-muted hover:bg-panel hover:text-ink'}`}><Icon name={icon} className="size-4" />{label}</button>)}
          </div>
          <div id="brief-view" role="tabpanel" aria-labelledby={`view-${tab}`} tabIndex={0} className="flex-1 px-4 pt-4 pb-5 sm:px-5">
            {tab === 0 && <>
              {!result.confirmed.length && <div className="mb-4 rounded-lg bg-unclear-bg p-4 text-sm text-unclear"><strong>No confirmed requirements yet.</strong> Check the questions below before committing to scope. <button className="cursor-pointer font-semibold underline" onClick={() => { setTab(3); tabRefs.current[3]?.focus() }}>View client questions</button></div>}
              <Audit result={result} />
            </>}
            {tab === 1 && <div className="grid gap-4">
              <label className="grid gap-2 text-sm font-semibold">Project title<input className={field} value={draft.title} maxLength={160} onChange={e => setEditedDraft({ ...draft, title: e.target.value })} /></label>
              <label className="grid gap-2 text-sm font-semibold">Confirmed scope<textarea className={field} rows={4} value={draft.summary} onChange={e => setEditedDraft({ ...draft, summary: e.target.value })} /></label>
              {draft.details.map((item, index) => <label key={index} className="grid gap-2 text-sm font-semibold">{item.label}<input className={field} value={item.note} onChange={e => setEditedDraft({ ...draft, details: draft.details.map((detail, i) => i === index ? { ...detail, note: e.target.value } : detail) })} /></label>)}
              <section className="rounded-lg border border-line bg-surface p-4"><h3 className="text-sm font-semibold text-unclear">To be confirmed</h3><ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted">{result.pending.map(item => <li key={item}>{item}</li>)}</ul>{!result.pending.length && <p className="mt-2 text-sm text-muted">No open decisions found.</p>}</section>
            </div>}
            {tab === 2 && (draft.deliverables.length ? <section className="rounded-lg border border-line bg-surface p-4">
              <h3 className="mb-2 flex flex-wrap justify-between gap-2 text-sm font-semibold">Confirmed deliverables <span aria-live="polite" className="font-medium text-muted">{completed} of {draft.deliverables.length} complete</span></h3>
              <ul className="divide-y divide-line">{draft.deliverables.map(item => <li key={item}><label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm wrap-anywhere"><input className="size-5 shrink-0 accent-brand" type="checkbox" checked={checked.includes(item)} onChange={() => setChecked(prev => prev.includes(item) ? prev.filter(value => value !== item) : [...prev, item])} /><span className={checked.includes(item) ? 'text-muted line-through' : ''}>{item}</span></label></li>)}</ul>
              {completed === draft.deliverables.length && <p role="status" className="mt-3 flex items-center gap-2 rounded-lg bg-confirmed-bg p-3 text-sm font-semibold text-confirmed"><Icon name="confirmed" />All confirmed deliverables complete</p>}
            </section> : <Notice icon="list" title="No deliverables to check off" action={<button className={secondary} onClick={() => { setTab(3); tabRefs.current[3]?.focus() }}>View client questions</button>}>Ask the client to name the specific outputs they need, then update the request.</Notice>)}
            {tab === 3 && (result.questions.length ? <section className="rounded-lg border border-line bg-surface p-4"><h3 className="text-sm font-semibold">Prioritized follow-up questions</h3><p className="mt-1 text-sm text-muted">Start with the decisions that most affect the brief.</p>
              <ol className="mt-3 divide-y divide-line">{result.questions.map((item, i) => <li key={item} className="flex gap-3 py-3 text-sm leading-6 wrap-anywhere"><span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-panel text-xs font-semibold text-indigo-text">{i + 1}</span>{item}</li>)}</ol>
            </section> : <Notice icon="confirmed" tone="success" title="No open questions found" action={<button className={secondary} onClick={() => { setTab(1); tabRefs.current[1]?.focus() }}>Review brief</button>}>Compare the draft with the original request before sharing it with your client.</Notice>)}
          </div>
          <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-b-xl border-t border-line bg-panel px-4 py-2.5 sm:px-5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted" aria-label="Finding counts">
              {statuses.map(({ key, title, dot }) => <span key={key} className="flex items-center gap-1.5"><span className={`size-1.5 rounded-full ${dot}`} />{result[key].length} {title}</span>)}
            </div>
            <button className={secondary} onClick={copyBrief}><Icon name="markdown" />{feedback === 'Markdown copied' ? feedback : 'Copy Brief as Markdown'}</button>
          </div>
          </>}
        </section>
      </div>
    </main>
    <p className="sr-only" role="status">{failed ? 'Analysis failed. Try again.' : feedback}</p>
    {replacement !== null && <dialog ref={replaceDialog} aria-labelledby="replace-title" onClose={() => setReplacement(null)} className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-line bg-panel p-6 text-ink shadow-xl backdrop:bg-black/65">
      <h2 id="replace-title" className="text-lg font-bold">Replace your current work?</h2>
      <p className="my-4 text-sm leading-6 text-muted">Continuing replaces the current request and any draft edits or checklist progress. Cancel to keep your work.</p>
      <div className="flex flex-wrap justify-end gap-3">
        <button autoFocus className={secondary} onClick={() => replaceDialog.current?.close()}>Cancel</button>
        <button className={primary} onClick={() => { replaceDialog.current?.close(); run(replacement, true) }}>Replace and analyze</button>
      </div>
    </dialog>}
    {manualCopy && <dialog ref={copyDialog} aria-labelledby="copy-dialog-title" onClose={() => setManualCopy('')} className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-xl rounded-xl border border-line bg-panel p-5 text-ink shadow-xl backdrop:bg-black/65">
      <h2 className="text-lg font-bold" id="copy-dialog-title">Copy text</h2><p className="my-3 text-sm text-muted">Clipboard access is unavailable. Select and copy the text below.</p>
      <textarea aria-label="Text to copy" className={field} rows={8} readOnly value={manualCopy} autoFocus onFocus={e => e.currentTarget.select()} />
      <form method="dialog" className="mt-4 flex justify-end"><button className={secondary}>Done</button></form>
    </dialog>}
  </>
}
