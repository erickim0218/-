// 페이지별 제목·설명. 앱 안에서 탭을 바꿀 때와, 빌드할 때 페이지별 HTML을
// 미리 만들 때(카톡·인스타 링크 미리보기, 검색엔진) 같은 값을 씁니다.

export const SITE_URL = 'https://re-position.co.kr';
export const OG_IMAGE = `${SITE_URL}/og-image.png`;

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
}

export const DEFAULT_ROUTE_META: RouteMeta = {
  path: '/',
  title: 'REPOSITION | 스펙은 바꾸지 않습니다. 읽히는 방식을 바꿉니다.',
  description:
    '대기업 광고대행사 출신 브랜드 전략가 기획자J가 당신의 경험을 기업이 선택할 이유로 바꿉니다. 자소서·면접·이력서 리포지셔닝 부트캠프와 1:1 컨설팅.'
};

export const ROUTE_META: Record<string, RouteMeta> = {
  home: DEFAULT_ROUTE_META,
  bootcamp: {
    path: '/bootcamp',
    title: 'AI를 이기는 리포지셔닝 부트캠프 | 단 3주, 기업이 당신을 선택할 이유',
    description:
      '3주 동안 자기설득서, 완벽통제면접, 취업 STP·REAL NEEDS 이력서를 내 경험에 적용합니다. 주차별 1:1 밀착 컨설팅 포함, 1회차 후 24시간 이내 전액 환불 가능.'
  },
  consulting: {
    path: '/consulting',
    title: '기획자 J의 1:1 밀착 리포지셔닝 컨설팅 | REPOSITION',
    description:
      '스펙이 부족해서가 아니라 제대로 설명하지 못해서 떨어질 수 있습니다. 60분 1:1 밀착 컨설팅과 개인별 리포지셔닝 리포트, 30일 카톡 방향 피드백으로 기업이 당신을 선택할 이유를 정리합니다.'
  },
  repositioning: {
    path: '/repositioning',
    title: '리포지셔닝이란? | 같은 스펙, 다르게 읽히는 법',
    description:
      '인사담당자는 처음 제시된 기준으로 판단합니다. 마케팅의 포지셔닝을 취업에 옮겨, 내 경험이 기업이 원하는 역량으로 읽히게 만드는 방법을 소개합니다.'
  },
  practical: {
    path: '/practical',
    title: '무료 자료 3종 | 자기설득서·완벽통제면접·취업 STP',
    description:
      '기획자J의 자소서·면접·이직 리포지셔닝 실전 자료를 무료로 받아보세요. 자기설득서, 완벽통제면접, 취업 STP 전략 PDF.'
  },
  'pro-payment': {
    path: '/pro-payment',
    title: 'REPOSITION PRO 30일 | 실전 강의와 템플릿 무제한',
    description:
      '30일 동안 기획자J의 실전 강의와 REAL NEEDS 이력서, 자기설득서, 면접 템플릿을 제한 없이 이용하세요.'
  },
  terms: { path: '/terms', title: 'REPOSITION 이용약관', description: DEFAULT_ROUTE_META.description },
  privacy: { path: '/privacy', title: 'REPOSITION 개인정보처리방침', description: DEFAULT_ROUTE_META.description },
  policy: { path: '/policy', title: 'REPOSITION 서비스 운영방침', description: DEFAULT_ROUTE_META.description }
};

// 검색엔진에 알릴 공개 페이지
export const SITEMAP_TABS = ['home', 'bootcamp', 'consulting', 'repositioning', 'practical', 'pro-payment', 'terms', 'privacy', 'policy'];

export function getRouteMeta(tab: string): RouteMeta {
  return ROUTE_META[tab] ?? DEFAULT_ROUTE_META;
}
