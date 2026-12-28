import React, { useMemo, useState } from 'react';

const BODY_PARTS = [
  { id: 'shoulder', label: '어깨·가슴 두꺼움' },
  { id: 'back', label: '등·광배 굵음' },
  { id: 'traps', label: '승모근·목둘레 발달' },
  { id: 'arm', label: '팔·소매 끼임 주의' },
  { id: 'thigh', label: '허벅지·둔근 발달' },
  { id: 'hip', label: '골반·엉덩이 볼륨' },
  { id: 'short_length', label: '기장 짧게 떨어지는 게 좋음' },
  { id: 'long_limb', label: '팔·다리 기장 여유 필요' },
];

const CATEGORIES = ['전체 기준', '코트·아우터', '니트·터틀넥', '셔츠', '바지'];
const FIT_STYLES = [
  { id: 'clean', label: '단정 미니멀 (정사이즈)' },
  { id: 'semiover', label: '세미오버 (여유 있되 단정)' },
  { id: 'relaxed', label: '릴랙스·오버핏 (넉넉한 상체)' },
  { id: 'wide', label: '와이드·스트레이트 (여유 하체/기장)' },
];
const TOP_SIZES = ['자동 추천', '100', '105', '110', '115 이상'];
const BOTTOM_SIZES = ['자동 추천', '30~31인치 (S~M)', '32~33인치 (M~L)', '34인치 이상 (L~XL+)'];

