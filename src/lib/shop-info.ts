/** 가게 이름과 정보. 화면 제목, 앱 이름, 공유 문구, 하단 정보가 모두 여기서 나온다. 판매를 시작하기 전에 실제 정보로 바꾼다. */
export const shopInfo = {
  name: "콰이어트케틀",
  /** 머리글, 첫 화면, 하단에 글자 그대로 나오는 이름. */
  wordmark: "Quiet Kettle",
  /** 검색 결과와 공유 미리보기에 나오는 한 문장. */
  description:
    "열두 가지 차의 맛과 향, 티백과 잎차의 가격을 비교하고 원하는 진하기에 맞춰 우려 보세요.",
  company: "콰이어트케틀",
  owner: "",
  businessNumber: "",
  mailOrderNumber: "",
  address: "",
  /** 하단에 나온다. 비우면 나오지 않는다. */
  hours: "",
  /** 배송 안내. 상품 상세의 구매 버튼 아래에 나온다. 비우면 나오지 않는다. */
  delivery: "",
  phone: "",
  email: "",
} as const;
