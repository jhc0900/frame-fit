import React, { useEffect, useMemo, useState } from 'react';
import config from './data/config.json';
import reviews from './data/reviews.json';
import BodyFitReportModal from './components/BodyFitReportModal';

const STORAGE_KEY = 'frame_fit_user_state_v1';

const DEFAULT_STATE = {
  height: 175,
  weight: 92,
  frameTypes: ['shoulder', 'chest', 'thigh'],
  fitPreference: 'clean',
};

const FRAME_OPTIONS = [
  { id: 'shoulder', label: '어깨·가슴 두꺼움' },
  { id: 'back', label: '등·광배 굵음' },
  { id: 'thigh', label: '허벅지·둔근 발달' },
  { id: 'drop', label: '가장 짧게 떨어지는 게 좋음' },
];

const FIT_OPTIONS = [
  { id: 'clean', label: '단정 미니멀 (정사이즈~세미오버)' },
  { id: 'relaxed', label: '여유 있는 실루엣 (릴랙스/와이드)' },
];

const CATEGORY_TABS = ['전체', '코트·아우터', '니트·터틀넥', '셔츠', '바지'];

function loadInitialState() {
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
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function SpecSlider({ label, unit, min, max, value, onChange }) {
  const [text, setText] = useState(String(value));

  useEffect(() => {
    setText(String(value));
  }, [value]);

  const commit = () => {
    const cleaned = Number(String(text).replace(/\D/g, ''));
    if (!cleaned) {
      setText(String(value));
      return;
    }
    const clamped = Math.min(max, Math.max(min, cleaned));
    onChange(clamped);
    setText(String(clamped));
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
              if (v !== '' && num >= min && num <= max) {
                onChange(num);
              }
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

function ReviewCard({ item, onSelectReport }) {
  const [open, setOpen] = useState(false);
  const isSuccess = item.result === 'success' || item.status === 'success';
  const tipsEntries = item.tips && typeof item.tips === 'object' ? Object.entries(item.tips) : [];

  return (
    <article className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="p-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-sub">
            {[item.category, item.spec].filter(Boolean).join(' · ') || '체형 핏 가이드'}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 font-semibold ${
              isSuccess ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}
          >
            {isSuccess ? '추천 / 성공' : '주의 / 실패'}
          </span>
        </div>

        <h3 className="text-base font-bold text-ink">
          {item.title || item.name || '체형 실전 핏 기록'}
        </h3>

        {item.summary && <p className="mt-1.5 text-sm text-sub">{item.summary}</p>}

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="flex-1 rounded-lg border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink hover:bg-gray-100"
          >
            {open ? '체크포인트 닫기' : '체크포인트 보기'}
          </button>
          <button
            type="button"
            onClick={onSelectReport}
            className="rounded-lg bg-ink px-3 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            내 체형 분석표 열기
          </button>
        </div>
      </div>

      <div
        className={`grid transition-all duration-300 ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          {tipsEntries.length > 0 ? (
            <dl className="space-y-2 border-t border-line bg-paper p-4 text-sm">
              {tipsEntries.map(([k, v]) => (
                <div key={k}>
                  <dt className="font-bold text-ink">{k}</dt>
                  <dd className="text-sub">{String(v)}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <div className="border-t border-line bg-paper p-4 text-xs text-sub">
              {item.note || item.comment || '실착 기준 데이터는 인바디 스타일 분석표에서 내 스펙과 비교해 보세요.'}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default function App() {
  const [me, setMe] = useState(loadInitialState);
  const [cat, setCat] = useState('전체');
  const [status, setStatus] = useState('all');
  const [modal, setModal] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [toast, setToast] = useState('');

  const setField = (key, value) => {
    setMe((prev) => ({ ...prev, [key]: value }));
  };

  const toggleFrameType = (id) => {
    setMe((prev) => {
      const exists = prev.frameTypes.includes(id);
      const nextTypes = exists
        ? prev.frameTypes.filter((item) => item !== id)
        : [...prev.frameTypes, id];
      return { ...prev, frameTypes: nextTypes };
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(me));
    } catch {
      // ignore storage errors
    }
  }, [me]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setModal(false);
        setReportOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const reviewList = useMemo(() => (Array.isArray(reviews) ? reviews : []), []);

  const filteredReviews = useMemo(() => {
    return reviewList.filter((item) => {
      const catMatch =
        cat === '전체' ||
        String(item.category || '').includes(cat) ||
        String(item.category || '').includes(cat.split('·')[0]);
      const itemStatus = item.result || item.status || 'success';
      const statusMatch = status === 'all' || itemStatus === status;
      return catMatch && statusMatch;
    });
  }, [reviewList, cat, status]);

  const sizeFormula = useMemo(() => {
    const h = Number(me.height) || 175;
    const w = Number(me.weight) || 92;
    const bmi = Number((w / ((h / 100) * (h / 100))).toFixed(1));
    const upperHeavy =
      me.frameTypes.includes('shoulder') ||
      me.frameTypes.includes('chest') ||
      me.frameTypes.includes('back');
    const lowerHeavy = me.frameTypes.includes('thigh');

    const topSize =
      w >= 95 || bmi >= 30
        ? me.fitPreference === 'relaxed'
          ? '110 (여유 오버핏)'
          : '105~110 (어깨·가슴 단면 우선)'
        : w >= 85 || bmi >= 26.5
          ? me.fitPreference === 'relaxed'
            ? '105~110 세미오버'
            : '105 기준 (끼임 시 110)'
          : '100~105 기준';

    const bottomSize =
      lowerHeavy || w >= 92
        ? me.fitPreference === 'relaxed'
          ? '33~34인치 / 와이드·세미와이드'
          : '32~34인치 / 허벅지·밑위 여유 핏'
        : '31~33인치 / 스탠다드·세미와이드';

    return { bmi, upperHeavy, lowerHeavy, topSize, bottomSize };
  }, [me]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="mx-auto flex max-w-4xl items-start justify-between gap-4 px-4 pt-8 pb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight">
            {config.brandName || 'FRAME FIT'}
          </h1>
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

          <SpecSlider
            label="키"
            unit="cm"
            min={155}
            max={200}
            value={me.height}
            onChange={(v) => setField('height', v)}
          />

          <SpecSlider
            label="체중"
            unit="kg"
            min={50}
            max={140}
            value={me.weight}
            onChange={(v) => setField('weight', v)}
          />

          <div className="mb-5">
            <div className="mb-2 text-sm font-semibold">프레임 타입 (여러 개 선택)</div>
            <div className="flex flex-wrap gap-2">
              {FRAME_OPTIONS.map((opt) => {
                const active = me.frameTypes.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleFrameType(opt.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-ink bg-ink text-white'
                        : 'border-line bg-white text-ink hover:bg-gray-50'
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
            <div className="flex flex-wrap gap-2">
              {FIT_OPTIONS.map((opt) => {
                const active = me.fitPreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setField('fitPreference', opt.id)}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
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
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setCat(tab)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold ${
                  cat === tab
                    ? 'border-ink bg-ink text-white'
                    : 'border-line bg-white text-ink hover:bg-gray-50'
                }`}
              >
                {tab}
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
                BMI {sizeFormula.bmi} · 상체 주의도{' '}
                {sizeFormula.upperHeavy ? '높음' : '보통'} · 하체 주의도{' '}
                {sizeFormula.lowerHeavy ? '높음' : '보통'}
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
              <div className="mt-1 text-base font-bold text-ink">{sizeFormula.topSize}</div>
            </div>
            <div className="rounded-xl border border-line bg-paper p-4">
              <div className="text-xs font-semibold text-sub">하의 (인치 / 핏) 기준</div>
              <div className="mt-1 text-base font-bold text-ink">{sizeFormula.bottomSize}</div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          {filteredReviews.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredReviews.map((r, idx) => (
                <ReviewCard
                  key={r.id || idx}
                  item={r}
                  onSelectReport={() => setReportOpen(true)}
                />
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
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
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
        reviews={reviewList}
      />

      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center"
      >
        {toast && (
          <span className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white shadow-lg">
            {toast}
          </span>
        )}
      </div>
    </div>
  );
}