export default function BodyFitReportModal({ isOpen, onClose, spec, onChangeSpec, reviews = [] }) {
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const safeSpec = spec || {};
  const height = Number(safeSpec.height) || 175;
  const weight = Number(safeSpec.weight) || 92;
  const parts = Array.isArray(safeSpec.frameTypes) ? safeSpec.frameTypes : [];
  const fitStyle = safeSpec.fitPreference || 'semiover';
  const category = safeSpec.category || '전체 기준';
  const topPref = safeSpec.topSizePref || '자동 추천';
  const bottomPref = safeSpec.bottomSizePref || '자동 추천';

  const updateSpec = (patch) => {
    if (typeof onChangeSpec === 'function') {
      onChangeSpec(patch);
    }
  };

  const togglePart = (id) => {
    const next = parts.includes(id) ? parts.filter((x) => x !== id) : [...parts, id];
    updateSpec({ frameTypes: next });
  };

  const report = useMemo(() => {
    const h = height > 0 ? height : 175;
    const w = weight > 0 ? weight : 92;
    const bmi = Number((w / ((h / 100) * (h / 100))).toFixed(1));
    const upper = parts.some((p) => ['shoulder', 'back', 'traps', 'arm'].includes(p));
    const lower = parts.some((p) => ['thigh', 'hip'].includes(p));

    const bodyType =
      upper && lower
        ? '상·하체 복합 볼륨/프레임형'
        : upper
          ? '상체 프레임 우세형 (어깨·등·암홀 여유 우선)'
          : lower
            ? '하체 볼륨 우세형 (허벅지·엉덩이·밑위 단면 우선)'
            : '밸런스형 체형';

    const topGuide =
      topPref !== '자동 추천'
        ? `${topPref} 기준 + ${fitStyle === 'relaxed' ? '어깨·암홀 넉넉하게' : '단면·끼임 체크'}`
        : w >= 95 || bmi >= 30
          ? fitStyle === 'relaxed' ? '110 이상 (여유 오버핏)' : '105~110 (어깨·가슴 단면 우선)'
          : w >= 85 || bmi >= 26.5
            ? fitStyle === 'clean' ? '105 기준 (끼임 시 110)' : '105~110 세미/릴랙스'
            : '100~105 기준';

    const bottomGuide =
      bottomPref !== '자동 추천'
        ? `${bottomPref} 기준 + ${fitStyle === 'wide' || fitStyle === 'relaxed' ? '와이드·여유 핏' : '단면 체크'}`
        : lower || w >= 92
          ? fitStyle === 'wide' || fitStyle === 'relaxed' ? '33~34인치 / 와이드·세미와이드' : '32~34인치 / 허벅지·밑위 여유 핏'
          : '31~33인치 / 스탠다드·세미와이드';

    const matched = Array.isArray(reviews)
      ? reviews
          .filter(
            (r) =>
              category === '전체 기준' ||
              JSON.stringify(r).toLowerCase().includes(category.split('·')[0].toLowerCase())
          )
          .slice(0, 2)
      : [];

    const text = [
      '[FRAME FIT 체형·사이즈 분석표]',
      `- 스펙: ${h}cm / ${w}kg (BMI ${bmi})`,
      `- 체형: ${bodyType}`,
      `- 품목: ${category} | 선호 핏: ${FIT_STYLES.find((f) => f.id === fitStyle)?.label || fitStyle}`,
      `- 상의 추천: ${topGuide}`,
      `- 하의 추천: ${bottomGuide}`,
      note.trim() ? `- 메모: ${note.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return { h, w, bmi, bodyType, upper, lower, topGuide, bottomGuide, matched, text };
  }, [height, weight, parts, fitStyle, category, topPref, bottomPref, note, reviews]);

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(report.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.65)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 99999,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 760,
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#ffffff',
          color: '#111827',
          borderRadius: 16,
          padding: 24,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>체형·사이즈 인바디 스타일 분석표</h2>
          <button
            type="button"
            onClick={onClose}
            style={{ border: '1px solid #d1d5db', borderRadius: 8, padding: '6px 12px', background: '#f9fafb', fontWeight: 700, cursor: 'pointer' }}
          >
            닫기
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 700 }}>
            키 (cm)
            <input
              type="number"
              value={height}
              onChange={(e) => updateSpec({ height: Number(e.target.value) || 0 })}
              style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, boxSizing: 'border-box' }}
            />
          </label>
          <label style={{ fontSize: 12, fontWeight: 700 }}>
            체중 (kg)
            <input
              type="number"
              value={weight}
              onChange={(e) => updateSpec({ weight: Number(e.target.value) || 0 })}
              style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, boxSizing: 'border-box' }}
            />
          </label>
          <label style={{ fontSize: 12, fontWeight: 700 }}>
            고민 품목
            <select
              value={category}
              onChange={(e) => updateSpec({ category: e.target.value })}
              style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff' }}
            >
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label style={{ fontSize: 12, fontWeight: 700 }}>
            상의 기준
            <select
              value={topPref}
              onChange={(e) => updateSpec({ topSizePref: e.target.value })}
              style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff' }}
            >
              {TOP_SIZES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label style={{ fontSize: 12, fontWeight: 700 }}>
            하의 기준
            <select
              value={bottomPref}
              onChange={(e) => updateSpec({ bottomSizePref: e.target.value })}
              style={{ width: '100%', marginTop: 4, padding: 8, border: '1px solid #cbd5e1', borderRadius: 8, background: '#fff' }}
            >
              {BOTTOM_SIZES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>프레임 특징 ({parts.length}개 선택)</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {BODY_PARTS.map((p) => {
              const active = parts.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => togglePart(p.id)}
                  style={{
                    padding: '6px 11px',
                    borderRadius: 999,
                    border: '1px solid #111827',
                    background: active ? '#111827' : '#fff',
                    color: active ? '#fff' : '#111827',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>선호 핏</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 6 }}>
            {FIT_STYLES.map((f) => {
              const active = fitStyle === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => updateSpec({ fitPreference: f.id })}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 8,
                    border: active ? '1.5px solid #111827' : '1px solid #cbd5e1',
                    background: active ? '#f3f4f6' : '#fff',
                    fontSize: 12,
                    fontWeight: active ? 800 : 500,
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, marginBottom: 14 }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>
              <th style={{ padding: 10 }}>항목</th>
              <th style={{ padding: 10 }}>판정 수치</th>
              <th style={{ padding: 10 }}>실전 핏 가이드</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={{ padding: 10, fontWeight: 700 }}>체형 판정</td>
              <td style={{ padding: 10 }}>{report.h}cm / {report.w}kg (BMI {report.bmi})</td>
              <td style={{ padding: 10 }}>{report.bodyType}</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={{ padding: 10, fontWeight: 700 }}>상체 압박 & 상의</td>
              <td style={{ padding: 10 }}>{report.upper ? '주의 체크' : '보통'}</td>
              <td style={{ padding: 10 }}>{report.topGuide}</td>
            </tr>
            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={{ padding: 10, fontWeight: 700 }}>하체 압박 & 하의</td>
              <td style={{ padding: 10 }}>{report.lower ? '주의 체크' : '보통'}</td>
              <td style={{ padding: 10 }}>{report.bottomGuide}</td>
            </tr>
            <tr>
              <td style={{ padding: 10, fontWeight: 700 }}>집중 품목</td>
              <td style={{ padding: 10 }}>{category}</td>
              <td style={{ padding: 10 }}>{report.matched[0]?.title || report.matched[0]?.name || '내 스펙 기준 실전 핏 비교'}</td>
            </tr>
          </tbody>
        </table>

        <input
          type="text"
          placeholder="추가 질문/메모 (선택)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          style={{ width: '100%', padding: 9, border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13, marginBottom: 14, boxSizing: 'border-box' }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
          <button
            type="button"
            onClick={copyReport}
            style={{ padding: '10px 16px', borderRadius: 8, border: 'none', background: '#111827', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
          >
            {copied ? '복사 완료!' : '분석 결과표 텍스트 복사'}
          </button>
          <button
            type="button"
            onClick={onClose}
            style={{ padding: '10px 16px', borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 700, cursor: 'pointer' }}
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
