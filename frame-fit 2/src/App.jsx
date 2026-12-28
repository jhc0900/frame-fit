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

const STORAGE_KEY = 'frame_fit_gender_guide_v10';
const SITE_URL = 'https://frame-fit-livid.vercel.app/';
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

const FIT_NOTES = [
  {
    code: '01 · UPPER',
    title: '어깨선·암홀·소매통',
    desc: '상체 프레임이 붙는 체형은 총장보다 어깨 드롭과 암홀 여유가 우선입니다.',
  },
  {
    code: '02 · LOWER',
    title: '허벅지·밑위·무릎 단면',
    desc: '허리 인치만 맞추면 허벅지나 힙에서 걸릴 수 있으니 단면 여유를 먼저 봅니다.',
  },
  {
    code: '03 · MOVEMENT',
    title: '종목별 가동성 & 기장',
    desc: '운동 동작과 일상 움직임에서 당김이 없는지, 기장이 뚝 떨어지는지 함께 체크합니다.',
  },
];

function getStyleSummary(fitPreference, workoutType) {
  const styleTip =
    fitPreference === 'slim' || fitPreference === 'fitted'
      ? '라인이 붙는 스타일일수록 팔·허벅지 가동 범위와 압박감을 먼저 보세요.'
      : fitPreference === 'wide' || fitPreference === 'relaxed'
      ? '여유 있는 핏은 통이 넓어지는 대신 총장·기장이 길어져 비율이 처지지 않는지 보세요.'
      : '세미여유 핏은 어깨·허벅지 조임은 줄이면서 상·하의 기장 밸런스를 맞추는 게 핵심입니다.';

  const workoutTip =
    workoutType === '웨이트트레이닝'
      ? '프레스·로우·스쿼트 동작 시 어깨/암홀과 허벅지·밑위 당김이 없는지 확인하세요.'
      : workoutType === '러닝·유산소'
      ? '반복 보폭 움직임에서 허벅지 쓸림과 허리/밑위 말림이 없는지 우선 보세요.'
      : '일상과 운동 동작을 오갈 때 걸리거나 조이는 부위가 없는지 체크하세요.';

  return `${styleTip} (${workoutTip})`;
}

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
    const digits = String(text).replace(/\D/g, '');
    if (!digits) {
      setText('');
      return;
    }
    const c = Math.min(max, Math.max(min, Number(digits)));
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

function isExternalAffiliateUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      parsed.hostname !== 'frame-fit-livid.vercel.app' &&
      parsed.hostname !== 'localhost'
    );
  } catch {
    return false;
  }
}

function trackOutboundClick(recId, linkLabel, url) {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'affiliate_click', {
        rec_id: recId || 'unknown',
        link_label: linkLabel || 'link',
        link_url: url,
      });
    }
  } catch {}
}

