import { Coin, Investment, NewsItem } from '@/types/game';

export const INITIAL_COINS: Coin[] = [
    {
        id: '1',
        name: '비트클론',
        symbol: 'BTC',
        price: 50000,
        previousPrice: 50000,
        history: [],
        volatility: 0.02,
        traits: ['대장주', '디지털 금', '안전 자산'],
        description: '가상화폐 시장의 기준이 되는 코인입니다. 변동성이 비교적 낮고 안정적입니다.',
        newsHistory: []
    },
    {
        id: '2',
        name: '이더리움',
        symbol: 'ETH',
        price: 3000,
        previousPrice: 3000,
        history: [],
        volatility: 0.03,
        traits: ['스마트 컨트랙트', '플랫폼', '확장성'],
        description: 'DApp 생태계의 중심입니다. 기술적 호재에 민감하게 반응합니다.',
        newsHistory: []
    },
    {
        id: '3',
        name: '도지밈',
        symbol: 'DOGE',
        price: 0.5,
        previousPrice: 0.5,
        history: [],
        volatility: 0.15,
        traits: ['밈 코인', '커뮤니티', '일론 머스크'],
        description: '귀여운 강아지가 마스코트인 밈 코인입니다. 변동성이 매우 크며 한 방을 노리기 좋습니다.',
        newsHistory: []
    },
    {
        id: '4',
        name: '리플X',
        symbol: 'XRP',
        price: 1.2,
        previousPrice: 1.2,
        history: [],
        volatility: 0.05,
        traits: ['송금', '은행 파트너십', '법적 분쟁'],
        description: '국제 송금을 위해 만들어졌습니다. 늘 법적 이슈와 은행 협약 소식에 따라 움직입니다.',
        newsHistory: []
    },
    {
        id: '5',
        name: '솔라나V',
        symbol: 'SOL',
        price: 100,
        previousPrice: 100,
        history: [],
        volatility: 0.08,
        traits: ['고속 트랜잭션', 'NFT', '차세대'],
        description: '빠른 속도를 자랑하는 차세대 블록체인입니다. 네트워크 중단 이슈가 가끔 있습니다.',
        newsHistory: []
    },
];

export const INITIAL_INVESTMENTS: Investment[] = [
    { id: '1', name: '레모네이드 가판대', type: 'COMPANY', cost: 1000, revenuePerTick: 5, riskFactor: 0.1, description: '동네 아이들에게 인기 만점인 가판대입니다. 소소하지만 확실한 현금 흐름을 만듭니다.' },
    { id: '2', name: '동네 카페', type: 'COMPANY', cost: 50000, revenuePerTick: 50, riskFactor: 0.2, description: '단골 손님이 많은 아늑한 카페입니다. 안정적인 수익을 기대할 수 있습니다.' },
    { id: '3', name: 'IT 스타트업', type: 'COMPANY', cost: 500000, revenuePerTick: 800, riskFactor: 0.6, description: '혁신적인 아이디어로 무장한 스타트업입니다. 대박 아니면 쪽박, 높은 위험이 따릅니다.' },
    { id: '4', name: '소형 아파트', type: 'REAL_ESTATE', cost: 200000, revenuePerTick: 100, riskFactor: 0.05, description: '역세권에 위치한 알짜배기 소형 아파트입니다. 공실 걱정 없는 든든한 자산입니다.' },
    { id: '5', name: '강남 빌딩', type: 'REAL_ESTATE', cost: 10000000, revenuePerTick: 15000, riskFactor: 0.1, description: '대한민국 부의 상징. 안정적인 임대 수익과 시세 차익을 모두 누릴 수 있습니다.' },
    { id: 'apt_complex', name: '럭셔리 펜트하우스', type: 'REAL_ESTATE', cost: 50000000, revenuePerTick: 75000, riskFactor: 0.02, description: '도시 전체가 내려다보이는 최고의 조망권. 선택받은 소수만을 위한 주거 공간입니다.' }
];

