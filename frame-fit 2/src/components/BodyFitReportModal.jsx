import React, { useMemo, useState } from 'react';

export const BODY_PARTS = [
  { id: 'shoulder', label: '어깨·가슴 두꺼움' },
  { id: 'back', label: '등·광배 굵음' },
  { id: 'traps', label: '승모근·목둘레 발달' },
  { id: 'arm', label: '팔·소매 끼임 주의' },
  { id: 'thigh', label: '허벅지·둔근 발달' },
  { id: 'hip', label: '골반·엉덩이 볼륨' },
  { id: 'short_length', label: '기장 짧게 떨어지는 게 좋음' },
  { id: 'long_limb', label: '팔·다리 기장 여유 필요' },
];

export const CATEGORIES = ['전체 기준', '코트·아우터', '니트·터틀넥', '셔츠', '바지'];

export const FIT_STYLES = [
  { id: 'clean', label: '단정 미니멀 (정사이즈)' },
  { id: 'semiover', label: '세미오버 (여유 있되 단정)' },
  { id: 'relaxed', label: '릴랙스·오버핏 (넉넉한 상체)' },
  { id: 'wide', label: '와이드·스트레이트 (여유 하체/기장)' },
];

export const TOP_SIZES = ['자동 추천', '95~100', '100', '105', '110', '115 이상'];
export const BOTTOM_SIZES = ['자동 추천', '30~31인치 (S~M)', '32~33인치 (M~L)', '34인치 이상 (L~XL+)'];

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
          <div style={{ background: '#fff', color: '#0f172a', borderRadius: 14, padding: 24, maxWidth: 420, width: '100%' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>분석표 표시 중 오류가 발생했습니다</h3>
            <p style={{ margin: '10px 0 18px', fontSize: 13, color: '#475569' }}>입력값을 초기화한 뒤 다시 열어주세요.</p>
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
  const parts = Array.isArray(s.frameTypes) ? s.frameTypes.map(String) : [];
  const fitStyle = String(s.fitPreference || 'semiover');
  const category = String(s.category || '전체 기준');
  const topPref = String(s.topSizePref || '자동 추천');
  const bottomPref = String(s.bottomSizePref || '자동 추천');

  const bmi = Number((w / ((h / 100) * (h / 100))).toFixed(1));
  const upper = parts.some((p) => ['shoulder', 'back', 'traps', 'arm'].includes(p));
  const lower = parts.some((p) => ['thigh', 'hip'].includes(p));
  const shortLen = parts.includes('short_length');
  const longLimb = parts.includes('long_limb');

  const bmiBand = bmi >= 30 ? '고볼륨 구간' : bmi >= 25 ? '프레임·체중 우세' : '표준·슬림 구간';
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

  const upperLevel = upperScore >= 55 ? '주의 (상체 단면 필수)' : upper || upperScore >= 25 ? '체크 권장' : '안정';
  const lowerLevel = lowerScore >= 55 ? '주의 (허벅지·밑위 필수)' : lower || lowerScore >= 15 ? '체크 권장' : '안정';

  const bodyType =
    upper && lower
      ? '상·하체 복합 프레임형 (어깨·가슴·허벅지 동시 체크)'
      : upper
        ? '상체 프레임 우세형 (어깨·등·암홀·소매 단면 우선)'
        : lower
          ? '하체 볼륨 우세형 (허벅지·엉덩이·밑위 단면 우선)'
          : '균형형 프레임 (표준 실측 기준)';

  const fitLabel = FIT_STYLES.find((f) => f.id === fitStyle)?.label || fitStyle;

  let baseTop = '105';
  if (topPref !== '자동 추천') {
    baseTop = topPref;
  } else if (w >= 103 || bmi >= 33) {
    baseTop = fitStyle === 'clean' ? '110 (어깨·가슴 정핏 확인)' : '115 이상 / 110 넉넉핏';
  } else if (w >= 94 || bmi >= 30) {
    baseTop = fitStyle === 'relaxed' || fitStyle === 'wide' ? '110~115 릴랙스/오버핏' : '110 기준 (가슴·등 여유)';
  } else if (w >= 82 || bmi >= 26) {
    baseTop = fitStyle === 'clean' ? '105 단정핏' : '105~110 세미오버';
  } else if (w >= 70 || bmi >= 22) {
    baseTop = fitStyle === 'relaxed' || fitStyle === 'wide' ? '105 오버/릴랙스' : '100~105 기준';
  } else {
    baseTop = fitStyle === 'relaxed' || fitStyle === 'wide' ? '100~105 루즈핏' : '95~100 슬림·정핏';
  }

  const fitMod =
    fitStyle === 'relaxed' ? '드롭숄더·여유 총장' : fitStyle === 'wide' ? '박스·와이드 비율' : fitStyle === 'semiover' ? '가슴·어깨 1~2cm 여유' : '어깨선 정핏';
  const upperFocus = parts.includes('arm') ? '암홀·소매통 필수' : parts.includes('traps') ? '목둘레·승모근 여유' : parts.includes('back') ? '등·광배 단면 확인' : parts.includes('shoulder') ? '어깨·가슴 단면 확인' : shortLen ? '짧은 기장 위주' : longLimb ? '소매·기장 여유' : '표준 밸런스';
  const topSize = `${baseTop} · ${fitMod} (${upperFocus})`;

  let bottomSize = '32~33인치 / 스탠다드·세미와이드';
  if (bottomPref !== '자동 추천') {
    const baseNum = bottomPref.split(' ')[0];
    const cutTag = shortLen ? '숏기장' : longLimb ? '롱기장' : '표준기장';
    const fitTag = fitStyle === 'wide' ? '와이드 실루엣' : fitStyle === 'relaxed' ? '릴랙스 여유 핏' : fitStyle === 'semiover' ? '세미와이드 단정 핏' : '단정 스트레이트 핏';
    bottomSize = `${baseNum} · ${fitTag} (${cutTag})`;
  } else if (fitStyle === 'wide') {
    bottomSize = w >= 95 || lower ? '33~34인치 / 와이드 핏 (허벅지·밑위 넉넉)' : '32~33인치 / 와이드 핏 (기장·통 여유)';
  } else if (fitStyle === 'relaxed') {
    bottomSize = w >= 92 || lower ? '33~34인치 / 릴랙스 세미와이드' : '31~33인치 / 릴랙스 스트레이트';
  } else if (fitStyle === 'clean') {
    bottomSize = w >= 92 || lower ? '32~34인치 / 단정 세미와이드 (허벅지 끼임 주의)' : '30~32인치 / 단정 스트레이트';
  } else {
    bottomSize = w >= 92 || lower ? '32~34인치 / 세미와이드 (허벅지·밑위 여유)' : '31~33인치 / 세미와이드·스트레이트';
  }

  const upperDetail = parts.includes('arm') ? '팔·암홀 끼임이 쉬우므로 소매통과 겨드랑이 여유를 먼저 보세요.' : parts.includes('traps') ? '승모근·목둘레가 뜰 수 있으니 카라·넥라인 여유와 어깨선을 함께 보세요.' : '어깨선과 가슴 단면이 당기지 않는지 체크한 뒤 총장을 맞추세요.';
  const lengthDetail = shortLen ? '기장을 짧게 떨어뜨리는 세팅이 유리하므로 상·하의 총장을 먼저 확인하세요.' : longLimb ? '팔·다리 기장이 짧지 않도록 소매장과 밑위·기장 여유를 확보하세요.' : '표준 기장 기준으로 상·하의 비율 균형을 맞추세요.';

  const list = Array.isArray(rawReviews) ? rawReviews : [];
  const matched = list.filter((r) => {
    if (!r || category === '전체 기준') return true;
    try {
      return JSON.stringify(r).toLowerCase().includes(category.split('·')[0].toLowerCase());
    } catch {
      return false;
    }
  }).slice(0, 2);

  const partNames = parts.map((id) => BODY_PARTS.find((p) => p.id === id)?.label).filter(Boolean);
  const text = [
    '[FRAME FIT 인바디 스타일 체형·사이즈 분석표]',
    `- 측정 스펙: ${h}cm / ${w}kg (BMI ${bmi} · ${bmiBand})`,
    `- 체형 판정: ${bodyType}`,
    `- 상체/하체 주의도: 상체 ${upperLevel} · 하체 ${lowerLevel}`,
    `- 체크 부위: ${partNames.length ? partNames.join(', ') : '없음'}`,
    `- 집중 품목: ${category} | 선호 핏: ${fitLabel}`,
    `- 상의 추천: ${topSize}`,
    `- 하의 추천: ${bottomSize}`,
    `- 실전 체크: ${upperDetail} ${lengthDetail}`,
  ].join('\n');

  return { h, w, bmi, bmiBand, upper, lower, upperLevel, lowerLevel, bodyType, fitLabel, topSize, bottomSize, upperDetail, lengthDetail, matched, text };
}

function ModalBody({ onClose, spec, onChangeSpec, reviews }) {
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const s = spec && typeof spec === 'object' ? spec : {};
  const height = Number(s.height) || 175;
  const weight = Number(s.weight) || 92;
  const parts = Array.isArray(s.frameTypes) ? s.frameTypes : [];
  const fitStyle = String(s.fitPreference || 'semiover');
  const category = String(s.category || '전체 기준');
  const topPref = String(s.topSizePref || '자동 추천');
  const bottomPref = String(s.bottomSizePref || '자동 추천');

  const updateSpec = (patch) => {
    if (typeof onChangeSpec === 'function') onChangeSpec(patch);
  };
  const togglePart = (id) => {
    const next = parts.includes(id) ? parts.filter((x) => x !== id) : [...parts, id];
    updateSpec({ frameTypes: next });
  };

  const report = useMemo(() => {
    const base = buildFitAnalysis(s, reviews);
    return { ...base, text: note.trim() ? `${base.text}\n- 추가 메모: ${note.trim()}` : base.text };
  }, [s, reviews, note]);

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(report.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const badgeStyle = (level) => {
    if (String(level).includes('주의')) return { background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' };
    if (String(level).includes('체크')) return { background: '#fffbeb', color: '#92400e', border: '1px solid #fde68a' };
    return { background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0' };
  };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.72)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14, zIndex: 99999 }} onClick={onClose}>
      <div style={{ width: '100%', maxWidth: 820, maxHeight: '92vh', overflowY: 'auto', backgroundColor: '#ffffff', color: '#0f172a', borderRadius: 18, padding: 24, border: '1px solid #e2e8f0', boxShadow: '0 24px 64px rgba(15,23,42,0.35)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, paddingBottom: 14, borderBottom: '2px solid #0f172a', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: '#64748b' }}>FRAME FIT · BODY & SIZE ANALYZER</div>
            <h2 style={{ margin: '4px 0 0', fontSize: 21, fontWeight: 900 }}>체형·사이즈 인바디 스타일 결과표</h2>
          </div>
          <button type="button" onClick={onClose} style={{ border: '1px solid #cbd5e1', borderRadius: 8, padding: '7px 13px', background: '#f8fafc', color: '#0f172a', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>닫기</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, marginBottom: 16 }}>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>체질량지수 (BMI)</div>
            <div style={{ marginTop: 4, fontSize: 20, fontWeight: 900 }}>{report.bmi}</div>
            <div style={{ marginTop: 2, fontSize: 11, color: '#475569' }}>{report.bmiBand}</div>
          </div>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>상체 프레임 지수</div>
            <div style={{ marginTop: 4, fontSize: 15, fontWeight: 800 }}>{report.upperLevel}</div>
            <div style={{ marginTop: 2, fontSize: 11, color: '#475569' }}>{report.topSize}</div>
          </div>
          <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>하체 볼륨 지수</div>
            <div style={{ marginTop: 4, fontSize: 15, fontWeight: 800 }}>{report.lowerLevel}</div>
            <div style={{ marginTop: 2, fontSize: 11, color: '#475569' }}>{report.bottomSize}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))', gap: 10, marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>키 (cm)<input type="number" value={height} onChange={(e) => updateSpec({ height: Number(e.target.value) || 0 })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, boxSizing: 'border-box', fontWeight: 700 }} /></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>체중 (kg)<input type="number" value={weight} onChange={(e) => updateSpec({ weight: Number(e.target.value) || 0 })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, boxSizing: 'border-box', fontWeight: 700 }} /></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>집중 품목<select value={category} onChange={(e) => updateSpec({ category: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', fontWeight: 600 }}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>상의 기준<select value={topPref} onChange={(e) => updateSpec({ topSizePref: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', fontWeight: 600 }}>{TOP_SIZES.map((sz) => <option key={sz}>{sz}</option>)}</select></label>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>하의 기준<select value={bottomPref} onChange={(e) => updateSpec({ bottomSizePref: e.target.value })} style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff', fontWeight: 600 }}>{BOTTOM_SIZES.map((sz) => <option key={sz}>{sz}</option>)}</select></label>
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 6 }}>프레임·체형 특징 ({parts.length}개 선택)</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {BODY_PARTS.map((p) => {
              const active = parts.includes(p.id);
              return <button key={p.id} type="button" onClick={() => togglePart(p.id)} style={{ padding: '6px 11px', borderRadius: 999, border: '1px solid #0f172a', background: active ? '#0f172a' : '#ffffff', color: active ? '#ffffff' : '#0f172a', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>{p.label}</button>;
            })}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 6 }}>선호 핏 실루엣</div>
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
                <th style={{ padding: '10px 12px', width: '22%' }}>검사 항목</th>
                <th style={{ padding: '10px 12px', width: '24%' }}>측정·등급</th>
                <th style={{ padding: '10px 12px', width: '54%' }}>인바디 스타일 판정 & 실전 가이드</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#ffffff' }}><td style={{ padding: '10px 12px', fontWeight: 800 }}>체형 프레임 종합</td><td style={{ padding: '10px 12px', fontWeight: 700 }}>{report.h}cm / {report.w}kg</td><td style={{ padding: '10px 12px' }}>{report.bodyType}</td></tr>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}><td style={{ padding: '10px 12px', fontWeight: 800 }}>상의 사이즈 가이드</td><td style={{ padding: '10px 12px' }}><span style={{ ...badgeStyle(report.upperLevel), padding: '3px 8px', borderRadius: 999, fontWeight: 700, fontSize: 11 }}>{report.upperLevel}</span></td><td style={{ padding: '10px 12px', fontWeight: 700 }}>{report.topSize}</td></tr>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#ffffff' }}><td style={{ padding: '10px 12px', fontWeight: 800 }}>하의 사이즈 가이드</td><td style={{ padding: '10px 12px' }}><span style={{ ...badgeStyle(report.lowerLevel), padding: '3px 8px', borderRadius: 999, fontWeight: 700, fontSize: 11 }}>{report.lowerLevel}</span></td><td style={{ padding: '10px 12px', fontWeight: 700 }}>{report.bottomSize}</td></tr>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}><td style={{ padding: '10px 12px', fontWeight: 800 }}>부위별 압박 포인트</td><td style={{ padding: '10px 12px', fontWeight: 600 }}>{report.fitLabel.split(' ')[0]}</td><td style={{ padding: '10px 12px' }}>{report.upperDetail} {report.lengthDetail}</td></tr>
              <tr style={{ background: '#ffffff' }}><td style={{ padding: '10px 12px', fontWeight: 800 }}>집중 품목 매칭</td><td style={{ padding: '10px 12px', fontWeight: 700 }}>{category}</td><td style={{ padding: '10px 12px' }}>{report.matched[0]?.title || report.matched[0]?.name || '내 체형 기준 아카이브 대조 준비됨'}</td></tr>
            </tbody>
          </table>
        </div>

        <input type="text" placeholder="추가 메모나 궁금한 핏 포인트를 적어보세요 (선택)" value={note} onChange={(e) => setNote(e.target.value)} style={{ width: '100%', padding: 9, border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13, marginBottom: 14, boxSizing: 'border-box' }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
          <button type="button" onClick={copyReport} style={{ padding: '10px 16px', borderRadius: 8, border: 'none', background: '#0f172a', color: '#ffffff', fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>{copied ? '결과표 복사 완료!' : '분석 결과표 텍스트 복사'}</button>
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
