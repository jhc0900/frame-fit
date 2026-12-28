import React, { useMemo, useState } from 'react';

const BODY_PARTS = [
  { id: 'shoulder', label: '어깨 발달' },
  { id: 'chest', label: '가슴·등 두께' },
  { id: 'thigh', label: '허벅지·둔근 발달' },
  { id: 'slim_arm', label: '팔·소매 끼임 주의' },
];

const CATEGORIES = ['전체 기준', '코트·아우터', '니트·터틀넥', '셔츠', '바지'];

const FIT_STYLES = [
  { id: 'clean', label: '단정 미니멀 (정사이즈~세미오버)' },
  { id: 'relaxed', label: '여유 있는 실루엣 (릴랙스/와이드)' },
];

export default function BodyFitReportModal({ isOpen, onClose, reviews = [] }) {
  const [height, setHeight] = useState(175);
  const [weight, setWeight] = useState(92);
  const [selectedParts, setSelectedParts] = useState(['shoulder', 'chest', 'thigh']);
  const [category, setCategory] = useState('전체 기준');
  const [fitStyle, setFitStyle] = useState('clean');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const togglePart = (id) => {
    setSelectedParts((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const report = useMemo(() => {
    const hMeter = Number(height) / 100;
    const bmi = hMeter > 0 ? Number((Number(weight) / (hMeter * hMeter)).toFixed(1)) : 0;

    const hasUpper =
      selectedParts.includes('shoulder') ||
      selectedParts.includes('chest') ||
      selectedParts.includes('slim_arm');
    const hasLower = selectedParts.includes('thigh');

    let bodyType = '밸런스형 프레임';
    if (hasUpper && hasLower) {
      bodyType = '상·하체 복합 근육/볼륨형 (상체 프레임 + 하체 볼륨)';
    } else if (hasUpper) {
      bodyType = '상체 프레임 우세형 (어깨·가슴·암홀 압박 주의)';
    } else if (hasLower) {
      bodyType = '하체 볼륨 우세형 (허벅지·엉덩이·밑위 압박 주의)';
    }

    const upperRisk =
      selectedParts.includes('shoulder') ||
      selectedParts.includes('chest') ||
      selectedParts.includes('slim_arm')
        ? bmi >= 27
          ? '높음 (주의)'
          : '보통~높음'
        : '낮음 (양호)';

    const lowerRisk = selectedParts.includes('thigh')
      ? bmi >= 27
        ? '높음 (주의)'
        : '보통~높음'
      : '낮음 (양호)';

    let topSizeGuide = '105 기준 검토 (어깨·가슴 실측 우선)';
    if (weight >= 95 || bmi >= 30) {
      topSizeGuide =
        fitStyle === 'relaxed'
          ? '110 또는 여유 오버핏 권장'
          : '105~110 (가슴·암홀 단면 확인 필수)';
    } else if (weight >= 85 || bmi >= 26.5) {
      topSizeGuide =
        fitStyle === 'relaxed'
          ? '105~110 세미오버/릴랙스'
          : '105 기준 (어깨·가슴 끼임 시 110)';
    } else {
      topSizeGuide = fitStyle === 'relaxed' ? '100~105 여유 핏' : '100~105 정사이즈 기준';
    }

    let bottomSizeGuide = '32~34인치 또는 L~XL (허벅지·밑위 단면 우선)';
    if (weight >= 95 || selectedParts.includes('thigh')) {
      bottomSizeGuide =
        fitStyle === 'relaxed'
          ? '와이드/세미와이드 핏 + 허벅지 단면 여유 확보'
          : '스트레이트/세미와이드 중 허벅지·밑위 여유 모델 선별';
    } else {
      bottomSizeGuide = fitStyle === 'relaxed' ? '세미와이드·릴랙스 핏' : '레귤러·세미테이퍼드 핏';
    }

    const matchedReviews = Array.isArray(reviews)
      ? reviews
          .filter((item) => {
            const text = JSON.stringify(item).toLowerCase();
            if (category !== '전체 기준' && !text.includes(category.split('·')[0].toLowerCase())) {
              return false;
            }
            return true;
          })
          .slice(0, 2)
      : [];

    const summaryText = [
      `[FRAME FIT 체형·사이즈 분석 리포트]`,
      `- 스펙: ${height}cm / ${weight}kg (BMI ${bmi})`,
      `- 체형 판정: ${bodyType}`,
      `- 집중 품목: ${category} / 선호 핏: ${fitStyle === 'clean' ? '단정 미니멀' : '여유 실루엣'}`,
      `- 상체 주의도: ${upperRisk} | 상의 가이드: ${topSizeGuide}`,
      `- 하체 주의도: ${lowerRisk} | 하의 가이드: ${bottomSizeGuide}`,
      note.trim() ? `- 추가 메모: ${note.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return {
      bmi,
      bodyType,
      upperRisk,
      lowerRisk,
      topSizeGuide,
      bottomSizeGuide,
      matchedReviews,
      summaryText,
    };
  }, [height, weight, selectedParts, category, fitStyle, note, reviews]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(report.summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 9999,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '720px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: '#ffffff',
          color: '#111827',
          borderRadius: '14px',
          padding: '24px',
          boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}
        >
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.06em', color: '#4b5563' }}>
              FRAME FIT BODY & FIT REPORT
            </div>
            <h2 style={{ margin: '4px 0 0', fontSize: '20px', fontWeight: 800 }}>
              체형·사이즈 인바디 스타일 분석표
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: '1px solid #d1d5db',
              background: '#f9fafb',
              borderRadius: '8px',
              padding: '6px 12px',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            닫기
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            marginBottom: '16px',
          }}
        >
          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
            키 (cm)
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
            체중 (kg)
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '14px' }}
            />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
            고민 품목
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{
                padding: '8px 10px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '14px',
                background: '#fff',
              }}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div style={{ marginBottom: '14px' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}>
            발달 / 압박 체크 부위 (복수 선택)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {BODY_PARTS.map((part) => {
              const active = selectedParts.includes(part.id);
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => togglePart(part.id)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '999px',
                    border: active ? '1px solid #111827' : '1px solid #d1d5db',
                    backgroundColor: active ? '#111827' : '#ffffff',
                    color: active ? '#ffffff' : '#111827',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {part.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}>선호 핏 실루엣</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {FIT_STYLES.map((style) => {
              const active = fitStyle === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setFitStyle(style.id)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '8px',
                    border: active ? '1px solid #111827' : '1px solid #d1d5db',
                    backgroundColor: active ? '#f3f4f6' : '#ffffff',
                    color: '#111827',
                    fontSize: '13px',
                    fontWeight: active ? 700 : 500,
                    cursor: 'pointer',
                  }}
                >
                  {style.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ overflowX: 'auto', marginBottom: '16px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>
                <th style={{ padding: '10px' }}>검사 항목</th>
                <th style={{ padding: '10px' }}>판정 수치 / 상태</th>
                <th style={{ padding: '10px' }}>실전 핏 가이드</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '10px', fontWeight: 700 }}>체형 프레임 판정</td>
                <td style={{ padding: '10px' }}>
                  {height}cm / {weight}kg (BMI {report.bmi})
                </td>
                <td style={{ padding: '10px' }}>{report.bodyType}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '10px', fontWeight: 700 }}>상체 압박 & 상의</td>
                <td style={{ padding: '10px' }}>{report.upperRisk}</td>
                <td style={{ padding: '10px' }}>{report.topSizeGuide}</td>
              </tr>
              <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: '10px', fontWeight: 700 }}>하체 압박 & 하의</td>
                <td style={{ padding: '10px' }}>{report.lowerRisk}</td>
                <td style={{ padding: '10px' }}>{report.bottomSizeGuide}</td>
              </tr>
              <tr>
                <td style={{ padding: '10px', fontWeight: 700 }}>선택 품목 & 실루엣</td>
                <td style={{ padding: '10px' }}>{category}</td>
                <td style={{ padding: '10px' }}>
                  {fitStyle === 'clean'
                    ? '어깨선·가슴 단면이 무너지지 않는 범위에서 정사이즈~세미오버 유지'
                    : '암홀·허벅지·밑위 여유를 확보해 당김과 주름을 줄이는 실루엣 추천'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ marginBottom: '14px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
            추가 질문 / 메모 (선택)
          </label>
          <input
            type="text"
            placeholder="예: 105 코트 입을 때 겨드랑이·어깨 당김이 걱정돼요"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 10px',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              fontSize: '13px',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {report.matchedReviews.length > 0 && (
          <div
            style={{
              backgroundColor: '#f8fafc',
              borderRadius: '10px',
              padding: '12px',
              marginBottom: '16px',
              fontSize: '12px',
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: '6px' }}>아카이브 참고 사례</div>
            {report.matchedReviews.map((item, idx) => (
              <div key={idx} style={{ marginBottom: idx === 0 ? '6px' : 0, color: '#334155' }}>
                • {item.title || item.name || item.summary || JSON.stringify(item).slice(0, 90)}
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleCopy}
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#111827',
              color: '#ffffff',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {copied ? '결과표 복사 완료!' : '분석 결과표 텍스트 복사'}
          </button>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              color: '#111827',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            확인 완료
          </button>
        </div>
      </div>
    </div>
  );
}
