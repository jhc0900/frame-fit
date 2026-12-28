export const FIT_RECOMMENDATIONS = [
  {
    id: 'upper-and-lower-frame',
    match: ({ upper, lower }) => Boolean(upper) && Boolean(lower),
    badge: '핵심 추천 · 상·하체 복합 프레임',
    title: '어깨·가슴 여유 상의 + 허벅지·밑위 단면 팬츠',
    reason: '상체는 기장보다 어깨·암홀 여유가, 하체는 허리보다 허벅지·밑위 단면 여유가 핏을 결정합니다.',
    guide: '상의는 암홀·어깨선 당김을 먼저 보고, 하의는 허벅지 가장 굵은 부위와 밑위 여유를 우선으로 확인하세요. 둘 중 하나라도 조이면 전체 실루엣이 망가집니다.',
    checklist: [
      '상의: 팔을 앞으로 뻗었을 때 겨드랑이·어깨선이 심하게 당기지 않는가',
      '하의: 앉았을 때 허벅지·힙 압박이 과하지 않고 밑위가 낀 느낌 없는가',
      '총장/기장: 사이즈를 올렸을 때 기장이 과하게 길어지지 않는가',
    ],
    ctaLabel: '추천 핏 가이드 보기',
    links: [
      {
        label: '상체 여유 핏 아이템 보기',
        sub: '어깨·암홀 단면 체크용',
        url: '',
      },
      {
        label: '하체 단면 여유 팬츠 보기',
        sub: '허벅지·밑위 여유 체크용',
        url: '',
      },
    ],
    url: '',
    linkLabel: '추천 아이템 보기',
  },
  {
    id: 'lower-volume-bottom',
    match: ({ lower, fitStyle }) => Boolean(lower) || fitStyle === 'wide',
    badge: '핵심 추천 · 하체 발달 / 여유 핏',
    title: '허벅지·밑위 단면 중심 팬츠 가이드',
    reason: '허리 인치만 맞추면 허벅지나 힙에서 걸릴 수 있으니 허벅지·밑위 단면 여유를 먼저 보세요.',
    guide: '착용 전 허벅지 단면과 밑위 길이를 확인하고, 앉았을 때 허벅지·무릎 당김이 없는지 체크하세요. 허리에 맞추기보다 허벅지 단면 여유를 우선으로 보는 것이 실패를 줄입니다.',
    checklist: [
      '허벅지 단면: 평소 입던 바지 대비 여유가 충분한가',
      '밑위 길이: 골반·힙 볼륨을 감싸기에 부족하지 않은가',
      '허리 밴딩/수선: 허리가 크다면 벨트나 수선으로 정리 가능한지',
    ],
    ctaLabel: '추천 핏 가이드 보기',
    links: [
      {
        label: '하체 여유 핏 팬츠 보기',
        sub: '허벅지·밑위 단면 기준',
        url: '',
      },
    ],
    url: '',
    linkLabel: '하체 핏 추천 아이템 보기',
  },
  {
    id: 'upper-frame-top',
    match: ({ upper, gender }) => Boolean(upper) && gender === 'male',
    badge: '핵심 추천 · 상체 발달 핏',
    title: '어깨·암홀·소매통 중심 상의 가이드',
    reason: '상체 프레임이 있는 체형은 총장보다 어깨너비와 암홀·소매통 여유가 실루엣을 결정합니다.',
    guide: '팔을 앞으로 뻗거나 올렸을 때 겨드랑이·어깨선이 심하게 조이지 않는 패턴을 고르세요. 총장이 길어지기보다 어깨 드롭과 암홀 여유가 확보된 핏이 깔끔합니다.',
    checklist: [
      '어깨너비·드롭: 어깨선이 안쪽으로 말려 들어가지 않는가',
      '암홀·소매통: 팔뚝·가슴 둘레가 답답하게 끼지 않는가',
      '총장 밸런스: 사이즈 업 시 기장이 너무 길어져 비율이 무너지지 않는가',
    ],
    ctaLabel: '추천 핏 가이드 보기',
    links: [
      {
        label: '상체 여유 핏 상의 보기',
        sub: '어깨·암홀·소매통 기준',
        url: '',
      },
    ],
    url: '',
    linkLabel: '상체 핏 추천 아이템 보기',
  },
  {
    id: 'female-athlete-fit',
    match: ({ gender }) => gender === 'female',
    badge: '핵심 추천 · 여성 핏',
    title: '활동성·라인 균형 세미여유 핏 가이드',
    reason: '운동 종목과 체형 볼륨에 맞춰 상·하의 압박 포인트와 기장 밸런스를 함께 보세요.',
    guide: '동작 시 말려 올라가거나 조이는 부위가 없는지 확인하고, 선호 핏에 맞춰 단면을 조절하세요.',
    checklist: [
      '가동성: 큰 동작이나 스트레칭 시 당김·말림이 없는가',
      '압박감: 허리·어깨·허벅지 라인이 과하게 조이지 않는가',
      '기장감: 상·하의 비율이 어색하지 않은가',
    ],
    ctaLabel: '추천 핏 가이드 보기',
    links: [
      {
        label: '여성 핏 추천 아이템 보기',
        sub: '활동성·라인 밸런스 기준',
        url: '',
      },
    ],
    url: '',
    linkLabel: '여성 핏 추천 아이템 보기',
  },
  {
    id: 'default-fit',
    match: () => true,
    badge: '핵심 추천 · 기본 핏',
    title: '데일리·짐웨어 기준 핏 가이드',
    reason: '내 키·체중·선호 핏을 기준으로 과하지 않고 깔끔하게 떨어지는 기본 핏입니다.',
    guide: '기장과 어깨·허리 기준이 내 체형에 맞는지 확인한 뒤 세부 옵션을 선택하세요.',
    checklist: [
      '기본 실루엣: 너무 타이트하지도 과하게 부하지도 않은가',
      '착용감: 장시간 착용 시 불편한 부위가 없는가',
      '활용도: 일상과 운동 중 원하는 목적에 맞는지',
    ],
    ctaLabel: '추천 핏 가이드 보기',
    links: [
      {
        label: '기준 핏 아이템 보기',
        sub: '데일리·짐웨어 기준',
        url: '',
      },
    ],
    url: '',
    linkLabel: '기준 핏 아이템 보기',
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
