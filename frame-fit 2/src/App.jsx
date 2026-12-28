import React, { useEffect, useMemo, useState } from 'react';
import config from './data/config.json';
import { pickRecommendations } from './data/recommendations';
import BodyFitReportModal, {
  BODY_PARTS,
  FEMALE_BOTTOM_SIZES,
  FEMALE_TOP_SIZES,
  FIT_STYLES,
  GENDER_OPTIONS,
  MALE_BOTTOM_SIZES,
  MALE_TOP_SIZES,
  WORKOUT_TYPES,
  buildFitAnalysis,
} from './components/BodyFitReportModal';

const STORAGE_KEY = 'frame_fit_gender_guide_v3';
const DEFAULT_STATE = {
  gender: 'male',
  height: 175,
  weight: 92,
  workoutType: '웨이트트레이닝',
  frameTypes: ['shoulder', 'back', 'thigh'],
  fitPreference: 'semiover',
  topSizePref: '자동 계산',
  bottomSizePref: '자동 계산',
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const p = JSON.parse(raw);
    const gender = p.gender === 'female' ? 'female' : 'male';
    return {
      ...DEFAULT_STATE,
      ...p,
      gender,
      height: Number(p.height) || (gender === 'female' ? 163 : 175),
      weight: Number(p.weight) || (gender === 'female' ? 60 : 92),
      workoutType: p.workoutType || DEFAULT_STATE.workoutType,
      frameTypes: Array.isArray(p.frameTypes) ? p.frameTypes : DEFAULT_STATE.frameTypes,
      fitPreference: p.fitPreference || DEFAULT_STATE.fitPreference,
      topSizePref: p.topSizePref || '자동 계산',
      bottomSizePref: p.bottomSizePref || '자동 계산',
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

export default function App() {
  const [me, setMe] = useState(loadState);
  const [modal, setModal] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [copiedQuick, setCopiedQuick] = useState(false);

  const updateSpec = (patch) => setMe((prev) => ({ ...prev, ...patch }));
  const setField = (k, v) => updateSpec({ [k]: v });
  const toggleFrame = (id) =>
    setMe((prev) => ({
      ...prev,
      frameTypes: prev.frameTypes.includes(id) ? prev.frameTypes.filter((x) => x !== id) : [...prev.frameTypes, id],
    }));

  const handleGenderChange = (nextGender) => {
    setMe((prev) => ({
      ...prev,
      gender: nextGender,
      height: nextGender === 'female' && prev.height >= 173 ? 163 : nextGender === 'male' && prev.height <= 165 ? 175 : prev.height,
      weight: nextGender === 'female' && prev.weight >= 80 ? 60 : nextGender === 'male' && prev.weight <= 65 ? 92 : prev.weight,
      topSizePref: '자동 계산',
      bottomSizePref: '자동 계산',
    }));
  };

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(me)); } catch {}
  }, [me]);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { setModal(false); setReportOpen(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const topSizes = me.gender === 'female' ? FEMALE_TOP_SIZES : MALE_TOP_SIZES;
  const bottomSizes = me.gender === 'female' ? FEMALE_BOTTOM_SIZES : MALE_BOTTOM_SIZES;
  const formula = useMemo(() => buildFitAnalysis(me), [me]);
  const cards = useMemo(
    () =>
      Array.isArray(formula.recommendations) && formula.recommendations.length > 0
        ? formula.recommendations
        : pickRecommendations({
            gender: me.gender,
            workoutType: me.workoutType,
            upper: formula.upper,
            lower: formula.lower,
            fitStyle: me.fitPreference,
          }),
    [formula, me.gender, me.workoutType, me.fitPreference]
  );

  const handleQuickShare = async () => {
    try {
      await navigator.clipboard.writeText(formula.text);
      setCopiedQuick(true);
      setTimeout(() => setCopiedQuick(false), 2000);
    } catch {}
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="mx-auto flex max-w-4xl items-start justify-between gap-4 px-4 pt-8 pb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight">{config?.brandName || 'FRAME FIT'}</h1>
          <p className="mt-1 text-sm text-sub">운동인을 위한 체형·종목별 사이즈 & 핏 가이드</p>
        </div>
        <button type="button" onClick={() => setModal(true)} className="shrink-0 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-gray-50">기준 스펙</button>
      </header>

      <main className="mx-auto max-w-4xl space-y-8 px-4">
        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">1. 내 기준과 체형 입력</h2>
            <span className="text-xs font-semibold text-sub">{formula.genderLabel} · BMI {formula.bmi} · {formula.bodyType}</span>
          </div>

          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 text-xs font-bold text-sub">사이즈 기준</div>
              <div className="flex flex-wrap gap-2">
                {GENDER_OPTIONS.map((g) => {
                  const active = me.gender === g.id;
                  return <button key={g.id} type="button" onClick={() => handleGenderChange(g.id)} className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:bg-gray-50'}`}>{g.label}</button>;
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 text-xs font-bold text-sub">주력 운동 종목</div>
              <div className="flex flex-wrap gap-2">
                {WORKOUT_TYPES.map((wItem) => {
                  const active = me.workoutType === wItem;
                  return <button key={wItem} type="button" onClick={() => setField('workoutType', wItem)} className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:bg-gray-50'}`}>{wItem}</button>;
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SpecSlider label="키" unit="cm" min={145} max={205} value={me.height} onChange={(v) => setField('height', v)} />
            <SpecSlider label="체중" unit="kg" min={38} max={145} value={me.weight} onChange={(v) => setField('weight', v)} />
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
              <p className="mt-0.5 text-xs text-sub">{formula.genderLabel} 기준으로 상의와 하의를 분리해 보여줍니다.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleQuickShare} className="rounded-lg border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink hover:bg-gray-50">
                {copiedQuick ? '공유용 복사됨!' : '결과 공유 복사'}
              </button>
              <button type="button" onClick={() => setReportOpen(true)} className="rounded-lg bg-ink px-4 py-2 text-xs font-bold text-white hover:opacity-90">
                인바디 스타일 분석표 열기
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-paper p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-sub">상의 · 아우터</span>
                <select aria-label="상의 기준 선택" value={topSizes.includes(me.topSizePref) ? me.topSizePref : '자동 계산'} onChange={(e) => setField('topSizePref', e.target.value)} className="rounded border border-line bg-white px-2 py-1 text-xs font-semibold text-ink">
                  {topSizes.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="mt-2 text-base font-extrabold text-ink">{formula.topSize}</div>
              <p className="mt-1 text-xs text-sub">{formula.upperLevel} · {formula.upperTip}</p>
            </div>

            <div className="rounded-xl border border-line bg-paper p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-sub">하의 (인치 · 핏)</span>
                <select aria-label="하의 기준 선택" value={bottomSizes.includes(me.bottomSizePref) ? me.bottomSizePref : '자동 계산'} onChange={(e) => setField('bottomSizePref', e.target.value)} className="rounded border border-line bg-white px-2 py-1 text-xs font-semibold text-ink">
                  {bottomSizes.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="mt-2 text-base font-extrabold text-ink">{formula.bottomSize}</div>
              <p className="mt-1 text-xs text-sub">{formula.lowerLevel} · {formula.lowerTip}</p>
            </div>
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <div className="mb-2.5 text-xs font-bold text-sub">내 핏 기준 추천 아이템</div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {cards.map((rec) => (
                <div key={rec.id} className="flex flex-col justify-between rounded-xl border border-line bg-paper p-4">
                  <div>
                    <span className="text-[11px] font-bold text-sub">{rec.badge}</span>
                    <h3 className="mt-1 text-sm font-extrabold text-ink">{rec.title}</h3>
                    <p className="mt-1 text-xs text-sub">{rec.reason}</p>
                  </div>
                  <a
                    href={rec.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block rounded-lg border border-line bg-white px-3 py-2 text-center text-xs font-bold text-ink hover:bg-gray-50"
                  >
                    {rec.ctaLabel}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto mt-10 max-w-4xl border-t border-line px-4 pt-6 pb-10">
        <div className="flex justify-center">
          <button type="button" onClick={() => setReportOpen(true)} className="w-full rounded-xl bg-ink px-6 py-3.5 text-center text-sm font-bold text-white hover:opacity-90 sm:w-auto">
            내 체형·사이즈 분석표 만들기
          </button>
        </div>
        <p className="mt-4 text-center text-xs text-gray-500">
          {config?.affiliateNotice || '일부 추천 링크는 제휴 마케팅 링크가 포함될 수 있으며, 체형·실측 기준에 따라 개인차가 있을 수 있습니다.'}
        </p>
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

      <BodyFitReportModal isOpen={reportOpen} onClose={() => setReportOpen(false)} spec={me} onChangeSpec={updateSpec} />
    </div>
  );
}
