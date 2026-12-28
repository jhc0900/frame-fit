export const FIT_RECOMMENDATIONS = [
  {
    id: 'lower-volume-bottom',
    match: ({ lower, fitStyle }) => Boolean(lower) || fitStyle === 'wide',
    badge: '핵심 추천 · 하체 핏',
    title: '허벅지·밑위 여유 단면 팬츠',
    reason: '허리 인치만 맞추면 허벅지나 힙에서 걸릴 수 있으니 허벅지·밑위 단면 여유를 먼저 보세요.',
    guide: '착용 전 허벅지 단면과 밑위 길이를 확인하고, 앉았을 때 허벅지·무릎 당김이 없는지 체크하세요. 허리에 맞추기보다 허벅지 단면 여유를 우선으로 보는 것이 실패를 줄입니다.',
    ctaLabel: '추천 핏 가이드 보기',
    linkLabel: '하체 핏 추천 아이템 보기',
    url: 'https://frame-fit-livid.vercel.app/',
  },
  {
    id: 'upper-frame-top',
    match: ({ upper, gender }) => Boolean(upper) && gender === 'male',
    badge: '핵심 추천 · 상체 핏',
    title: '어깨·암홀 여유 단면 상의',
    reason: '상체 프레임이 있는 체형은 총장보다 어깨너비와 암홀·소매통 여유가 실루엣을 결정합니다.',
    guide: '팔을 앞으로 뻗거나 올렸을 때 겨드랑이·어깨선이 심하게 조이지 않는 패턴을 고르세요. 총장이 길어지기보다 어깨 드롭과 암홀 여유가 확보된 핏이 깔끔합니다.',
    ctaLabel: '추천 핏 가이드 보기',
    linkLabel: '상체 핏 추천 아이템 보기',
    url: 'https://frame-fit-livid.vercel.app/',
  },
  {
    id: 'female-athlete-fit',
    match: ({ gender }) => gender === 'female',
    badge: '핵심 추천 · 여성 핏',
    title: '활동성·라인 균형 세미여유 핏',
    reason: '운동 종목과 체형 볼륨에 맞춰 상·하의 압박 포인트와 기장 밸런스를 함께 보세요.',
    guide: '동작 시 말려 올라가거나 조이는 부위가 없는지 확인하고, 선호 핏에 맞춰 단면을 조절하세요.',
    ctaLabel: '추천 핏 가이드 보기',
    linkLabel: '여성 핏 추천 아이템 보기',
    url: 'https://frame-fit-livid.vercel.app/',
  },
  {
    id: 'default-fit',
    match: () => true,
    badge: '핵심 추천 · 기본 핏',
    title: '데일리·짐웨어 기준 핏',
    reason: '내 키·체중·선호 핏을 기준으로 과하지 않고 깔끔하게 떨어지는 기본 핏입니다.',
    guide: '기장과 어깨·허리 기준이 내 체형에 맞는지 확인한 뒤 세부 옵션을 선택하세요.',
    ctaLabel: '추천 핏 가이드 보기',
    linkLabel: '기준 핏 아이템 보기',
    url: 'https://frame-fit-livid.vercel.app/',
  },
];

export function pickRecommendations(context = {}) {
  const found = FIT_RECOMMENDATIONS.find((item) => {
    try {
      return typeof item.match === 'function' && item.match(context);
    } catch {
      return false;
    }
  });
  return [found || FIT_RECOMMENDATIONS[FIT_RECOMMENDATIONS.length - 1]];
}
