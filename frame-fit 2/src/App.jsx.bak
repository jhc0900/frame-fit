import { useEffect, useState } from 'react'
import config from './data/config.json'
import reviews from './data/reviews.json'

const KEY = 'framefit-v1'
const DEFAULTS = { height: 175, weight: 92, frames: ['upper', 'thigh'], pref: 'neat' }
const FRAMES = [['upper', '어깨·가슴 두꺼움'], ['arm', '등·팔뚝 굵음'], ['thigh', '허벅지·둔근 발달'], ['short', '기장 짧게 떨어지는 게 좋음']]
const PREFS = [['neat', '단정·미니멀 (정사이즈~세미오버)'], ['relaxed', '여유 있는 실루엣 (릴랙스/와이드)']]
const CATS = [['all', '전체'], ['outer', '코트·아우터'], ['knit', '니트·터틀넥'], ['shirt', '셔츠'], ['pants', '바지']]
const STATUS = [['all', '전체 보기'], ['success', '성공(추천)만'], ['fail', '실패(주의)만']]
const CHECKS = { outer: ['코트·아우터', '가슴단면, 어깨너비, 소매통(암홀)'], pants: ['바지', '허벅지단면, 밑위길이, 밑단너비'], knit: ['니트·셔츠', '가슴단면, 어깨선, 총장'] }

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    return s && Array.isArray(s.frames) ? { ...DEFAULTS, ...s } : DEFAULTS
  } catch { return DEFAULTS }
}

// 참고용 추정 공식. 숫자를 바꾸면 추천이 바뀝니다.
function formula({ height, weight, frames, pref }) {
  const upper = frames.includes('upper') || frames.includes('arm')
  const thigh = frames.includes('thigh')
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
  const top = clamp(95 + Math.floor((weight - 68) / 12) * 5 - (upper ? 0 : 5), 90, 120)
  const waist = clamp(30 + Math.floor((weight - 68) / 12) * 2 - (thigh ? 0 : 2), 28, 42)
  const warnings = []
  if (upper) warnings.push(`슬림핏 ${top - 5} 이하는 어깨·가슴·팔 끼임 확률이 높아요.`)
  if (thigh) warnings.push('스키니·슬림 스트레이트는 허벅지와 엉덩이가 당길 수 있어요.')
  if (frames.includes('short')) warnings.push('롱 기장은 총장 실측을 먼저 확인하세요.')
  if (height >= 183) warnings.push('소매와 총장이 짧지 않은지 확인하세요.')
  if (height <= 168) warnings.push('큰 사이즈는 소매와 기장이 길 수 있어요.')
  if (pref === 'relaxed') warnings.push('여유 핏도 어깨선이 지나치게 내려오면 부해 보여요.')
  if (!warnings.length) warnings.push('사이즈 표기보다 실측을 먼저 비교하세요.')
  return { top: `${top}~${top + 5}`, waist: `${waist}~${waist + 2}`, warnings }
}

const Chip = ({ on, children, ...p }) => (
  <button type="button" aria-pressed={on} {...p}
    className={`rounded-full border px-4 py-2 text-sm transition ${on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-sub'}`}>{children}</button>
)
const Card = ({ className = '', children }) => <section className={`rounded-xl border border-line bg-white p-5 ${className}`}>{children}</section>

function Measure({ label, unit, value, min, max, onChange }) {
  const [text, setText] = useState(String(value))
  useEffect(() => setText(String(value)), [value])
  const commit = () => {
    const n = Number(text)
    const next = text && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : value
    onChange(next); setText(String(next))
  }
  return (
    <div className="mb-5">
      <div className="mb-2 flex items-end justify-between">
        <span className="font-semibold">{label}</span>
        <label className="text-sm text-sub">
          <input inputMode="numeric" aria-label={label} value={text}
            onChange={e => {
              const v = e.target.value.replace(/\D/g, ''); setText(v)
              if (v >= min && v <= max && v.length > 1) onChange(Number(v))
            }}
            onBlur={commit} onKeyDown={e => e.key === 'Enter' && commit()}
            className="mr-1 w-20 border-b border-ink bg-transparent text-right text-3xl font-bold text-ink" />{unit}
        </label>
      </div>
      <input type="range" aria-label={`${label} 슬라이더`} min={min} max={max} value={value}
        onChange={e => onChange(Number(e.target.value))} className="w-full" />
    </div>
  )
}

