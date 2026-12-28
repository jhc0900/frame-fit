import React, { useMemo, useState } from 'react';
import { pickRecommendations } from '../data/recommendations';

export const GENDER_OPTIONS = [
  { id: 'male', label: '남성 기준' },
  { id: 'female', label: '여성 기준' },
];

export const WORKOUT_TYPES = ['웨이트트레이닝', '러닝·유산소', '크로스핏·기능성', '맨몸·짐웨어'];

const BODY_TYPE_OPTIONS = [
  { id: "auto", label: "자동 판정" },
  { id: "밸런스형", label: "밸런스형" },
  { id: "상체 프레임형", label: "상체 프레임형" },
  { id: "하체 볼륨형", label: "하체 볼륨형" },
  { id: "상·하체 복합형", label: "상·하체 복합형" },
  { id: "3대 500 벌크형", label: "3대 500 벌크형" },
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

export const FIT_STYLES = [
  { id: 'clean', label: '단정 핏 (정사이즈)' },
  { id: 'semiover', label: '세미오버 (여유 있되 단정)' },
  { id: 'relaxed', label: '릴랙스 핏 (상체 넉넉)' },
  { id: 'wide', label: '와이드 핏 (하체·기장 여유)' },
];

export const MALE_TOP_SIZES = ['자동 계산', '95', '100', '105', '110', '115 이상'];
export const FEMALE_TOP_SIZES = ['자동 계산', 'XS (80)', 'S (85)', 'M (90)', 'L (95)', 'XL 이상 (100+)'];

export const MALE_BOTTOM_SIZES = ['자동 계산', '28~29인치', '30~31인치', '32~33인치', '34~35인치', '36인치 이상'];
export const FEMALE_BOTTOM_SIZES = ['자동 계산', '24~25인치 (XS)', '26인치 (S)', '27~28인치 (M)', '29~30인치 (L)', '31인치 이상 (XL+)'];

const SHARE_URL = 'https://frame-fit-livid.vercel.app/';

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

export function buildFitAnalysis(rawSpec) {
  const s = rawSpec && typeof rawSpec === 'object' ? rawSpec : {};
  const gender = s.gender === 'female' ? 'female' : 'male';
  const h = Number(s.height) > 0 ? Number(s.height) : gender === 'female' ? 163 : 175;
  const w = Number(s.weight) > 0 ? Number(s.weight) : gender === 'female' ? 60 : 92;
  const workoutType = String(s.workoutType || '웨이트트레이닝');
  const parts = Array.isArray(s.frameTypes) ? s.frameTypes.map(String) : [];
  const fitStyle = String(s.fitPreference || 'semiover');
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
    (w >= (gender === 'female' ? 62 : 90) ? 12 : 0);
  const lowerScore =
    (parts.includes('thigh') ? 45 : 0) +
    (parts.includes('hip') ? 35 : 0) +
    (w >= (gender === 'female' ? 62 : 90) ? 15 : 0);

  const upperLevel = upperScore >= 55 ? '상체 단면 주의' : upper || upperScore >= 25 ? '상체 여유 체크' : '표준 상체';
  const lowerLevel = lowerScore >= 55 ? '하체 통 주의' : lower || lowerScore >= 15 ? '하체 여유 체크' : '표준 하체';
  const autoBodyType =
    upper && lower ? '상·하체 복합형' : upper ? '상체 프레임형' : lower ? '하체 볼륨형' : '밸런스형';
  const fitLabel = FIT_STYLES.find((f) => f.id === fitStyle)?.label || fitStyle;
  const bodyType = selectedBodyType === "auto" ? autoBodyType : selectedBodyType;
  const BODY_TYPE_SUMMARY = {
  "밸런스형": "상·하체 비율 기준 · 기본 여유치 체크",
  "상체 프레임형": "어깨·암홀·가슴 단면 우선 · 허리/총장 과대 주의",
  "하체 볼륨형": "허벅지 단면·밑위 우선 · 허리 인치만 보지 말 것",
  "상·하체 복합형": "어깨/암홀 + 허벅지/밑위 동시 체크",
  "3대 500 벌크형": "전체 볼륨·헤비 원단/통 여유 우선 · 사이즈업 기장 주의",
};
const bodySummary = BODY_TYPE_SUMMARY[bodyType] || BODY_TYPE_SUMMARY["밸런스형"];
  const genderLabel = gender === 'female' ? '여성 기준' : '남성 기준';

  let topBase = gender === 'female' ? 'M (90)' : '105';
  if (topPref !== '자동 계산') {
    topBase = topPref;
  } else if (gender === 'female') {
    const upperBonus =
      (parts.includes('shoulder') ? 0.7 : 0) +
      (parts.includes('back') ? 0.6 : 0) +
      (parts.includes('arm') ? 0.5 : 0) +
      (parts.includes('traps') ? 0.3 : 0);
    const fitShift =
      fitStyle === 'relaxed' || fitStyle === 'wide' ? 0.8 : fitStyle === 'clean' ? -0.4 : 0.2;
    const heightShift = (h - 163) * 0.025;
    const score = 1.8 + (w - 55) * 0.14 + upperBonus + fitShift + heightShift;

    if (score >= 4.5) topBase = 'XL 이상 (100+)';
    else if (score >= 3.4) topBase = 'L (95)';
    else if (score >= 2.2) topBase = 'M (90)';
    else if (score >= 1.1) topBase = 'S (85)';
    else topBase = 'XS (80)';
  } else {
    const upperBonus =
      (parts.includes('shoulder') ? 2.4 : 0) +
      (parts.includes('back') ? 2.2 : 0) +
      (parts.includes('arm') ? 2.0 : 0) +
      (parts.includes('traps') ? 1.4 : 0);
    const fitShift =
      fitStyle === 'relaxed' || fitStyle === 'wide' ? 3.5 : fitStyle === 'clean' ? -2.0 : 1.0;
    const heightShift = (h - 175) * 0.08;
    const rawTop = (w - 55) * 0.38 + upperBonus + fitShift + heightShift + 96;

    if (rawTop >= 113) topBase = '115 이상';
    else if (rawTop >= 107.5) topBase = '110';
    else if (rawTop >= 102.5) topBase = '105';
    else if (rawTop >= 97.5) topBase = '100';
    else topBase = '95';
  }

  const topFitNote =
    fitStyle === 'clean' ? '어깨·가슴 정핏' : fitStyle === 'semiover' ? '단정 세미여유' : fitStyle === 'relaxed' ? '상체 넉넉핏' : '와이드 상체핏';
  const refH = gender === 'female' ? 163 : 175;
  const topLenNote =
    shortLen ? '짧은 기장' : longLimb || h >= refH + 7 ? '소매·기장 여유' : h <= refH - 7 ? '기장 부담 적음' : '표준 기장';
  const topSize = `${topBase} · ${topFitNote} (${topLenNote})`;

  let bottomBase = gender === 'female' ? '27~28인치 (M)' : '32~33인치';
  if (bottomPref !== '자동 계산') {
    bottomBase = bottomPref;
  } else if (gender === 'female') {
    const weightStep = (w - 55) * 0.16;
    const heightStep = (h - 163) * 0.03;
    const lowerBonus = (parts.includes('thigh') ? 1.2 : 0) + (parts.includes('hip') ? 1.1 : 0);
    const styleShift =
      fitStyle === 'wide' ? 1.0 : fitStyle === 'relaxed' ? 0.5 : fitStyle === 'clean' ? -0.3 : 0.1;
    const score = 26.5 + weightStep + heightStep + lowerBonus + styleShift;

    if (score >= 31) bottomBase = '31인치 이상 (XL+)';
    else if (score >= 28.8) bottomBase = '29~30인치 (L)';
    else if (score >= 26.8) bottomBase = '27~28인치 (M)';
    else if (score >= 25.3) bottomBase = '26인치 (S)';
    else bottomBase = '24~25인치 (XS)';
  } else {
    const weightStep = (w - 75) * 0.14;
    const heightStep = (h - 175) * 0.04;
    const lowerBonus = (parts.includes('thigh') ? 1.6 : 0) + (parts.includes('hip') ? 1.2 : 0);
    const styleShift =
      fitStyle === 'wide' ? 1.4 : fitStyle === 'relaxed' ? 0.7 : fitStyle === 'clean' ? -0.4 : 0.2;
    const inchNum = 31.2 + weightStep + heightStep + lowerBonus + styleShift;

    if (inchNum >= 35.5) bottomBase = '36인치 이상';
    else if (inchNum >= 33.5) bottomBase = '34~35인치';
    else if (inchNum >= 31.5) bottomBase = '32~33인치';
    else if (inchNum >= 29.6) bottomBase = '30~31인치';
    else bottomBase = '28~29인치';
  }

  const bottomFitNote =
    fitStyle === 'wide' ? '와이드 핏' : fitStyle === 'relaxed' ? '릴랙스 여유 핏' : fitStyle === 'semiover' ? '세미와이드 핏' : '스트레이트 정핏';
  const lenTag =
    shortLen ? '짧은 기장' : longLimb || h >= refH + 7 ? '롱기장 여유' : h <= refH - 7 ? '기장 줄임 추천' : '기본 기장';
  const bottomSize = `${bottomBase} · ${bottomFitNote} (${lenTag})`;

  const BODY_TYPE_UPPER_TIP = {
  "상체 프레임형": "어깨 단면·암홀 깊이를 먼저 보고 총장은 별도로 체크하세요.",
  "3대 500 벌크형": "가슴·등·암홀 압박을 피하되 사이즈업 시 기장이 길어지지 않는지 보세요.",
  "상·하체 복합형": "어깨·암홀 여유와 허리·총장 밸런스를 함께 확인하세요.",
  "하체 볼륨형": "상의는 정핏·여유 중심으로 잡고 하의 단면을 우선 보세요.",
  "밸런스형": "어깨선과 가슴 단면 여유를 먼저 체크하세요.",
};
const BODY_TYPE_LOWER_TIP = {
  "하체 볼륨형": "허리 인치보다 허벅지 단면·밑위 길이를 우선으로 보세요.",
  "3대 500 벌크형": "허벅지·엉덩이·밑위 끼임 없이 통 여유가 남는지 확인하세요.",
  "상·하체 복합형": "허벅지·밑위 여유와 기장 비율을 함께 체크하세요.",
  "상체 프레임형": "허벅지·무릎 통이 과하게 조이지 않는지 보세요.",
  "밸런스형": "허벅지·무릎 통이 과하게 조이지 않는지 보세요.",
};
const upperTip = BODY_TYPE_UPPER_TIP[bodyType] || BODY_TYPE_UPPER_TIP["밸런스형"];
const lowerTip = BODY_TYPE_LOWER_TIP[bodyType] || BODY_TYPE_LOWER_TIP["밸런스형"];
  const partNames = parts.map((id) => BODY_PARTS.find((p) => p.id === id)?.label).filter(Boolean);
  const text = [
    '[FRAME FIT 체형·사이즈 가이드]',
    `- 기준: ${genderLabel} · ${workoutType} | ${h}cm / ${w}kg (BMI ${bmi} · ${bodyType})`,
    `- 상의 가이드: ${topSize} (${upperLevel})`,
    `- 하의 가이드: ${bottomSize} (${lowerLevel})`,
    `- 선호 핏: ${fitLabel}`,
    `- 체형 체크: ${partNames.length ? partNames.join(', ') : '없음'}`,
    `- 체크 팁: ${upperTip} / ${lowerTip}`,
    `- 내 사이즈 재보기: ${SHARE_URL}`,
  ].join('\n');

  const recommendations = pickRecommendations({ gender, workoutType, upper, lower, fitStyle });

  return {
    h,
    w,
    bmi,
    gender,
    genderLabel,
    workoutType,
    upper,
    lower,
    upperLevel,
    lowerLevel,
    bodyType,
    fitLabel,
    topSize,
    bottomSize,
    upperTip,
    lowerTip,
    recommendations,
    text,
  };
}

function ModalBody({ onClose, spec, onChangeSpec }) {
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const s = spec && typeof spec === 'object' ? spec : {};
  const gender = s.gender === 'female' ? 'female' : 'male';
  const height = Number(s.height) || (gender === 'female' ? 163 : 175);
  const weight = Number(s.weight) || (gender === 'female' ? 60 : 92);
  const workoutType = String(s.workoutType || '웨이트트레이닝');
  const parts = Array.isArray(s.frameTypes) ? s.frameTypes : [];
  const fitStyle = String(s.fitPreference || 'semiover');
  const topSizes = gender === 'female' ? FEMALE_TOP_SIZES : MALE_TOP_SIZES;
  const bottomSizes = gender === 'female' ? FEMALE_BOTTOM_SIZES : MALE_BOTTOM_SIZES;
  const topPref = topSizes.includes(s.topSizePref) ? s.topSizePref : '자동 계산';
  const bottomPref = bottomSizes.includes(s.bottomSizePref) ? s.bottomSizePref : '자동 계산';

  const updateSpec = (patch) => {
    if (typeof onChangeSpec === 'function') onChangeSpec(patch);
  };
  const togglePart = (id) => {
    const next = parts.includes(id) ? parts.filter((x) => x !== id) : [...parts, id];
    updateSpec({ frameTypes: next });
  };

  const report = useMemo(() => {
    const base = buildFitAnalysis({ ...s, gender, height, weight, topSizePref: topPref, bottomSizePref: bottomPref });
    const lines = base.text.split('\n');
    if (note.trim()) {
      lines.splice(lines.length - 1, 0, `- 메모: ${note.trim()}`);
    }
    return { ...base, text: lines.join('\n') };
  }, [s, gender, height, weight, topPref, bottomPref, note]);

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
      <div style={{ width: '100%', maxWidth: 780, maxHeight: '92vh', overflowY: 'auto', backgroundColor: '#ffffff', color: '#0f172a', borderRadius: 18, padding: 24, border: '1px solid #e2e8f0', boxShadow: '0 24px 64px rgba(15,23,42,0.35)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingBottom: 14, borderBottom: '2px solid #0f172a', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', color: '#64748b' }}>FRAME FIT · FIT & SIZE SHEET</div>
            <h2 style={{ margin: '3px 0 0', fontSize: 20, fontWeight: 900 }}>체형·사이즈표 ({report.genderLabel})</h2>
          </div>
          <button type="button" onClick={onClose} style={{ border: '1px solid #cbd5e1', borderRadius: 8, padding: '7px 13px', background: '#f8fafc', color: '#0f172a', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>닫기</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, marginBottom: 16 }}>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>{report.genderLabel} · {report.workoutType}</div>
            <div style={{ marginTop: 4, fontSize: 15, fontWeight: 900 }}>{report.h}cm · {report.w}kg</div>
            <div style={{ marginTop: 2, fontSize: 11, color: '#475569' }}>BMI {report.bmi} · {report.bodyType}</div>
          </div>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>상의 가이드</div>
            <div style={{ marginTop: 4, fontSize: 15, fontWeight: 900 }}>{report.topSize}</div>
            <div style={{ marginTop: 2, fontSize: 11, color: '#475569' }}>{report.upperLevel}</div>
          </div>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>하의 가이드</div>
            <div style={{ marginTop: 4, fontSize: 15, fontWeight: 900 }}>{report.bottomSize}</div>
            <div style={{ marginTop: 2, fontSize: 11, color: '#475569' }}>{report.lowerLevel}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>성별 기준<select value={gender} onChange={(e) => updateSpec({ gender: e.target.value, topSizePref: '자동 계산', bottomSizePref: '자동 계산' })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', fontWeight: 600 }}>{GENDER_OPTIONS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>운동 종목<select value={workoutType} onChange={(e) => updateSpec({ workoutType: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', fontWeight: 600 }}>{WORKOUT_TYPES.map((wItem) => <option key={wItem}>{wItem}</option>)}</select></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>키 (cm)<input type="number" value={height} onChange={(e) => updateSpec({ height: Number(e.target.value) || 0 })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, boxSizing: 'border-box', fontWeight: 700 }} /></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>체중 (kg)<input type="number" value={weight} onChange={(e) => updateSpec({ weight: Number(e.target.value) || 0 })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, boxSizing: 'border-box', fontWeight: 700 }} /></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>상의 기준<select value={topPref} onChange={(e) => updateSpec({ topSizePref: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', fontWeight: 600 }}>{topSizes.map((sz) => <option key={sz}>{sz}</option>)}</select></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>하의 기준<select value={bottomPref} onChange={(e) => updateSpec({ bottomSizePref: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', fontWeight: 600 }}>{bottomSizes.map((sz) => <option key={sz}>{sz}</option>)}</select></label>
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 6 }}>체형 특징 ({parts.length}개 선택)</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "10px" }}>
        {BODY_TYPE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setSelectedBodyType(opt.id)}
            style={{
              padding: "6px 10px",
              fontSize: "12px",
              fontWeight: 700,
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              cursor: "pointer",
              background: selectedBodyType === opt.id ? "#0f172a" : "#ffffff",
              color: selectedBodyType === opt.id ? "#ffffff" : "#0f172a",
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <div style={{ padding: "8px 10px", borderRadius: "8px", background: "#f8fafc", border: "1px solid #e2e8f0", fontSize: "12px", fontWeight: 600, color: "#0f172a", marginBottom: "10px" }}>
        {bodySummary}
      </div>
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "10px" }}>
        {[
          { id: "all", label: "전체 보기" },
          { id: "body", label: "1. 체형·부위" },
          { id: "guide", label: "2. 사이즈·팁" },
          { id: "share", label: "3. 복사·공유" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setReportTab(t.id)}
            style={{
              padding: "6px 10px",
              fontSize: "12px",
              fontWeight: 700,
              borderRadius: "8px",
              border: "1px solid #0f172a",
              cursor: "pointer",
              background: reportTab === t.id ? "#0f172a" : "#ffffff",
              color: reportTab === t.id ? "#ffffff" : "#0f172a",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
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
                <th style={{ padding: '10px 12px', width: '18%' }}>구분</th>
                <th style={{ padding: '10px 12px', width: '24%' }}>체크 등급</th>
                <th style={{ padding: '10px 12px', width: '58%' }}>추천 사이즈 & 실전 핏 가이드</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#ffffff' }}>
                <td style={{ padding: '10px 12px', fontWeight: 800 }}>상의</td>
                <td style={{ padding: '10px 12px' }}><span style={{ ...tagStyle(report.upper), padding: '3px 8px', borderRadius: 999, fontWeight: 700, fontSize: 11 }}>{report.upperLevel}</span></td>
                <td style={{ padding: '10px 12px', fontWeight: 700 }}>{report.topSize} · {report.upperTip}</td>
              </tr>
              <tr style={{ background: '#f8fafc' }}>
                <td style={{ padding: '10px 12px', fontWeight: 800 }}>하의</td>
                <td style={{ padding: '10px 12px' }}><span style={{ ...tagStyle(report.lower), padding: '3px 8px', borderRadius: 999, fontWeight: 700, fontSize: 11 }}>{report.lowerLevel}</span></td>
                <td style={{ padding: '10px 12px', fontWeight: 700 }}>{report.bottomSize} · {report.lowerTip}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12, marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>내 핏 기준 추천 아이템</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            {report.recommendations.map((rec) => (
              <div key={rec.id} style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: 10, padding: 11, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 10.5, fontWeight: 800, color: '#475569' }}>{rec.badge}</div>
                  <div style={{ marginTop: 3, fontSize: 13, fontWeight: 800, color: '#0f172a' }}>{rec.title}</div>
                  <div style={{ marginTop: 4, fontSize: 11.5, color: '#475569' }}>{rec.reason}</div>
                </div>
                <a
                  href={rec.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'inline-block', textAlign: 'center', padding: '7px 10px', borderRadius: 8, background: '#0f172a', color: '#ffffff', fontSize: 11.5, fontWeight: 700, textDecoration: 'none' }}
                >
                  {rec.ctaLabel}
                </a>
              </div>
            ))}
          </div>
        </div>

        <input type="text" placeholder="공유할 메모 남기기 (선택)" value={note} onChange={(e) => setNote(e.target.value)} style={{ width: '100%', padding: 9, border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13, marginBottom: 14, boxSizing: 'border-box' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
          <button type="button" onClick={copyReport} style={{ padding: '10px 16px', borderRadius: 8, border: 'none', background: '#0f172a', color: '#ffffff', fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>{copied ? '공유 텍스트 복사됨!' : '공유용 결과표 복사'}</button>
          <button type="button" onClick={onClose} style={{ padding: '10px 16px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#ffffff', color: '#0f172a', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>닫기</button>
        </div>
      </div>
    </div>
  );
}

export default function BodyFitReportModal({ isOpen, onClose, spec, onChangeSpec }) {
  if (!isOpen) return null;
  return (
    <ModalErrorBoundary onClose={onClose}>
      <ModalBody onClose={onClose} spec={spec} onChangeSpec={onChangeSpec} />
    </ModalErrorBoundary>
  );
}
