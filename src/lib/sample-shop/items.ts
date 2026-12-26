/**
 * 견본 상점의 내용. 연결하기 전에는 이 파일을 고치면 화면이 바뀌고, `pnpm seed:catalog` 가 그대로 DB 로 옮긴다.
 * 사진은 `public/sample/` 에 두고 확장자까지 적는다. 카테고리와 상품의 `id` 는 주소로도 쓰므로 영문 소문자, 숫자, 하이픈만 쓴다.
 * 차의 첫 사진은 흰 바탕에 놓은 마른 잎(1:1), 선물의 첫 사진은 포장(4:5)이다.
 */
type Option = { name: string; values: string[] };
export type SampleItem = {
  id: string;
  name: string;
  /** 상품명 곁에 작게 나오는 영어 이름. */
  label?: string;
  category: string;
  price: number;
  description: string;
  images: string[];
  /** 옵션마다 값을 모두 곱해 SKU 를 만든다. 비우면 옵션 없는 상품 하나다. */
  options?: Option[];
  /** 옵션 조합마다 값이 다를 때. 값을 `/` 로 잇고, 싼 것부터 적는다. */
  prices?: Record<string, number>;
  /** 품절로 보일 옵션 조합. 값을 `/` 로 잇는다. */
  soldOut?: string[];
  /** 옵션 값에 붙이는 색과 사진. */
  swatches?: { value: string; color?: string; image?: string }[];
  /** 우리는 방법. 물 온도(도), 옅게·보통·진하게 우리는 초, 보통으로 다 우린 물색. */
  steep?: {
    temperature: number;
    seconds: [light: number, normal: number, strong: number];
    color: string;
  };
  leaf?: string;
  tastes?: [name: string, text: string][];
  caffeine?: string;
  /** 선물 묶음에 든 차의 이름. */
  teas?: string[];
  scenes?: { image: string; title: string; text: string }[];
  facts?: [name: string, value: string][];
  table?: { title: string; columns: string[]; rows: string[][] };
};

/** 견본 사진의 크기. 종류는 파일 이름의 앞부분으로 안다. */
export function pictureSize(file: string): [width: number, height: number] {
  if (file === "tank.webp") return [2400, 480];
  if (file === "tank-m.webp") return [1200, 800];
  if (file === "bag.webp") return [600, 800];
  if (file.startsWith("leaf")) return [1000, 1000];
  return [1000, 1250];
}

export const categories: { id: string; name: string; image?: string }[] = [
  { id: "green", name: "녹차" },
  { id: "oolong-black", name: "우롱과 홍차" },
  { id: "herbal", name: "꽃과 곡물" },
  { id: "gift", name: "선물" },
];

/** 한 잔의 물과 차. 모든 견본 차가 같은 티백을 쓴다. */
const CUP = { water: "물 200ml", amount: "티백 1개 또는 잎차 2g" };

/** 판매자만 아는 정보. 견본에는 지어 적지 않는다. */
export const foodFacts: [name: string, value: string][] = [
  ["보관", "햇빛과 습기를 피해 밀봉해 두세요."],
  ["주의", "뜨거운 물에 데지 않게 조심하세요."],
];

const pack = (bags: number, leaf: string, leafPrice: number) => ({
  price: bags,
  options: [{ name: "포장", values: ["티백 10개", leaf] }],
  prices: { "티백 10개": bags, [leaf]: leafPrice },
});
const wrap = (paper: number, cloth: number) => ({
  price: paper,
  options: [{ name: "포장", values: ["종이", "무명 보자기"] }],
  prices: { 종이: paper, "무명 보자기": cloth },
});
const again = (...seconds: string[]) => ({
  title: "다시 우릴 때",
  columns: ["우리는 차례", "시간"],
  rows: seconds.map((time, index) => [
    ["첫 번째", "두 번째", "세 번째", "네 번째"][index],
    time,
  ]),
});
const scene = {
  morning: {
    image: "table-morning.webp",
    title: "아침 여덟 시",
    text: "홍차에 우유를 넣을 때는 4분 30초 동안 진하게 우려 보세요.",
  },
  afternoon: {
    image: "table-afternoon.webp",
    title: "오후 세 시",
    text: "맑은 우롱은 첫 잔에 2분, 두 번째 잔에 1분을 권합니다.",
  },
  evening: {
    image: "table-evening.webp",
    title: "저녁을 먹고",
    text: "볶은 메밀의 구수한 향을 즐기려면 100도 물에 4분간 우립니다.",
  },
  guest: {
    image: "table-guest.webp",
    title: "손님이 온 날",
    text: "여섯 가지 차를 한 상자에 담은 ‘여섯 가닥’입니다.",
  },
};

