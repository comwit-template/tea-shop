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
const CUP = { water: "물 200ml", amount: "티백 1개 또는 잎 2g" };

/** 판매자만 아는 정보. 견본에는 지어 적지 않는다. */
const TO_FILL = "포장에 적힌 그대로 채울 자리예요";
export const foodFacts: [name: string, value: string][] = [
  ["식품 유형", TO_FILL],
  ["원재료와 원산지", TO_FILL],
  ["소비기한", TO_FILL],
  ["제조원", TO_FILL],
  ["보관", "햇빛과 습기를 피해 밀봉해 두세요"],
  ["주의", "뜨거운 물에 데지 않게 조심하세요"],
];
const CAFFEINE = "한 잔에 든 양을 확인해 적을 자리예요";

export const detailNotice =
  "사진은 AI로 만들었고 가격, 용량, 재고, 우리는 시간은 예시예요.";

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
    text: "빵을 굽는 동안 우러나요.",
  },
  afternoon: {
    image: "table-afternoon.webp",
    title: "오후 세 시",
    text: "일을 잠깐 덮어 두고 한 잔.",
  },
  evening: {
    image: "table-evening.webp",
    title: "저녁을 먹고",
    text: "설거지를 미뤄도 되는 시간이에요.",
  },
  guest: {
    image: "table-guest.webp",
    title: "손님이 온 날",
    text: "이름표를 보고 각자 골라요.",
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
      "봄에 가장 먼저 딴 어린 잎을 덖은 녹차예요. 물을 한 김 식혀 부으면 연한 풋내와 단맛이 먼저 나와요.",
    images: ["leaf-ujeon.webp"],
    steep: { temperature: 70, seconds: [60, 90, 150], color: "#dfe3a0" },
    leaf: "손톱보다 작은 잎이 바늘처럼 가늘게 말려 있어요. 군데군데 흰 솜털이 보여요.",
    tastes: [
      ["향", "갓 찐 완두와 어린 풀"],
      ["맛", "가볍고 달아요. 떫은맛이 거의 없어요."],
      ["식은 뒤", "단맛이 더 또렷해져요."],
    ],
    caffeine: CAFFEINE,
    scenes: [scene.guest],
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
      "우전 다음에 딴 잎으로 만든 녹차예요. 매일 마시기 좋게 고소하고 끝이 깔끔해요.",
    images: ["leaf-sejak.webp"],
    steep: { temperature: 75, seconds: [60, 120, 180], color: "#d5d880" },
    leaf: "짙은 초록 잎이 짧게 꼬부라져 있어요. 손에 쥐면 바스락 소리가 나요.",
    tastes: [
      ["향", "볶은 콩과 마른 풀"],
      ["맛", "고소하고 살짝 떫어요."],
      ["식은 뒤", "얼음을 넣어도 싱겁지 않아요."],
    ],
    caffeine: CAFFEINE,
    scenes: [scene.guest],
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
      "볶은 현미와 녹차를 반씩 섞었어요. 누룽지 같은 냄새가 먼저 올라오고 뜨거운 물에도 쓰지 않아요.",
    images: ["leaf-genmai.webp"],
    steep: { temperature: 85, seconds: [60, 120, 180], color: "#dccd76" },
    leaf: "납작한 녹찻잎 사이에 갈색 현미와 하얗게 튀겨진 쌀알이 섞여 있어요.",
    tastes: [
      ["향", "갓 긁은 누룽지"],
      ["맛", "구수하고 둥글어요."],
      ["식은 뒤", "물처럼 편하게 마셔요."],
    ],
    caffeine: CAFFEINE,
    scenes: [scene.evening],
    facts: foodFacts,
  },
  {
    id: "hojicha",
    label: "roasted green",
    name: "호지차",
    category: "green",
    ...pack(12000, "잎차 60g", 26000),
    description:
      "녹찻잎을 센 불에 볶아 갈색이 된 차예요. 금방 우러나니 짧게 담갔다 건지세요.",
    images: ["leaf-hojicha.webp"],
    steep: { temperature: 95, seconds: [30, 60, 90], color: "#c1793a" },
    leaf: "넓은 잎과 가는 줄기가 섞여 있고 모두 밤껍질 같은 갈색이에요.",
    tastes: [
      ["향", "볶은 견과와 구운 나무"],
      ["맛", "쓴맛이 적고 구수해요."],
      ["식은 뒤", "우유를 부어도 향이 남아요."],
    ],
    caffeine: CAFFEINE,
    scenes: [scene.evening],
    facts: foodFacts,
  },
  {
    id: "light-oolong",
    label: "light oolong",
    name: "맑은 우롱",
    category: "oolong-black",
    ...pack(16000, "잎차 50g", 42000),
    description:
      "살짝만 산화시킨 우롱차예요. 꽃 냄새가 나고 잎을 여러 번 우려도 향이 오래 가요.",
    images: ["leaf-light-oolong.webp"],
    steep: { temperature: 90, seconds: [60, 120, 180], color: "#e3cf6e" },
    leaf: "동글동글 말린 초록 알갱이예요. 물에 담그면 커다란 잎으로 펴져요.",
    tastes: [
      ["향", "흰 꽃과 막 자른 배"],
      ["맛", "매끄럽고 달아요."],
      ["식은 뒤", "꽃향이 잔에 남아요."],
    ],
    caffeine: CAFFEINE,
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
      "숯불에 천천히 구운 우롱차예요. 군고구마처럼 달고 묵직해서 식사 뒤에 어울려요.",
    images: ["leaf-roasted-oolong.webp"],
    steep: { temperature: 95, seconds: [90, 180, 240], color: "#c8782c" },
    leaf: "길게 꼬인 검붉은 잎이에요. 끝이 숯처럼 그을려 있어요.",
    tastes: [
      ["향", "군고구마와 마른 나무"],
      ["맛", "달고 묵직해요."],
      ["식은 뒤", "캐러멜 같은 단내가 나요."],
    ],
    caffeine: CAFFEINE,
    scenes: [scene.evening],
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
      "진하게 우려 우유를 부어도 힘이 남는 홍차예요. 우유 없이 마실 때는 옅게 우려 보세요.",
    images: ["leaf-black.webp"],
    steep: { temperature: 95, seconds: [120, 180, 270], color: "#b8481a" },
    leaf: "잘게 끊은 검은 잎 사이에 금빛 새순이 섞여 있어요.",
    tastes: [
      ["향", "구운 빵 껍질과 말린 과일"],
      ["맛", "떫은맛이 또렷하고 진해요."],
      ["식은 뒤", "레몬 한 조각이 잘 맞아요."],
    ],
    caffeine: CAFFEINE,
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
      "쌓아 두고 익힌 잎으로 만든 차예요. 색은 가장 짙은데 맛은 순해요. 뜨거운 물로 한 번 헹군 다음 우려요.",
    images: ["leaf-puer.webp"],
    steep: { temperature: 100, seconds: [60, 120, 240], color: "#8a3714" },
    leaf: "흑갈색 잎이 뭉쳐 있어요. 결을 따라 손으로 떼어 내요.",
    tastes: [
      ["향", "비 온 뒤의 흙과 오래된 나무"],
      ["맛", "진하지만 떫지 않아요."],
      ["식은 뒤", "대추 같은 단맛이 나요."],
    ],
    caffeine: CAFFEINE,
    scenes: [scene.guest],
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
      "작은 꽃송이를 통째로 말렸어요. 사과 껍질 같은 냄새가 나고 꿀을 조금 타도 좋아요.",
    images: ["leaf-chamomile.webp"],
    steep: { temperature: 95, seconds: [180, 240, 330], color: "#e9cc55" },
    leaf: "단추만 한 노란 꽃술에 마른 흰 꽃잎이 붙어 있어요.",
    tastes: [
      ["향", "사과 껍질과 마른 꽃"],
      ["맛", "부드럽고 살짝 달아요."],
      ["식은 뒤", "꽃향이 옅어지고 풀 맛이 나요."],
    ],
    caffeine: CAFFEINE,
    scenes: [scene.evening],
    facts: foodFacts,
  },
  {
    id: "hibiscus",
    label: "hibiscus",
    name: "히비스커스",
    category: "herbal",
    ...pack(11000, "잎차 50g", 21000),
    description:
      "새콤한 붉은 꽃받침이에요. 담그자마자 색이 번지니 유리잔에 우려 보세요.",
    images: ["leaf-hibiscus.webp"],
    steep: { temperature: 100, seconds: [120, 240, 360], color: "#c8284f" },
    leaf: "검붉은 꽃받침이 구겨진 종이처럼 바삭하게 말라 있어요.",
    tastes: [
      ["향", "크랜베리와 자두"],
      ["맛", "새콤하고 산뜻해요."],
      ["식은 뒤", "탄산수에 섞으면 여름 음료가 돼요."],
    ],
    caffeine: CAFFEINE,
    scenes: [scene.afternoon],
    facts: foodFacts,
  },
  {
    id: "rooibos",
    label: "rooibos",
    name: "루이보스",
    category: "herbal",
    ...pack(10000, "잎차 80g", 20000),
    description:
      "가는 줄기처럼 생긴 붉은 잎이에요. 오래 담가 두어도 떫어지지 않아 시간을 놓쳐도 괜찮아요.",
    images: ["leaf-rooibos.webp"],
    steep: { temperature: 100, seconds: [180, 300, 420], color: "#c9551f" },
    leaf: "바늘처럼 가는 주황빛 조각이에요. 잎이라기보다 마른 솔잎 같아요.",
    tastes: [
      ["향", "바닐라와 마른 나무"],
      ["맛", "둥글고 달아요."],
      ["식은 뒤", "차게 마셔도 맛이 그대로예요."],
    ],
    caffeine: CAFFEINE,
    scenes: [scene.evening],
    facts: foodFacts,
  },
  {
    id: "buckwheat",
    label: "roasted buckwheat",
    name: "메밀차",
    category: "herbal",
    ...pack(9000, "잎차 100g", 18000),
    description:
      "껍질을 벗긴 메밀을 볶았어요. 다 우린 알갱이는 건져서 밥에 섞어 먹어도 돼요.",
    images: ["leaf-buckwheat.webp"],
    steep: { temperature: 100, seconds: [120, 240, 360], color: "#dfb457" },
    leaf: "모난 황갈색 알갱이예요. 씹으면 과자처럼 바삭해요.",
    tastes: [
      ["향", "볶은 보리와 땅콩"],
      ["맛", "고소하고 깔끔해요."],
      ["식은 뒤", "물 대신 마시기 좋아요."],
    ],
    caffeine: CAFFEINE,
    scenes: [scene.morning],
    facts: [
      ...foodFacts.slice(0, 2),
      ["알레르기", "메밀이 들어 있어요"],
      ...foodFacts.slice(2),
    ],
  },
  {
    id: "gift-three",
    label: "three threads",
    name: "세 가닥",
    category: "gift",
    ...wrap(33000, 41000),
    description:
      "처음 마시는 분께 드리기 좋은 세 가지예요. 티백을 다섯 개씩 담아요.",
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
      "옅은 차부터 짙은 차까지 색이 차례로 진해져요. 티백을 다섯 개씩 담아요.",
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
      "열두 가지를 모두 담았어요. 이름표가 달려 있어 무엇부터 마실지 골라 보는 재미가 있어요.",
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
  { title: "열두 가지 잎", items: teas },
  { title: "선물", items: ["gift-three", "gift-six", "gift-twelve"] },
];