export const NEWS_TEMPLATES: string[] = [
    "[COIN] 개발팀, 새로운 로드맵 발표!",
    "[COIN] 네트워크 업그레이드 성공.",
    "유명 인플루언서, '[COIN]은 미래다' 발언.",
    "[COIN] 관련 ETF 승인 루머 확산.",
    "[COIN], 대형 결제 시스템 도입 예정.",
    "해커 그룹, [COIN] 네트워크 공격 시도.",
    "[COIN] 재단, 기부금 모금 완료.",
    "[COIN] 채굴 난이도 대폭 상승.",
    "정부, [COIN]을 결제 수단으로 인정 고려.",
    "[COIN] 커뮤니티, 대규모 마케팅 캠페인 시작.",
    "[COIN] 창시자, 깜짝 AMA 진행.",
    "글로벌 기업, [COIN] 투자 소식 발표.",
    "[COIN] 지갑 수, 역대 최고치 경신.",
    "거래소, [COIN] 상장 폐지 검토 루머.",
    "[COIN] 개발자, 내부 갈등 심화.",
    "경쟁 프로젝트 등장, [COIN] 위협.",
    "[COIN] 하드포크 일정 연기.",
    "규제 당국, [COIN] 조사 착수.",
    "[COIN] 메인넷 런칭 1주년 기념 이벤트.",
    "[COIN] 기반 NFT 프로젝트 대박 조짐.",
    "유명 은행, [COIN] 수탁 서비스 개시.",
    "[COIN] 전송 수수료 급증, 사용자 불만.",
    "[COIN] 스마트 컨트랙트 보안 취약점 발견.",
    "[COIN] 개발팀 잠적설? (가짜 뉴스로 판명)",
    "대형 고래, [COIN] 대량 매집 포착.",
    // ... adding more generically to fill pool logic dynamically or static options
    "[COIN] 가격, 중요 지지선 도달.",
    "[COIN] 가격, 중요 저항선 돌파 시도.",
    "[COIN] 관련 밈(Meme) 인터넷 유행.",
    "[COIN], 친환경 채굴 방식 도입.",
    "대학 연구소, [COIN] 기술 논문 인용.",
    // Repeated patterns with variations
];

// Helper to generate 100+ variations
export const GENERATE_COIN_NEWS = (coin: Coin, date: string): NewsItem => {
    const templates = [
        ...NEWS_TEMPLATES,
        `[COIN]의 거래량이 급증하고 있습니다.`,
        `[COIN]에 대한 관심이 식어가고 있습니다.`,
        `[COIN] 기술적 반등 시도 중.`,
        `[COIN] 과매수 상태 진입 경고.`,
        `[COIN] 과매도 상태, 저가 매수 기회?`,
        `외신, "[COIN]의 잠재력 저평가됐다" 보도.`,
        `[COIN] 기반 신규 게임 출시 열풍.`,
        `[COIN] 스테이킹 보상 이율 조정.`,
        `[COIN] 보유자 에어드랍 예정.`,
        `[COIN] 공식 굿즈 품절 대란.`,
        // .. More generic ones
        `세계 경제 회복세, [COIN]에 긍정적.`,
        `금리 인상 공포, [COIN] 하락 압력.`,
        `[COIN] 고래 지갑 이동 포착.`,
        `[COIN] 숏 스퀴즈 발생 가능성.`,
        `[COIN] 롱 포지션 청산 주의보.`
    ];

    const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
    const headline = randomTemplate.replace('[COIN]', coin.name);

    // Determine risk/effect based on headline keywords or just random for variety
    const isGood = Math.random() > 0.4; // Slightly more positive news?
    // Or rudimentary sentiment analysis logic
    let risk: 'LOW' | 'MEDIUM' | 'HIGH' | 'MOON' | 'CRASH' = 'MEDIUM';

    // Keyword based simple sentiment
    if (headline.includes('해킹') || headline.includes('공격') || headline.includes('폐지') || headline.includes('갈등') || headline.includes('취약점') || headline.includes('식어가고') || headline.includes('하락')) {
        risk = Math.random() > 0.8 ? 'CRASH' : 'HIGH';
    } else if (headline.includes('성공') || headline.includes('승인') || headline.includes('혁명') || headline.includes('대박') || headline.includes('최고치') || headline.includes('급증') || headline.includes('돌파')) {
        risk = Math.random() > 0.8 ? 'MOON' : 'LOW'; // Low risk means stable up
    }

    return {
        id: Date.now().toString() + Math.random().toString(),
        headline,
        risk: risk as any,
        effectDescription: risk === 'MOON' ? '가격 급등' : risk === 'CRASH' ? '가격 급락' : '시장 반응 확인 필요',
        targetCoinId: coin.id,
        date: date
    };
};

export const NEWS_EVENTS: NewsItem[] = [
    { id: '1', headline: "날씨가 좋습니다. 시장이 평온합니다.", risk: "LOW", effectDescription: "변동성 낮음, 안정적 성장 예상.", date: "2025-01-01" },
    { id: '2', headline: "국제 정세가 불안정합니다.", risk: "MEDIUM", effectDescription: "변동성 보통.", date: "2025-01-01" },
    { id: '3', headline: "대형 거래소 해킹 의혹!", risk: "HIGH", effectDescription: "높은 변동성, 가격 급등락 주의.", date: "2025-01-01" },
    { id: '4', headline: "가상화폐 규제 법안 발표 임박.", risk: "CRASH", effectDescription: "가격 폭락 가능성 매우 높음.", date: "2025-01-01" },
    { id: '5', headline: "블록체인 기술의 혁명적 발전!", risk: "MOON", effectDescription: "가격 폭등 가능성 매우 높음.", date: "2025-01-01" },
];
