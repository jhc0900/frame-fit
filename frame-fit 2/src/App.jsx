import React, { useEffect, useMemo, useState } from 'react';
import config from './data/config.json';
import reviews from './data/reviews.json';
import BodyFitReportModal, { BODY_PARTS, BOTTOM_SIZES, CATEGORIES, FIT_STYLES, TOP_SIZES, WORKOUT_TYPES, buildFitAnalysis } from './components/BodyFitReportModal';

const STORAGE_KEY = 'frame_fit_athlete_state_v1';
const DEFAULT_STATE = {
  height: 175,
  weight: 92,
  workoutType: '웨이트·벌크업',
  frameTypes: ['shoulder', 'back', 'thigh'],
  fitPreference: 'semiover',
  category: '전체 옷',
  topSizePref: '자동 계산',
  bottomSizePref: '자동 계산',
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const p = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...p,
      height: Number(p.height) || DEFAULT_STATE.height,
      weight: Number(p.weight) || DEFAULT_STATE.weight,
      workoutType: p.workoutType || DEFAULT_STATE.workoutType,
      frameTypes: Array.isArray(p.frameTypes) ? p.frameTypes : DEFAULT_STATE.frameTypes,
      fitPreference: p.fitPreference || DEFAULT_STATE.fitPreference,
      category: p.category || DEFAULT_STATE.category,
      topSizePref: p.topSizePref || DEFAULT_STATE.topSizePref,
      bottomSizePref: p.bottomSizePref || DEFAULT_STATE.bottomSizePref,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function SpecSlider({ label, unit, min, max, value, onChange }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  const commit = () => {
    const n = Number(String(text).replace(/\D/g, ''));
    if (!n) return setText(String(value));
    const c = Math.min(max, Math.max(min, n));
    onChange(c);
    setText(String(c));
  };

  return (
    <div className="mb-4">
      <div className="mb-1.5 flex items-end justify-between">
        <span className="text-sm font-bold text-ink">{label}</span>
        <label className="text-xs text-sub">
          <input
            inputMode="numeric"
            aria-label={label}
            value={text}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '');
              setText(v);
              const num = Number(v);
              if (v !== '' && num >= min && num <= max) onChange(num);
            }}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && commit()}
            className="mr-1 w-20 border-b border-ink bg-transparent text-right text-2xl font-extrabold text-ink focus:outline-none"
          />
          {unit}
        </label>
      </div>
      <input
        type="range"
        aria-label={`${label} 슬라이더`}
        min={min}
        max={max}
        value={Math.min(max, Math.max(min, Number(value) || min))}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer"
      />
    </div>
  );
}

