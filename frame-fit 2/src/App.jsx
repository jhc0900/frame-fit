import React, { useEffect, useMemo, useState } from 'react';
import config from './data/config.json';
import reviews from './data/reviews.json';
import BodyFitReportModal from './components/BodyFitReportModal';

const STORAGE_KEY = 'frame_fit_user_state_v3';
const DEFAULT_STATE = {
  height: 175,
  weight: 92,
  frameTypes: ['shoulder', 'back', 'thigh'],
  fitPreference: 'semiover',
  category: '전체 기준',
  topSizePref: '자동 추천',
  bottomSizePref: '자동 추천',
};

const FRAME_OPTIONS = [
  { id: 'shoulder', label: '어깨·가슴 두꺼움' },
  { id: 'back', label: '등·광배 굵음' },
  { id: 'traps', label: '승모근·목둘레 발달' },
  { id: 'arm', label: '팔·소매 끼임 주의' },
  { id: 'thigh', label: '허벅지·둔근 발달' },
  { id: 'hip', label: '골반·엉덩이 볼륨' },
  { id: 'short_length', label: '기장 짧게 떨어지는 게 좋음' },
  { id: 'long_limb', label: '팔·다리 기장 여유 필요' },
];

const FIT_OPTIONS = [
  { id: 'clean', label: '단정 미니멀 (정사이즈)' },
  { id: 'semiover', label: '세미오버 (여유 있되 단정)' },
  { id: 'relaxed', label: '릴랙스·오버핏 (넉넉한 상체)' },
  { id: 'wide', label: '와이드·스트레이트 (여유 하체/기장)' },
];

