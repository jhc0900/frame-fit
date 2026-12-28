import React, { useMemo, useState } from 'react';

export const WORKOUT_TYPES = [
  '웨이트·벌크업',
  '린·피지크',
  '러닝·유산소',
  '크로스핏·기능성',
  '맨몸·짐웨어',
];

export const BODY_PARTS = [
  { id: 'shoulder', label: '어깨·가슴 발달' },
  { id: 'back', label: '등·광배 발달' },
  { id: 'traps', label: '승모근·목둘레 발달' },
  { id: 'arm', label: '팔·소매 끼임 주의' },
  { id: 'thigh', label: '허벅지·둔근 발달' },
  { id: 'hip', label: '골반·힙 볼륨' },
  { id: 'short_length', label: '짧은 기장 선호' },
  { id: 'long_limb', label: '팔·다리 기장 여유 필요' },
];

export const CATEGORIES = ['전체 옷', '코트·아우터', '니트·터틀넥', '셔츠', '바지', '짐웨어·트레이닝'];

export const FIT_STYLES = [
  { id: 'clean', label: '단정 핏 (깔끔한 정사이즈)' },
  { id: 'semiover', label: '세미오버 (여유 있되 단정)' },
  { id: 'relaxed', label: '릴랙스 핏 (상체 넉넉)' },
  { id: 'wide', label: '와이드 핏 (하체·기장 여유)' },
];

export const TOP_SIZES = ['자동 계산', '90~95', '95~100', '100', '105', '110', '115 이상'];
export const BOTTOM_SIZES = ['자동 계산', '28~30인치', '31~32인치', '33~34인치', '35인치 이상'];

class ModalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {}
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 99999 }} onClick={this.props.onClose}>
          <div style={{ background: '#fff', color: '#0f172a', borderRadius: 16, padding: 24, maxWidth: 420, width: '100%' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>분석표를 불러오지 못했습니다</h3>
            <p style={{ margin: '10px 0 18px', fontSize: 13, color: '#475569' }}>창을 닫은 뒤 다시 눌러주세요.</p>
            <button type="button" onClick={this.props.onClose} style={{ padding: '9px 16px', borderRadius: 8, border: 'none', background: '#0f172a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>닫기</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function buildFitAnalysis(rawSpec, rawReviews) {
  const s = rawSpec && typeof rawSpec === 'object' ? rawSpec : {};
  const h = Number(s.height) > 0 ? Number(s.height) : 175;
  const w = Number(s.weight) > 0 ? Number(s.weight) : 92;
  const workoutType = String(s.workoutType || '웨이트·벌크업');
  const parts = Array.isArray(s.frameTypes) ? s.frameTypes.map(String) : [];
  const fitStyle = String(s.fitPreference || 'semiover');
  const category = String(s.category || '전체 옷');
  const topPref = String(s.topSizePref || '자동 계산');
  const bottomPref = String(s.bottomSizePref || '자동 계산');

  const bmi = Number((w / ((h / 100) * (h / 100))).toFixed(1));
  const upper = parts.some((p) => ['shoulder', 'back', 'traps', 'arm'].includes(p));
  const lower = parts.some((p) => ['thigh', 'hip'].includes(p));
  const shortLen = parts.includes('short_length');
  const longLimb = parts.includes('long_limb');

  const upperScore =
    (parts.includes('shoulder') ? 28 : 0) +
    (parts.includes('back') ? 25 : 0) +
    (parts.includes('traps') ? 20 : 0) +
    (parts.includes('arm') ? 27 : 0) +
    (w >= 90 ? 12 : 0);
  const lowerScore =
    (parts.includes('thigh') ? 45 : 0) +
    (parts.includes('hip') ? 35 : 0) +
    (w >= 90 ? 15 : 0);

  const upperLevel = upperScore >= 55 ? '상체 단면 주의' : upper || upperScore >= 25 ? '상체 여유 체크' : '표준 상체';
  const lowerLevel = lowerScore >= 55 ? '하체 통 주의' : lower || lowerScore >= 15 ? '하체 여유 체크' : '표준 하체';

  const bodyType =
    upper && lower
      ? `${workoutType} · 상·하체 복합형`
      : upper
        ? `${workoutType} · 상체 프레임형`
        : lower
          ? `${workoutType} · 하체 볼륨형`
          : `${workoutType} · 밸런스형`;

  const fitLabel = FIT_STYLES.find((f) => f.id === fitStyle)?.label || fitStyle;

  let topInchOrSize = '105';
  if (topPref !== '자동 계산') {
    topInchOrSize = topPref;
  } else if (w >= 102 || bmi >= 32.5) {
    topInchOrSize = fitStyle === 'clean' ? '110' : '110~115';
  } else if (w >= 90 || bmi >= 29) {
    topInchOrSize = fitStyle === 'relaxed' || fitStyle === 'wide' ? '110' : '105~110';
  } else if (w >= 78 || bmi >= 25) {
    topInchOrSize = fitStyle === 'relaxed' || fitStyle === 'wide' ? '105~110' : '105';
  } else if (w >= 65 || bmi >= 21) {
    topInchOrSize = fitStyle === 'relaxed' || fitStyle === 'wide' ? '105' : '100';
  } else {
    topInchOrSize = fitStyle === 'relaxed' || fitStyle === 'wide' ? '100' : '95~100';
  }

  const topFitNote =
    fitStyle === 'clean'
      ? '어깨·가슴 정핏'
      : fitStyle === 'semiover'
        ? '가슴·어깨 단정 여유'
        : fitStyle === 'relaxed'
          ? '어깨·암홀 넉넉'
          : '박스·와이드 상체';
  const topSize = `${topInchOrSize} · ${topFitNote}`;

  let bottomInch = '32~33인치';
  if (bottomPref !== '자동 계산') {
    bottomInch = bottomPref;
  } else {
    const score =
      (w >= 100 ? 3 : w >= 90 ? 2 : w >= 78 ? 1 : 0) +
      (parts.includes('thigh') ? 2 : 0) +
      (parts.includes('hip') ? 1 : 0) +
      (fitStyle === 'wide' ? 2 : fitStyle === 'relaxed' ? 1 : 0);
    if (score >= 6) bottomInch = '35인치 이상';
    else if (score >= 4) bottomInch = '33~34인치';
    else if (score >= 2) bottomInch = '32~33인치';
    else if (score === 1) bottomInch = '30~31인치';
    else bottomInch = '28~30인치';
  }

  const bottomFitNote =
    fitStyle === 'wide'
      ? '와이드 핏'
      : fitStyle === 'relaxed'
        ? '릴랙스 여유 핏'
        : fitStyle === 'semiover'
          ? '세미와이드 핏'
          : '스트레이트 정핏';
  const lenTag = shortLen ? '짧은 기장' : longLimb ? '긴 기장' : '기본 기장';
  const bottomSize = `${bottomInch} · ${bottomFitNote} (${lenTag})`;

  const upperTip = parts.includes('arm')
    ? '팔·암홀 끼임이 생기지 않게 소매통부터 보세요.'
    : parts.includes('traps')
      ? '승모근·목둘레가 답답하지 않은 카라와 어깨선을 고르세요.'
      : '어깨선과 가슴 단면이 당기지 않는지 먼저 확인하세요.';
  const lowerTip = parts.includes('thigh')
    ? '허리보다 허벅지·밑위 단면을 기준으로 고르세요.'
    : parts.includes('hip')
      ? '엉덩이·골반 라인이 당기지 않는 힙 단면을 보세요.'
      : '허벅지와 무릎 통이 과하게 조이지 않는지 체크하세요.';

  const list = Array.isArray(rawReviews) ? rawReviews : [];
  const matched = list.filter((r) => {
    if (!r || category === '전체 옷') return true;
    try {
      return JSON.stringify(r).toLowerCase().includes(category.split('·')[0].toLowerCase());
    } catch {
      return false;
    }
  }).slice(0, 2);

  const partNames = parts.map((id) => BODY_PARTS.find((p) => p.id === id)?.label).filter(Boolean);
  const text = [
    '[FRAME FIT 운동인 체형·사이즈 분석표]',
    `- 운동 종목: ${workoutType} | 스펙: ${h}cm / ${w}kg (BMI ${bmi})`,
    `- 체형 판정: ${bodyType}`,
    `- 상의 가이드: ${topSize} (${upperLevel})`,
    `- 하의 가이드: ${bottomSize} (${lowerLevel})`,
    `- 선택한 옷 종류: ${category} | 핏 스타일: ${fitLabel}`,
    `- 체형 체크: ${partNames.length ? partNames.join(', ') : '없음'}`,
    `- 실전 팁: ${upperTip} / ${lowerTip}`,
  ].join('\n');

  return { h, w, bmi, workoutType, upper, lower, upperLevel, lowerLevel, bodyType, fitLabel, topSize, bottomSize, upperTip, lowerTip, matched, text };
}

function ModalBody({ onClose, spec, onChangeSpec, reviews }) {
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const s = spec && typeof spec === 'object' ? spec : {};
  const height = Number(s.height) || 175;
  const weight = Number(s.weight) || 92;
  const workoutType = String(s.workoutType || '웨이트·벌크업');
  const parts = Array.isArray(s.frameTypes) ? s.frameTypes : [];
  const fitStyle = String(s.fitPreference || 'semiover');
  const category = String(s.category || '전체 옷');
  const topPref = String(s.topSizePref || '자동 계산');
  const bottomPref = String(s.bottomSizePref || '자동 계산');

  const updateSpec = (patch) => {
    if (typeof onChangeSpec === 'function') onChangeSpec(patch);
  };
  const togglePart = (id) => {
    const next = parts.includes(id) ? parts.filter((x) => x !== id) : [...parts, id];
    updateSpec({ frameTypes: next });
  };

  const report = useMemo(() => {
    const base = buildFitAnalysis(s, reviews);
    return { ...base, text: note.trim() ? `${base.text}\n- 메모: ${note.trim()}` : base.text };
  }, [s, reviews, note]);

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(report.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const tagStyle = (flag) =>
    flag
      ? { background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' }
      : { background: '#f8fafc', color: '#334155', border: '1px solid #e2e8f0' };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14, zIndex: 99999 }} onClick={onClose}>
      <div style={{ width: '100%', maxWidth: 800, maxHeight: '92vh', overflowY: 'auto', backgroundColor: '#ffffff', color: '#0f172a', borderRadius: 18, padding: 24, border: '1px solid #e2e8f0', boxShadow: '0 24px 64px rgba(15,23,42,0.35)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingBottom: 14, borderBottom: '2px solid #0f172a', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', color: '#64748b' }}>FRAME FIT · ATHLETE FIT REPORT</div>
            <h2 style={{ margin: '3px 0 0', fontSize: 20, fontWeight: 900 }}>운동인 체형·사이즈 분석표</h2>
          </div>
          <button type="button" onClick={onClose} style={{ border: '1px solid #cbd5e1', borderRadius: 8, padding: '7px 13px', background: '#f8fafc', color: '#0f172a', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>닫기</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, marginBottom: 16 }}>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>종목 & 체형</div>
            <div style={{ marginTop: 4, fontSize: 15, fontWeight: 900 }}>{report.workoutType}</div>
            <div style={{ marginTop: 2, fontSize: 11, color: '#475569' }}>{report.h}cm · {report.w}kg · BMI {report.bmi}</div>
          </div>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>상의 추천</div>
            <div style={{ marginTop: 4, fontSize: 15, fontWeight: 900 }}>{report.topSize}</div>
            <div style={{ marginTop: 2, fontSize: 11, color: '#475569' }}>{report.upperLevel}</div>
          </div>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>하의 추천</div>
            <div style={{ marginTop: 4, fontSize: 15, fontWeight: 900 }}>{report.bottomSize}</div>
            <div style={{ marginTop: 2, fontSize: 11, color: '#475569' }}>{report.lowerLevel}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: 10, marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>운동 종목<select value={workoutType} onChange={(e) => updateSpec({ workoutType: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', fontWeight: 600 }}>{WORKOUT_TYPES.map((wItem) => <option key={wItem}>{wItem}</option>)}</select></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>키 (cm)<input type="number" value={height} onChange={(e) => updateSpec({ height: Number(e.target.value) || 0 })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, boxSizing: 'border-box', fontWeight: 700 }} /></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>체중 (kg)<input type="number" value={weight} onChange={(e) => updateSpec({ weight: Number(e.target.value) || 0 })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, boxSizing: 'border-box', fontWeight: 700 }} /></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>옷 종류<select value={category} onChange={(e) => updateSpec({ category: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', fontWeight: 600 }}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>상의 기준<select value={topPref} onChange={(e) => updateSpec({ topSizePref: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', fontWeight: 600 }}>{TOP_SIZES.map((sz) => <option key={sz}>{sz}</option>)}</select></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>하의 기준<select value={bottomPref} onChange={(e) => updateSpec({ bottomSizePref: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', fontWeight: 600 }}>{BOTTOM_SIZES.map((sz) => <option key={sz}>{sz}</option>)}</select></label>
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 6 }}>체형 특징 ({parts.length}개 선택)</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {BODY_PARTS.map((p) => {
              const active = parts.includes(p.id);
              return <button key={p.id} type="button" onClick={() => togglePart(p.id)} style={{ padding: '6px 11px', borderRadius: 999, border: '1px solid #0f172a', background: active ? '#0f172a' : '#ffffff', color: active ? '#ffffff' : '#0f172a', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>{p.label}</button>;
            })}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 6 }}>핏 스타일</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 6 }}>
            {FIT_STYLES.map((f) => {
              const active = fitStyle === f.id;
              return <button key={f.id} type="button" onClick={() => updateSpec({ fitPreference: f.id })} style={{ padding: '8px 10px', borderRadius: 8, border: active ? '1.5px solid #0f172a' : '1px solid #cbd5e1', background: active ? '#f1f5f9' : '#ffffff', color: '#0f172a', fontSize: 12, fontWeight: active ? 800 : 500, textAlign: 'left', cursor: 'pointer' }}>{f.label}</button>;
            })}
          </div>
        </div>

        <div style={{ border: '1px solid #cbd5e1', borderRadius: 12, overflow: 'hidden', marginBottom: 14 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
            <thead>
              <tr style={{ background: '#0f172a', color: '#ffffff', textAlign: 'left' }}>
                <th style={{ padding: '10px 12px', width: '20%' }}>구분</th>
                <th style={{ padding: '10px 12px', width: '24%' }}>상태</th>
                <th style={{ padding: '10px 12px', width: '56%' }}>추천 기준 및 확인 포인트</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#ffffff' }}>
                <td style={{ padding: '10px 12px', fontWeight: 800 }}>상의</td>
                <td style={{ padding: '10px 12px' }}><span style={{ ...tagStyle(report.upper), padding: '3px 8px', borderRadius: 999, fontWeight: 700, fontSize: 11 }}>{report.upperLevel}</span></td>
                <td style={{ padding: '10px 12px', fontWeight: 700 }}>{report.topSize} · {report.upperTip}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <td style={{ padding: '10px 12px', fontWeight: 800 }}>하의</td>
                <td style={{ padding: '10px 12px' }}><span style={{ ...tagStyle(report.lower), padding: '3px 8px', borderRadius: 999, fontWeight: 700, fontSize: 11 }}>{report.lowerLevel}</span></td>
                <td style={{ padding: '10px 12px', fontWeight: 700 }}>{report.bottomSize} · {report.lowerTip}</td>
              </tr>
              <tr style={{ background: '#ffffff' }}>
                <td style={{ padding: '10px 12px', fontWeight: 800 }}>선택 옷 ({category})</td>
                <td style={{ padding: '10px 12px', fontWeight: 600 }}>{report.fitLabel.split(' ')[0]}</td>
                <td style={{ padding: '10px 12px' }}>{report.matched[0]?.title || report.matched[0]?.name || `${workoutType} 기준 실전 기록을 모으고 있습니다.`}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <input type="text" placeholder="메모 남기기 (선택)" value={note} onChange={(e) => setNote(e.target.value)} style={{ width: '100%', padding: 9, border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13, marginBottom: 14, boxSizing: 'border-box' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
          <button type="button" onClick={copyReport} style={{ padding: '10px 16px', borderRadius: 8, border: 'none', background: '#0f172a', color: '#ffffff', fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>{copied ? '복사됨!' : '분석표 텍스트 복사'}</button>
          <button type="button" onClick={onClose} style={{ padding: '10px 16px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>닫기</button>
        </div>
      </div>
    </div>
  );
}

export default function BodyFitReportModal({ isOpen, onClose, spec, onChangeSpec, reviews = [] }) {
  if (!isOpen) return null;
  return (
    <ModalErrorBoundary onClose={onClose}>
      <ModalBody onClose={onClose} spec={spec} onChangeSpec={onChangeSpec} reviews={reviews} />
    </ModalErrorBoundary>
  );
}