export const items: SampleItem[] = [
  {
    id: "ujeon",
    label: "first pick green",
    name: "우전",
    category: "green",
    ...pack(19000, "잎차 30g", 52000),
    description:
      "봄에 가장 먼저 딴 어린잎을 덖은 녹차입니다. 70도로 식힌 물에 우리면 풋풋한 향과 단맛이 납니다.",
    images: ["leaf-ujeon.webp"],
    steep: { temperature: 70, seconds: [60, 90, 150], color: "#dfe3a0" },
    leaf: "바늘처럼 가늘게 말린 작은 찻잎에 흰 솜털이 드문드문 보입니다.",
    tastes: [
      ["향", "갓 찐 완두와 어린 풀"],
      ["맛", "떫은맛이 적고 은은한 단맛"],
      ["식은 뒤", "단맛이 더 또렷합니다."],
    ],
    scenes: [
      {
        ...scene.guest,
        text: "한 잔에 물 200ml와 티백 1개 또는 잎차 2g을 씁니다.",
      },
    ],
    table: again("1분 30초", "30초", "1분"),
    facts: foodFacts,
  },
  {
    id: "sejak",
    label: "spring green",
    name: "세작",
    category: "green",
    ...pack(14000, "잎차 50g", 38000),
    description:
      "우전 다음에 딴 잎으로 만든 녹차입니다. 볶은 콩처럼 고소하고 뒷맛이 깔끔합니다.",
    images: ["leaf-sejak.webp"],
    steep: { temperature: 75, seconds: [60, 120, 180], color: "#d5d880" },
    leaf: "짙은 초록색 잎이 짧게 말려 있습니다.",
    tastes: [
      ["향", "볶은 콩과 마른 풀"],
      ["맛", "고소함과 옅은 떫은맛"],
      ["식은 뒤", "얼음을 넣어도 고소한 맛이 남습니다."],
    ],
    scenes: [
      {
        ...scene.guest,
        text: "한 잔에 물 200ml와 티백 1개 또는 잎차 2g을 씁니다.",
      },
    ],
    table: again("2분", "40초", "1분 20초"),
    facts: foodFacts,
  },
  {
    id: "genmai",
    label: "brown rice green",
    name: "현미녹차",
    category: "green",
    ...pack(9000, "잎차 80g", 19000),
    description:
      "볶은 현미와 녹차를 반씩 섞었습니다. 누룽지 향이 진하고 뜨거운 물에 우려도 쓴맛이 적습니다.",
    images: ["leaf-genmai.webp"],
    steep: { temperature: 85, seconds: [60, 120, 180], color: "#dccd76" },
    leaf: "납작한 녹찻잎 사이에 볶은 현미와 하얗게 튀긴 쌀알이 보입니다.",
    tastes: [
      ["향", "갓 긁은 누룽지"],
      ["맛", "구수하고 부드러운 맛"],
      ["식은 뒤", "차게 마시면 한결 가볍습니다."],
    ],
    scenes: [
      {
        ...scene.evening,
        text: "볶은 현미의 구수한 맛은 85도 물에 2분간 우릴 때 잘 납니다.",
      },
    ],
    facts: foodFacts,
  },
  {
    id: "hojicha",
    label: "roasted green",
    name: "호지차",
    category: "green",
    ...pack(12000, "잎차 60g", 26000),
    description:
      "녹찻잎을 센 불에 볶아 구수한 향을 냈습니다. 95도 물에 1분이면 충분합니다.",
    images: ["leaf-hojicha.webp"],
    steep: { temperature: 95, seconds: [30, 60, 90], color: "#c1793a" },
    leaf: "넓은 잎과 가는 줄기 모두 밤껍질 같은 갈색입니다.",
    tastes: [
      ["향", "볶은 견과와 구운 나무"],
      ["맛", "쓴맛이 적고 구수한 맛"],
      ["식은 뒤", "우유를 넣어도 볶은 향이 남습니다."],
    ],
    scenes: [
      {
        ...scene.evening,
        text: "호지차에 우유를 넣을 때는 1분 30초 동안 진하게 우려 보세요.",
      },
    ],
    facts: foodFacts,
  },
  {
    id: "light-oolong",
    label: "light oolong",
    name: "맑은 우롱",
    category: "oolong-black",
    ...pack(16000, "잎차 50g", 42000),
    description:
      "가볍게 산화한 우롱차입니다. 여러 번 우려도 은은한 꽃향이 남습니다.",
    images: ["leaf-light-oolong.webp"],
    steep: { temperature: 90, seconds: [60, 120, 180], color: "#e3cf6e" },
    leaf: "둥글게 말린 초록색 찻잎이 물을 머금으면 넓게 펴집니다.",
    tastes: [
      ["향", "흰 꽃과 갓 자른 배"],
      ["맛", "부드러운 단맛"],
      ["식은 뒤", "잔에 은은한 꽃향이 남습니다."],
    ],
    scenes: [scene.afternoon],
    table: again("2분", "1분", "1분 30초", "2분 30초"),
    facts: foodFacts,
  },
  {
    id: "roasted-oolong",
    label: "roasted oolong",
    name: "구운 우롱",
    category: "oolong-black",
    ...pack(17000, "잎차 50g", 45000),
    description:
      "숯불에 천천히 구운 우롱차입니다. 군고구마처럼 달고 묵직해 식사 뒤에 잘 어울립니다.",
    images: ["leaf-roasted-oolong.webp"],
    steep: { temperature: 95, seconds: [90, 180, 240], color: "#c8782c" },
    leaf: "검붉은 잎이 길게 꼬여 있고 끝은 숯처럼 검습니다.",
    tastes: [
      ["향", "군고구마와 마른 나무"],
      ["맛", "묵직한 단맛"],
      ["식은 뒤", "캐러멜 같은 단 향이 납니다."],
    ],
    scenes: [
      {
        ...scene.evening,
        text: "두 번째 잔은 첫 잔보다 짧게, 1분만 우립니다.",
      },
    ],
    table: again("3분", "1분", "2분", "3분"),
    facts: foodFacts,
  },
  {
    id: "black",
    label: "breakfast black",
    name: "홍차",
    category: "oolong-black",
    ...pack(12000, "잎차 60g", 28000),
    description:
      "밀크티로 마실 때는 4분 30초, 홍차만 가볍게 마실 때는 2분을 권합니다.",
    images: ["leaf-black.webp"],
    steep: { temperature: 95, seconds: [120, 180, 270], color: "#b8481a" },
    leaf: "잘게 자른 검은 잎 사이에 금빛 새순이 보입니다.",
    tastes: [
      ["향", "구운 빵 껍질과 말린 과일"],
      ["맛", "또렷한 떫은맛"],
      ["식은 뒤", "레몬 한 조각이 잘 어울립니다."],
    ],
    scenes: [scene.morning],
    facts: foodFacts,
  },
  {
    id: "puer",
    label: "aged pu-erh",
    name: "보이차",
    category: "oolong-black",
    ...pack(18000, "잎차 50g", 47000),
    soldOut: ["잎차 50g"],
    description:
      "찻잎을 쌓아 숙성한 보이차입니다. 물빛은 짙고 맛은 순합니다. 뜨거운 물로 한 번 헹군 뒤 우립니다.",
    images: ["leaf-puer.webp"],
    steep: { temperature: 100, seconds: [60, 120, 240], color: "#8a3714" },
    leaf: "흑갈색 잎이 뭉쳐 있어 결을 따라 조금씩 떼어 씁니다.",
    tastes: [
      ["향", "젖은 흙과 오래된 나무"],
      ["맛", "진하고 떫지 않은 맛"],
      ["식은 뒤", "대추 같은 단맛이 납니다."],
    ],
    scenes: [
      {
        ...scene.guest,
        text: "한 잔에 물 200ml와 티백 1개 또는 잎차 2g을 씁니다.",
      },
    ],
    table: again("2분", "1분", "2분", "4분"),
    facts: foodFacts,
  },
  {
    id: "chamomile",
    label: "chamomile",
    name: "캐모마일",
    category: "herbal",
    ...pack(11000, "잎차 30g", 22000),
    description:
      "꽃송이를 통째로 말려 사과 껍질 같은 향이 납니다. 꿀을 조금 넣어도 잘 어울립니다.",
    images: ["leaf-chamomile.webp"],
    steep: { temperature: 95, seconds: [180, 240, 330], color: "#e9cc55" },
    leaf: "노란 꽃술 둘레에 흰 꽃잎이 붙어 있습니다.",
    tastes: [
      ["향", "사과 껍질과 마른 꽃"],
      ["맛", "부드럽고 은은한 단맛"],
      ["식은 뒤", "꽃향이 옅어지고 풀맛이 납니다."],
    ],
    scenes: [
      {
        ...scene.evening,
        text: "사과 향이 은은한 캐모마일에 꿀을 조금 곁들여 보세요.",
      },
    ],
    facts: foodFacts,
  },
  {
    id: "hibiscus",
    label: "hibiscus",
    name: "히비스커스",
    category: "herbal",
    ...pack(11000, "잎차 50g", 21000),
    description:
      "붉은 꽃받침을 우린 차입니다. 크랜베리처럼 새콤해 차갑게 마시기 좋습니다.",
    images: ["leaf-hibiscus.webp"],
    steep: { temperature: 100, seconds: [120, 240, 360], color: "#c8284f" },
    leaf: "바삭하게 말린 검붉은 꽃받침으로, 물에 닿자마자 붉은빛을 냅니다.",
    tastes: [
      ["향", "크랜베리와 자두"],
      ["맛", "산뜻한 신맛"],
      ["식은 뒤", "탄산수와 잘 어울립니다."],
    ],
    scenes: [
      { ...scene.afternoon, text: "차게 식힌 뒤 탄산수와 섞어 보세요." },
    ],
    facts: foodFacts,
  },
  {
    id: "rooibos",
    label: "rooibos",
    name: "루이보스",
    category: "herbal",
    ...pack(10000, "잎차 80g", 20000),
    description: "오래 우려도 떫지 않고 바닐라처럼 달콤한 향이 납니다.",
    images: ["leaf-rooibos.webp"],
    steep: { temperature: 100, seconds: [180, 300, 420], color: "#c9551f" },
    leaf: "주황빛 잎이 마른 솔잎처럼 가늘고 짧습니다.",
    tastes: [
      ["향", "바닐라와 마른 나무"],
      ["맛", "부드러운 단맛"],
      ["식은 뒤", "차게 마셔도 단맛이 남습니다."],
    ],
    scenes: [
      {
        ...scene.evening,
        text: "루이보스를 진하게 마시려면 7분 동안 우립니다.",
      },
    ],
    facts: foodFacts,
  },
  {
    id: "buckwheat",
    label: "roasted buckwheat",
    name: "메밀차",
    category: "herbal",
    ...pack(9000, "잎차 100g", 18000),
    description:
      "껍질을 벗기고 볶은 메밀로 구수한 맛을 냈습니다. 메밀 알레르기가 있는 분은 주의해 주세요.",
    images: ["leaf-buckwheat.webp"],
    steep: { temperature: 100, seconds: [120, 240, 360], color: "#dfb457" },
    leaf: "황갈색 메밀 알갱이로 모서리가 뚜렷하고 바삭합니다.",
    tastes: [
      ["향", "볶은 보리와 땅콩"],
      ["맛", "고소하고 깔끔한 맛"],
      ["식은 뒤", "차갑게도 가볍게 마실 수 있습니다."],
    ],
    scenes: [
      { ...scene.morning, text: "구수한 메밀차는 100도 물에 4분간 우립니다." },
    ],
    facts: [["알레르기", "메밀이 들어 있어요"], ...foodFacts],
  },
  {
    id: "gift-three",
    label: "three threads",
    name: "세 가닥",
    category: "gift",
    ...wrap(33000, 41000),
    description:
      "세작, 맑은 우롱, 홍차를 5개씩 담았습니다. 티백 총 15개입니다.",
    images: ["gift-three.webp"],
    teas: ["세작", "맑은 우롱", "홍차"],
    facts: foodFacts,
  },
  {
    id: "gift-six",
    label: "six threads",
    name: "여섯 가닥",
    category: "gift",
    ...wrap(58000, 66000),
    description:
      "우전부터 히비스커스까지 여섯 가지 차를 5개씩 담았습니다. 티백 총 30개입니다.",
    images: ["gift-six.webp"],
    teas: ["우전", "맑은 우롱", "메밀차", "호지차", "홍차", "히비스커스"],
    facts: foodFacts,
  },
  {
    id: "gift-twelve",
    label: "twelve threads",
    name: "열두 가닥",
    category: "gift",
    ...wrap(98000, 106000),
    description:
      "녹차와 우롱차, 홍차, 보이차부터 꽃차와 곡물차까지 열두 가지를 모두 담았습니다.",
    images: ["gift-twelve.webp"],
    teas: [
      "우전",
      "세작",
      "현미녹차",
      "호지차",
      "맑은 우롱",
      "구운 우롱",
      "홍차",
      "보이차",
      "캐모마일",
      "히비스커스",
      "루이보스",
      "메밀차",
    ],
    facts: foodFacts,
  },
];
export const cup = CUP;