const CATEGORY_TABS = ['전체', '코트·아우터', '니트·터틀넥', '셔츠', '바지'];
const TOP_SIZE_OPTIONS = ['자동 추천', '100', '105', '110', '115 이상'];
const BOTTOM_SIZE_OPTIONS = ['자동 추천', '30~31인치 (S~M)', '32~33인치 (M~L)', '34인치 이상 (L~XL+)'];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      height: Number(parsed.height) || DEFAULT_STATE.height,
      weight: Number(parsed.weight) || DEFAULT_STATE.weight,
      frameTypes: Array.isArray(parsed.frameTypes) ? parsed.frameTypes : DEFAULT_STATE.frameTypes,
      fitPreference: parsed.fitPreference || DEFAULT_STATE.fitPreference,
      category: parsed.category || DEFAULT_STATE.category,
      topSizePref: parsed.topSizePref || DEFAULT_STATE.topSizePref,
      bottomSizePref: parsed.bottomSizePref || DEFAULT_STATE.bottomSizePref,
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
    <div className="mb-5">
      <div className="mb-2 flex items-end justify-between">
        <span className="font-semibold">{label}</span>
        <label className="text-sm text-sub">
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
            className="mr-1 w-20 border-b border-ink bg-transparent text-right text-3xl font-bold text-ink focus:outline-none"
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
  const ok = (item.result || item.status) === 'success';
  const tips = item.tips && typeof item.tips === 'object' ? Object.entries(item.tips) : [];

  return (
    <article className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="p-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-sub">
            {[item.category, item.spec].filter(Boolean).join(' · ') || '체형 핏 가이드'}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 font-semibold ${
              ok ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {ok ? '추천 / 성공' : '주의 / 실패'}
          </span>
        </div>
        <h3 className="text-base font-bold text-ink">{item.title || item.name || '체형 실전 핏 기록'}</h3>
        {item.summary && <p className="mt-1.5 text-sm text-sub">{item.summary}</p>}
        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          className="mt-4 w-full rounded-lg border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink hover:bg-gray-100"
        >
          {open ? '체크포인트 닫기' : '체크포인트 보기'}
        </button>
      </div>
      <div className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          {tips.length > 0 ? (
            <dl className="space-y-2 border-t border-line bg-paper p-4 text-sm">
              {tips.map(([k, v]) => (
                <div key={k}>
                  <dt className="font-bold text-ink">{k}</dt>
                  <dd className="text-sub">{String(v)}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <div className="border-t border-line bg-paper p-4 text-xs text-sub">
              {item.note || item.comment || '인바디 스타일 분석표에서 내 스펙과 비교해 보세요.'}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default function App() {
  const [me, setMe] = useState(loadState);
  const [cat, setCat] = useState('전체');
  const [status, setStatus] = useState('all');
  const [modal, setModal] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const updateSpec = (patch) => setMe((prev) => ({ ...prev, ...patch }));
  const setField = (k, v) => updateSpec({ [k]: v });
  const toggleFrame = (id) =>
    setMe((prev) => ({
      ...prev,
      frameTypes: prev.frameTypes.includes(id)
        ? prev.frameTypes.filter((x) => x !== id)
        : [...prev.frameTypes, id],
    }));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(me));
    } catch {}
  }, [me]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setModal(false);
        setReportOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const list = useMemo(() => (Array.isArray(reviews) ? reviews : []), []);
  const filtered = useMemo(
    () =>
      list.filter((r) => {
        const cOk =
          cat === '전체' ||
          String(r.category || '').includes(cat) ||
          String(r.category || '').includes(cat.split('·')[0]);
        const sOk = status === 'all' || (r.result || r.status || 'success') === status;
        return cOk && sOk;
      }),
    [list, cat, status]
  );

  const formula = useMemo(() => {
    const h = Number(me.height) || 175;
    const w = Number(me.weight) || 92;
    const bmi = Number((w / ((h / 100) * (h / 100))).toFixed(1));
    const upper = me.frameTypes.some((t) => ['shoulder', 'back', 'traps', 'arm'].includes(t));
    const lower = me.frameTypes.some((t) => ['thigh', 'hip'].includes(t));

    const topSize =
      me.topSizePref !== '자동 추천'
        ? `${me.topSizePref} 기준`
        : w >= 95 || bmi >= 30
          ? me.fitPreference === 'relaxed'
            ? '110 이상 (여유 오버핏)'
            : '105~110 (어깨·가슴 단면 우선)'
          : w >= 85 || bmi >= 26.5
            ? me.fitPreference === 'clean'
              ? '105 기준 (끼임 시 110)'
              : '105~110 세미/릴랙스'
            : '100~105 기준';

    const bottomSize =
      me.bottomSizePref !== '자동 추천'
        ? `${me.bottomSizePref} 기준`
        : lower || w >= 92
          ? me.fitPreference === 'wide' || me.fitPreference === 'relaxed'
            ? '33~34인치 / 와이드·세미와이드'
            : '32~34인치 / 허벅지·밑위 여유 핏'
          : '31~33인치 / 스탠다드·세미와이드';

    return { bmi, upper, lower, topSize, bottomSize };
  }, [me]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="mx-auto flex max-w-4xl items-start justify-between gap-4 px-4 pt-8 pb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight">{config.brandName || 'FRAME FIT'}</h1>
          <p className="mt-1 text-sm text-sub">
            {config.subtitle || '어깨·가슴·허벅지 큰 남자를 위한 실전 사이즈 아카이브'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModal(true)}
          className="shrink-0 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-gray-50"
        >
          기준 체형
        </button>
      </header>

      <main className="mx-auto max-w-4xl space-y-8 px-4">
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="mb-4 text-lg font-bold">내 체형과 고민</h2>
          <SpecSlider label="키" unit="cm" min={155} max={200} value={me.height} onChange={(v) => setField('height', v)} />
          <SpecSlider label="체중" unit="kg" min={50} max={140} value={me.weight} onChange={(v) => setField('weight', v)} />

          <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1.5 text-xs font-semibold">
              <span>집중 체크 품목</span>
              <select
                value={me.category}
                onChange={(e) => setField('category', e.target.value)}
                className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
              >
                {['전체 기준', '코트·아우터', '니트·터틀넥', '셔츠', '바지'].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold">
              <span>상의 사이즈 기준</span>
              <select
                value={me.topSizePref}
                onChange={(e) => setField('topSizePref', e.target.value)}
                className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
              >
                {TOP_SIZE_OPTIONS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold">
              <span>하의 사이즈 기준</span>
              <select
                value={me.bottomSizePref}
                onChange={(e) => setField('bottomSizePref', e.target.value)}
                className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
              >
                {BOTTOM_SIZE_OPTIONS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="mb-5">
            <div className="mb-2 text-sm font-semibold">프레임 타입 ({me.frameTypes.length}개 선택됨)</div>
            <div className="flex flex-wrap gap-2">
              {FRAME_OPTIONS.map((opt) => {
                const active = me.frameTypes.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleFrame(opt.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:bg-gray-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold">선호 핏</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {FIT_OPTIONS.map((opt) => {
                const active = me.fitPreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setField('fitPreference', opt.id)}
                    className={`rounded-lg border px-3.5 py-2 text-left text-xs font-semibold transition ${
                      active
                        ? 'border-ink bg-paper text-ink ring-1 ring-ink'
                        : 'border-line bg-white text-sub hover:bg-gray-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORY_TABS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setCat(t);
                  setField('category', t === '전체' ? '전체 기준' : t);
                }}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold ${
                  cat === t ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:bg-gray-50'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-xl border border-line bg-white p-1.5 text-xs font-semibold">
            {[
              { id: 'all', label: '전체 보기' },
              { id: 'success', label: '성공(추천)만' },
              { id: 'fail', label: '실패(주의)만' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatus(st.id)}
                className={`rounded-lg py-2 transition ${
                  status === st.id ? 'bg-ink text-white' : 'text-sub hover:text-ink'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">내 사이즈 공식</h2>
              <p className="mt-1 text-xs text-sub">
                BMI {formula.bmi} · 상체 압박 {formula.upper ? '주의' : '보통'} · 하체 압박{' '}
                {formula.lower ? '주의' : '보통'} · 품목: {me.category}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="rounded-lg bg-ink px-4 py-2 text-xs font-bold text-white hover:opacity-90"
            >
              인바디 스타일 분석표 열기
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-paper p-4">
              <div className="text-xs font-semibold text-sub">상의 / 아우터 기준</div>
              <div className="mt-1 text-base font-bold text-ink">{formula.topSize}</div>
            </div>
            <div className="rounded-xl border border-line bg-paper p-4">
              <div className="text-xs font-semibold text-sub">하의 (인치 / 핏) 기준</div>
              <div className="mt-1 text-base font-bold text-ink">{formula.bottomSize}</div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filtered.map((r, i) => (
                <ReviewCard key={r.id || i} item={r} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-line bg-white p-8 text-center text-sm text-sub">
              선택한 조건에 맞는 아카이브 항목이 아직 없습니다. 인바디 스타일 분석표에서 바로 내 체형을 분석해 보세요.
            </div>
          )}
        </section>
      </main>

      <footer className="mx-auto mt-10 max-w-4xl border-t border-line px-4 pt-6 pb-10">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="w-full rounded-xl bg-ink px-6 py-3.5 text-center text-sm font-bold text-white hover:opacity-90 sm:w-auto"
          >
            내 체형 사이즈 물어보기 · 인바디 분석표 만들기
          </button>
        </div>
        {config.affiliateNotice && (
          <p className="mt-4 text-center text-xs text-gray-500">{config.affiliateNotice}</p>
        )}
      </footer>

      {modal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="기준 체형"
          className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 p-6"
          onClick={() => setModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-ink">운영자 실측 기준</h2>
            <p className="my-3 text-sm text-sub">
              {config.baseline || '175cm / 92kg 기준 실착 사이즈 및 핏 기록'}
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => setModal(false)}
              className="w-full rounded-lg bg-ink py-2.5 text-sm font-semibold text-white"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      <BodyFitReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        spec={me}
        onChangeSpec={updateSpec}
        reviews={list}
      />
    </div>
  );
}