export default function App() {
  const [me, setMe] = useState(loadState);
  const [modal, setModal] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [copiedQuick, setCopiedQuick] = useState(false);
  const [copiedReelsLink, setCopiedReelsLink] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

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
  const primaryRec = useMemo(() => {
    const list = pickRecommendations({
      gender: me.gender,
      workoutType: me.workoutType,
      upper: formula.upper,
      lower: formula.lower,
      fitStyle: me.fitPreference,
    });
    return list[0];
  }, [formula.upper, formula.lower, me.gender, me.workoutType, me.fitPreference]);

  const activeAffiliateLinks = useMemo(() => {
    if (!primaryRec) return [];
    const rawList = Array.isArray(primaryRec.links) && primaryRec.links.length > 0
      ? primaryRec.links
      : primaryRec.url
      ? [{ label: primaryRec.linkLabel || '추천 아이템 보기', sub: '', url: primaryRec.url }]
      : [];
    return rawList.filter((item) => isExternalAffiliateUrl(item.url));
  }, [primaryRec]);

  const styleSummary = useMemo(
    () => getStyleSummary(me.fitPreference, me.workoutType),
    [me.fitPreference, me.workoutType]
  );

  const handleQuickShare = async () => {
    const shareBody = [
      formula.text,
      primaryRec ? `추천 기준: ${primaryRec.title} (${primaryRec.reason})` : '',
      SITE_URL,
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(shareBody);
      setCopiedQuick(true);
      setTimeout(() => setCopiedQuick(false), 2000);
    } catch {}
  };

  const handleCopyReelsPackage = async () => {
    const reelsPack = [
      '어깨·허벅지 있는 편인데 허리나 총장만 보고 옷 사다가 망한 적 있잖아.',
      '내 스펙·체형 기준 핏 체크하기 👉 ' + SITE_URL,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(reelsPack);
      setCopiedReelsLink(true);
      setTimeout(() => setCopiedReelsLink(false), 2000);
    } catch {}
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="mx-auto max-w-5xl border-b border-line px-4 pt-8 pb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-[11px] font-extrabold tracking-[0.14em] text-sub">ATHLETE FIT & SIZE ARCHIVE</div>
            <h1 className="mt-1 text-3xl font-black tracking-tight">{config?.brandName || 'FRAME FIT'}</h1>
            <p className="mt-1 text-sm text-sub">운동인 체형·종목별 사이즈 기준 및 핏 아카이브</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleCopyReelsPackage} className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-gray-50">
              {copiedReelsLink ? '릴스 링크·문구 복사됨!' : '릴스용 링크 복사'}
            </button>
            <button type="button" onClick={() => setModal(true)} className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-gray-50">
              기준 스펙
            </button>
            <button type="button" onClick={() => setReportOpen(true)} className="rounded-lg bg-ink px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-90">
              분석표 열기
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 rounded-xl border border-line bg-white p-3.5 sm:grid-cols-4">
          <div>
            <div className="text-[11px] font-semibold text-sub">현재 프로필</div>
            <div className="mt-0.5 text-sm font-extrabold">{formula.h}cm · {formula.w}kg</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-sub">체형 분류</div>
            <div className="mt-0.5 text-sm font-extrabold">{formula.bodyType}</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-sub">상체 판정</div>
            <div className="mt-0.5 text-sm font-extrabold">{formula.upperLevel}</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-sub">하체 판정</div>
            <div className="mt-0.5 text-sm font-extrabold">{formula.lowerLevel}</div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-line bg-white p-6 lg:col-span-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold">01 · 스펙 & 체형 입력</h2>
              <span className="text-xs font-semibold text-sub">BMI {formula.bmi}</span>
            </div>

            <div className="mb-5 space-y-3">
              <div>
                <div className="mb-1.5 text-xs font-bold text-sub">사이즈 기준</div>
                <div className="flex flex-wrap gap-2">
                  {GENDER_OPTIONS.map((g) => {
                    const active = me.gender === g.id;
                    return <button key={g.id} type="button" onClick={() => handleGenderChange(g.id)} className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:bg-gray-50'}`}>{g.label}</button>;
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-xs font-bold text-sub">주력 운동 종목</div>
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
                  return <button key={opt.id} type="button" onClick={() => toggleFrame(opt.id)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:bg-gray-50'}`}>{opt.label}</button>;
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 text-xs font-bold text-sub">선호 핏 스타일</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {FIT_STYLES.map((opt) => {
                  const active = me.fitPreference === opt.id;
                  return <button key={opt.id} type="button" onClick={() => setField('fitPreference', opt.id)} className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition ${active ? 'border-ink bg-paper text-ink ring-1 ring-ink' : 'border-line bg-white text-sub hover:bg-gray-50'}`}>{opt.label}</button>;
                })}
              </div>
            </div>
          </section>

          <section className="space-y-4 lg:col-span-6">
            <div className="rounded-2xl border border-line bg-white p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold">02 · 사이즈 & 핏 판정</h2>
                  <p className="mt-0.5 text-xs text-sub">{formula.genderLabel} · {formula.workoutType} 기준</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={handleQuickShare} className="rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-bold text-ink hover:bg-gray-50">
                    {copiedQuick ? '공유용 복사됨!' : '공유 텍스트 복사'}
                  </button>
                  <button type="button" onClick={() => setReportOpen(true)} className="rounded-lg bg-ink px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-90">
                    상세 분석표
                  </button>
                </div>
              </div>

              <div className="space-y-3">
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

                <div className="rounded-xl border border-line bg-paper px-4 py-3 text-xs leading-relaxed text-sub">
                  <span className="font-bold text-ink">핏 & 종목 체크 포인트: </span>
                  {styleSummary}
                </div>
              </div>
            </div>

            {primaryRec && (
              <div className="rounded-2xl border border-line bg-white p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold text-sub">{primaryRec.badge}</span>
                  <span className="text-[11px] font-semibold text-sub">핵심 가이드 & 링크</span>
                </div>
                <h3 className="mt-1.5 text-base font-extrabold text-ink">{primaryRec.title}</h3>
                <p className="mt-1 text-xs text-sub">{primaryRec.reason}</p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setGuideOpen((prev) => !prev);
                  }}
                  className="mt-3.5 inline-block rounded-lg bg-ink px-4 py-2 text-xs font-bold text-white hover:opacity-90"
                >
                  {guideOpen ? '상세 가이드 접기' : (primaryRec.ctaLabel || '추천 핏 가이드 보기')}
                </button>
                {guideOpen && (
                  <div className="mt-3 rounded-xl border border-line bg-paper p-3.5 text-xs leading-relaxed text-ink">
                    <div className="font-bold">실착 체크 가이드</div>
                    <p className="mt-1 text-sub">
                      {primaryRec.guide || '어깨·암홀 또는 허벅지·밑위 단면 여유와 동작 시 당김 여부를 먼저 확인하세요.'}
                    </p>

                    {Array.isArray(primaryRec.checklist) && primaryRec.checklist.length > 0 && (
                      <ul className="mt-2.5 space-y-1 border-t border-line pt-2.5 text-[11px] text-ink">
                        {primaryRec.checklist.map((c, idx) => (
                          <li key={idx}>• {c}</li>
                        ))}
                      </ul>
                    )}

                    {activeAffiliateLinks.length > 0 ? (
                      <div className="mt-3 flex flex-col gap-2">
                        {activeAffiliateLinks.map((lnk, i) => (
                          <a
                            key={i}
                            href={lnk.url}
                            target="_blank"
                            rel="noopener noreferrer sponsored"
                            onClick={() => trackOutboundClick(primaryRec.id, lnk.label, lnk.url)}
                            className="flex items-center justify-between rounded-lg border border-ink bg-white px-3.5 py-2 text-xs font-bold text-ink hover:bg-gray-50"
                          >
                            <span>{lnk.label}</span>
                            <span className="text-[11px] font-normal text-sub">{lnk.sub || '외부 링크 →'}</span>
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2.5 text-[11px] font-semibold text-sub">
                        제휴 링크 슬롯 준비 완료 · `src/data/recommendations.js`의 `links` 항목 `url`에 외부 제휴 링크를 넣으면 바로 버튼으로 나타납니다.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        <section className="rounded-2xl border border-line bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold">03 · 핏 판정 아카이브 노트</h2>
            <span className="text-xs text-sub">실착 기준 체크포인트</span>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {FIT_NOTES.map((item) => (
              <div key={item.code} className="rounded-xl border border-line bg-paper p-4">
                <div className="text-[11px] font-extrabold text-sub">{item.code}</div>
                <div className="mt-1 text-sm font-extrabold text-ink">{item.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-sub">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="mx-auto mt-10 max-w-5xl border-t border-line px-4 pt-6 pb-10">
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
