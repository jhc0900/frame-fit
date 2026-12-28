export const FIT_RECOMMENDATIONS = [
  {
    id: 'upper-frame-top',
    match: ({ upper, gender }) => Boolean(upper) && gender === 'male',
    badge: '상체 프레임 추천',
    title: '어깨·가슴 단면 여유가 살아나는 105~110 세미오버 상의',
    reason: '상체 발달 체형은 총장보다 어깨선·암홀 여유가 핏을 좌우합니다.',
    ctaLabel: '상체 핏 아이템 보기',
    url: 'https://frame-fit-livid.vercel.app/',
  },
  {
    id: 'lower-volume-bottom',
    match: ({ lower, fitStyle }) => Boolean(lower) || fitStyle === 'wide',
    badge: '하체 볼륨 추천',
    title: '허벅지·밑위 압박을 줄여주는 세미와이드·와이드 팬츠',
    reason: '허리 사이즈만 맞추면 허벅지·힙이 낄 수 있어 단면 여유가 핵심입니다.',
    ctaLabel: '하체 핏 아이템 보기',
    url: 'https://frame-fit-livid.vercel.app/',
  },
  {
    id: 'female-athlete-set',
    match: ({ gender }) => gender === 'female',
    badge: '여성 운동인 추천',
    title: '활동성과 라인 정리를 함께 잡는 에슬레저·세미오버 핏',
    reason: '운동 종목과 체형 볼륨에 맞춰 상·하의 압박 포인트를 분리 체크하세요.',
    ctaLabel: '여성 핏 가이드 보기',
    url: 'https://frame-fit-livid.vercel.app/',
  },
  {
    id: 'general-daily-fit',
    match: () => true,
    badge: '기본 핏 세팅',
    title: '내 스펙 기준 실패 없는 데일리·짐웨어 핏 조합',
    reason: '선호 핏 스타일을 기준으로 상·하의 밸런스를 맞춰보세요.',
    ctaLabel: '추천 세팅 확인하기',
    url: 'https://frame-fit-livid.vercel.app/',
  },
];

export function pickRecommendations(context) {
  const matched = FIT_RECOMMENDATIONS.filter((item) => {
    try {
      return item.match(context);
    } catch {
      return false;
    }
  });
  return matched.slice(0, 2);
}