const teas = items.filter((item) => item.steep).map((item) => item.id);

/** 첫 화면의 실과 수조. 옅은 차와 짙은 차가 섞이게 건다. */
export const stage = {
  items: [
    "ujeon",
    "black",
    "light-oolong",
    "hibiscus",
    "genmai",
    "puer",
    "chamomile",
    "hojicha",
    "sejak",
    "rooibos",
    "buckwheat",
    "roasted-oolong",
  ],
  image: "tank.webp",
  mobileImage: "tank-m.webp",
  bag: "bag.webp",
};

/** 찻자리 사진 네 장. 실에 걸린 액자처럼 나란히 놓인다. */
export const banners: {
  image: string;
  alt: string;
  title?: string;
  text?: string;
  href?: string;
}[] = [
  {
    ...scene.morning,
    alt: "아침 햇빛이 드는 식탁에 놓인 홍차 한 잔과 빵",
    href: "/products/black",
  },
  {
    ...scene.afternoon,
    alt: "책을 엎어 둔 책상 위의 맑은 우롱차",
    href: "/products/light-oolong",
  },
  {
    ...scene.evening,
    alt: "저녁 식탁에 놓인 메밀차 주전자와 잔 두 개",
    href: "/products/buckwheat",
  },
  {
    ...scene.guest,
    alt: "여러 찻잔에 이름표가 걸려 있는 손님상",
    href: "/products/gift-six",
  },
];

export const sections: { title: string; image?: string; items: string[] }[] = [
  { title: "열두 가지 차", items: teas },
  { title: "선물", items: ["gift-three", "gift-six", "gift-twelve"] },
];