function Review({ r, onMissing }) {
  const [open, setOpen] = useState(false)
  const good = r.result === 'success'
  const ready = r.link && r.link !== '#'
  const buy = 'flex-1 rounded-lg bg-ink py-3 text-center text-sm font-semibold text-white'
  return (
    <article className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="p-5">
        <div className="flex items-center gap-2 text-xs">
          <span className={`rounded px-2 py-1 font-bold text-white ${good ? 'bg-ok' : 'bg-warn'}`}>{good ? '성공 · 추천' : '실패 · 주의'}</span>
          <span className="rounded border border-line px-2 py-1 text-sub">{CATS.find(c => c[0] === r.category)?.[1]}</span>
        </div>
        <p className="mt-4 text-sm text-sub">{r.brand}</p>
        <h3 className="text-xl font-bold tracking-tight">{r.name}</h3>
        <p className="mt-1 text-sm text-sub">{r.size ? `${r.size} 착용` : '착용 사이즈 입력 예정'}, 기준 {r.base}</p>
        <dl className="my-4 divide-y divide-line border-y border-line text-sm">
          {r.fit.map(([part, feel]) => (
            <div key={part} className="flex items-center justify-between py-2">
              <dt className="text-sub">{part}</dt>
              <dd className="flex items-center gap-2 font-semibold"><i className={`h-2 w-2 rounded-full ${good ? 'bg-ok' : 'bg-warn'}`} />{feel}</dd>
            </div>
          ))}
        </dl>
        <p className="leading-relaxed">{r.comment}</p>
        <div className="mt-5 flex gap-2">
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex-1 rounded-lg border border-ink py-3 text-sm font-semibold">{open ? '상세 접기' : '상세 실측·팁 보기'}</button>
          {ready
            ? <a href={r.link} target="_blank" rel="sponsored noopener noreferrer" className={buy}>최저가 / 구매처 보기</a>
            : <button type="button" onClick={onMissing} className={buy}>최저가 / 구매처 보기</button>}
        </div>
      </div>
      <div className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <dl className="space-y-3 border-t border-line bg-paper p-5 text-sm">
            {Object.entries(r.tips).map(([k, v]) => <div key={k}><dt className="font-bold">{k}</dt><dd className="text-sub">{v}</dd></div>)}
          </dl>
        </div>
      </div>
    </article>
  )
}