function ReviewCard({ item }) {
  const [open, setOpen] = useState(false);
  const ok = (item?.result || item?.status) === 'success';
  const tips = item?.tips && typeof item.tips === 'object' ? Object.entries(item.tips) : [];

  return (
    <article className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="p-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-sub">{[item?.category, item?.spec].filter(Boolean).join(' · ') || '운동인 기록'}</span>
          <span className={`rounded-full px-2.5 py-0.5 font-semibold ${ok ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
            {ok ? '추천' : '주의'}
          </span>
        </div>
        <h3 className="text-base font-bold text-ink">{item?.title || item?.name || '체형 실전 핏 기록'}</h3>
        {item?.summary && <p className="mt-1.5 text-sm text-sub">{item.summary}</p>}
        <button type="button" onClick={() => setOpen((p) => !p)} className="mt-4 w-full rounded-lg border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink hover:bg-gray-100">
          {open ? '체크포인트 닫기' : '체크포인트 보기'}
        </button>
      </div>
      <div className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          {tips.length > 0 ? (
            <dl className="space-y-2 border-t border-line bg-paper p-4 text-sm">
              {tips.map(([k, v]) => <div key={k}><dt className="font-bold text-ink">{k}</dt><dd className="text-sub">{String(v)}</dd></div>)}
            </dl>
          ) : (
            <div className="border-t border-line bg-paper p-4 text-xs text-sub">{item?.note || item?.comment || '분석표에서 내 스펙과 비교해 보세요.'}</div>
          )}
        </div>
      </div>
    </article>
  );
}

export default function App() {
  const [me, setMe] = useState(loadState);
  const [status, setStatus] = useState('all');
  const [modal, setModal] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const updateSpec = (patch) => setMe((prev) => ({ ...prev, ...patch }));
  const setField = (k, v) => updateSpec({ [k]: v });
  const toggleFrame = (id) =>
    setMe((prev) => ({
      ...prev,
      frameTypes: prev.frameTypes.includes(id) ? prev.frameTypes.filter((x) => x !== id) : [...prev.frameTypes, id],
    }));

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(me)); } catch {}
  }, [me]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { setModal(false); setReportOpen(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const list = useMemo(() => (Array.isArray(reviews) ? reviews : []), []);
  const filtered = useMemo(
    () => list.filter((r) => {
      const cOk = me.category === '전체 옷' || String(r?.category || '').includes(me.category) || String(r?.category || '').includes(me.category.split('·')[0]);
      const sOk = status === 'all' || (r?.result || r?.status || 'success') === status;
      return cOk && sOk;
    }),
    [list, me.category, status]
  );

  const formula = useMemo(() => buildFitAnalysis(me, list), [me, list]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="mx-auto flex max-w-4xl items-start justify-between gap-4 px-4 pt-8 pb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight">{config?.brandName || 'FRAME FIT'}</h1>
          <p className="mt-1 text-sm text-sub">모든 운동인을 위한 체형·종목별 실전 사이즈 & 핏 아카이브</p>
        </div>
        <button type="button" onClick={() => setModal(true)} className="shrink-0 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-gray-50">기준 스펙</button>
      </header>

      <main className="mx-auto max-w-4xl space-y-8 px-4">
        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">1. 내 운동 종목과 체형 입력</h2>
            <span className="text-xs font-semibold text-sub">BMI {formula.bmi} · {formula.bodyType}</span>
          </div>

          <div className="mb-5">
            <div className="mb-2 text-xs font-bold text-sub">주력 운동 종목</div>
            <div className="flex flex-wrap gap-2">
              {WORKOUT_TYPES.map((wItem) => {
                const active = me.workoutType === wItem;
                return <button key={wItem} type="button" onClick={() => setField('workoutType', wItem)} className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:bg-gray-50'}`}>{wItem}</button>;
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SpecSlider label="키" unit="cm" min={150} max={205} value={me.height} onChange={(v) => setField('height', v)} />
            <SpecSlider label="체중" unit="kg" min={45} max={145} value={me.weight} onChange={(v) => setField('weight', v)} />
          </div>

          <div className="mb-5">
            <div className="mb-2 text-xs font-bold text-sub">체형 특징 ({me.frameTypes.length}개 선택)</div>
            <div className="flex flex-wrap gap-2">
              {BODY_PARTS.map((opt) => {
                const active = me.frameTypes.includes(opt.id);
                return <button key={opt.id} type="button" onClick={() => toggleFrame(opt.id)} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:bg-gray-50'}`}>{opt.label}</button>;
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-bold text-sub">선호 핏 스타일</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {FIT_STYLES.map((opt) => {
                const active = me.fitPreference === opt.id;
                return <button key={opt.id} type="button" onClick={() => setField('fitPreference', opt.id)} className={`rounded-lg border px-3.5 py-2 text-left text-xs font-semibold transition ${active ? 'border-ink bg-paper text-ink ring-1 ring-ink' : 'border-line bg-white text-sub hover:bg-gray-50'}`}>{opt.label}</button>;
              })}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">2. 상·하의 사이즈 가이드</h2>
              <p className="mt-0.5 text-xs text-sub">상의와 하의를 분리해 보여줍니다. 직접 기준선을 지정할 수도 있어요.</p>
            </div>
            <button type="button" onClick={() => setReportOpen(true)} className="rounded-lg bg-ink px-4 py-2 text-xs font-bold text-white hover:opacity-90">
              분석표 열기
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-paper p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-sub">상의 · 아우터</span>
                <select aria-label="상의 기준 선택" value={me.topSizePref} onChange={(e) => setField('topSizePref', e.target.value)} className="rounded border border-line bg-white px-2 py-1 text-xs font-semibold text-ink">
                  {TOP_SIZES.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="mt-2 text-base font-extrabold text-ink">{formula.topSize}</div>
              <p className="mt-1 text-xs text-sub">{formula.upperLevel} · {formula.upperTip}</p>
            </div>

            <div className="rounded-xl border border-line bg-paper p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-sub">하의 (인치 · 핏)</span>
                <select aria-label="하의 기준 선택" value={me.bottomSizePref} onChange={(e) => setField('bottomSizePref', e.target.value)} className="rounded border border-line bg-white px-2 py-1 text-xs font-semibold text-ink">
                  {BOTTOM_SIZES.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="mt-2 text-base font-extrabold text-ink">{formula.bottomSize}</div>
              <p className="mt-1 text-xs text-sub">{formula.lowerLevel} · {formula.lowerTip}</p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold">3. 옷 종류별 실전 기록</h2>
            <span className="text-xs font-semibold text-sub">볼 옷 종류 선택</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((t) => (
              <button key={t} type="button" onClick={() => setField('category', t)} className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold ${me.category === t ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:bg-gray-50'}`}>
                {t}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-xl border border-line bg-white p-1.5 text-xs font-semibold">
            {[{ id: 'all', label: '전체' }, { id: 'success', label: '추천만' }, { id: 'fail', label: '주의만' }].map((st) => (
              <button key={st.id} type="button" onClick={() => setStatus(st.id)} className={`rounded-lg py-2 transition ${status === st.id ? 'bg-ink text-white' : 'text-sub hover:text-ink'}`}>
                {st.label}
              </button>
            ))}
          </div>

          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">{filtered.map((r, i) => <ReviewCard key={r?.id || i} item={r} />)}</div>
          ) : (
            <div className="rounded-xl border border-line bg-white p-8 text-center text-sm text-sub">아직 등록된 기록이 없습니다. 분석표에서 내 체형 결과를 바로 복사해 보세요.</div>
          )}
        </section>
      </main>

      <footer className="mx-auto mt-10 max-w-4xl border-t border-line px-4 pt-6 pb-10">
        <div className="flex justify-center">
          <button type="button" onClick={() => setReportOpen(true)} className="w-full rounded-xl bg-ink px-6 py-3.5 text-center text-sm font-bold text-white hover:opacity-90 sm:w-auto">
            내 체형·사이즈 분석표 만들기
          </button>
        </div>
        {config?.affiliateNotice && <p className="mt-4 text-center text-xs text-gray-500">{config.affiliateNotice}</p>}
      </footer>

      {modal && (
        <div role="dialog" aria-modal="true" aria-label="기준 스펙" className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 p-6" onClick={() => setModal(false)}>
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-ink">운영자 실측 기준</h2>
            <p className="my-3 text-sm text-sub">{config?.baseline || '175cm / 92kg 기준 실착 사이즈 및 핏 기록'}</p>
            <button type="button" autoFocus onClick={() => setModal(false)} className="w-full rounded-lg bg-ink py-2.5 text-sm font-semibold text-white">닫기</button>
          </div>
        </div>
      )}

      <BodyFitReportModal isOpen={reportOpen} onClose={() => setReportOpen(false)} spec={me} onChangeSpec={updateSpec} reviews={list} />
    </div>
  );
}