export default function App() {
  const [me, setMe] = useState(load)
  const [cat, setCat] = useState('all')
  const [status, setStatus] = useState('all')
  const [modal, setModal] = useState(false)
  const [toast, setToast] = useState('')
  const set = (k, v) => setMe(m => ({ ...m, [k]: v }))

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(me)) } catch {} }, [me])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2000)
    return () => clearTimeout(t)
  }, [toast])
  useEffect(() => {
    const esc = e => e.key === 'Escape' && setModal(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])

  const f = formula(me)
  const checkKey = cat === 'shirt' ? 'knit' : cat
  const checks = cat === 'all' ? Object.values(CHECKS) : [CHECKS[checkKey]]
  const list = reviews.filter(r => (cat === 'all' || r.category === cat) && (status === 'all' || r.result === status))
  const inquiry = 'block w-full rounded-lg bg-ink py-4 text-center font-semibold text-white'

  return (
    <div className="mx-auto max-w-[640px] px-4 pb-10">
      <header className="flex items-start justify-between gap-3 border-b-2 border-ink py-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter">{config.brandName}</h1>
          <p className="mt-1 text-sm text-sub">{config.subtitle}</p>
        </div>
        <button type="button" onClick={() => setModal(true)} className="shrink-0 rounded-full border border-line bg-white px-3 py-2 text-xs">기준 체형</button>
      </header>

      <main className="space-y-4 pt-6">
        <Card>
          <h2 className="mb-5 text-lg font-bold">내 체형과 고민</h2>
          <Measure label="키" unit="cm" min={150} max={200} value={me.height} onChange={v => set('height', v)} />
          <Measure label="체중" unit="kg" min={50} max={140} value={me.weight} onChange={v => set('weight', v)} />
          <p className="mb-2 text-sm font-semibold">프레임 타입 (여러 개 선택)</p>
          <div className="flex flex-wrap gap-2">
            {FRAMES.map(([id, label]) => <Chip key={id} on={me.frames.includes(id)} onClick={() => set('frames', me.frames.includes(id) ? me.frames.filter(x => x !== id) : [...me.frames, id])}>{label}</Chip>)}
          </div>
          <p className="mb-2 mt-5 text-sm font-semibold">선호 핏</p>
          <div className="flex flex-wrap gap-2">
            {PREFS.map(([id, label]) => <Chip key={id} on={me.pref === id} onClick={() => set('pref', id)}>{label}</Chip>)}
          </div>
        </Card>

        <nav className="space-y-3 pt-4" aria-label="결과 필터">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {CATS.map(([id, label]) => <span key={id} className="shrink-0"><Chip on={cat === id} onClick={() => setCat(id)}>{label}</Chip></span>)}
          </div>
          <div className="grid grid-cols-3 rounded-lg border border-line bg-white p-1">
            {STATUS.map(([id, label]) => <button type="button" key={id} aria-pressed={status === id} onClick={() => setStatus(id)} className={`rounded-md py-2 text-sm ${status === id ? 'bg-ink text-white' : 'text-sub'}`}>{label}</button>)}
          </div>
        </nav>

        <Card className="!border-ink">
          <h2 className="text-lg font-bold">내 사이즈 공식</h2>
          <div className="my-4 grid grid-cols-2 divide-x divide-line">
            <div><p className="text-sm text-sub">상의</p><p className="text-4xl font-black tracking-tight">{f.top}</p></div>
            <div className="pl-5"><p className="text-sm text-sub">하의 (인치)</p><p className="text-4xl font-black tracking-tight">{f.waist}</p></div>
          </div>
          <h3 className="mb-1 text-sm font-bold">꼭 확인할 실측</h3>
          {checks.map(([name, items]) => <p key={name} className="text-sm leading-7"><b className="mr-2">{name}</b>{items}</p>)}
          <ul className="mt-4 space-y-1 border-t border-line pt-3 text-sm text-warn">{f.warnings.map(w => <li key={w}>{w}</li>)}</ul>
          <p className="mt-3 text-xs text-gray-500">키·체중 기반의 참고용 추정치예요. 브랜드마다 달라 실측 확인이 필요해요.</p>
        </Card>

        <h2 className="pt-6 text-2xl font-black tracking-tight">실착 검증 아카이브 <span className="text-base font-medium text-sub">{list.length}건</span></h2>
        <p className="text-xs text-sub">{config.affiliateNotice}</p>
        {list.map(r => <Review key={r.id} r={r} onMissing={() => setToast('링크 준비 중입니다')} />)}
        {!list.length && <Card className="text-center text-sm text-sub">조건에 맞는 후기가 아직 없어요. 필터를 ‘전체’로 바꿔 보세요.</Card>}
      </main>

      <footer className="mt-10 border-t border-line pt-6">
        {config.inquiryUrl
          ? <a href={config.inquiryUrl} target="_blank" rel="noopener noreferrer" className={inquiry}>내 체형 사이즈 물어보기</a>
          : <button type="button" onClick={() => setToast('링크 준비 중입니다')} className={inquiry}>내 체형 사이즈 물어보기</button>}
        <p className="mt-4 text-center text-xs text-gray-500">{config.affiliateNotice}</p>
      </footer>

      {modal && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 p-6" onClick={() => setModal(false)}>
          <div role="dialog" aria-modal="true" aria-label="기준 체형" className="w-full max-w-sm rounded-xl bg-white p-6" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold">운영자 실측 기준</h2>
            <p className="my-3 text-sub">{config.baseline}</p>
            <button type="button" autoFocus onClick={() => setModal(false)} className="w-full rounded-lg bg-ink py-3 text-white">닫기</button>
          </div>
        </div>
      )}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center">
        {toast && <span className="rounded-full bg-ink px-5 py-3 text-sm text-white">{toast}</span>}
      </div>
    </div>
  )
}
