/** 가게 이름과 정보. 화면 제목, 앱 이름, 공유 문구, 하단 정보가 모두 여기서 나온다. 판매를 시작하기 전에 실제 정보로 바꾼다. */
export const shopInfo = {
  name: "콰이어트케틀",
  /** 머리글, 첫 화면, 하단에 글자 그대로 나오는 이름. */
  wordmark: "Quiet Kettle",
  /** 검색 결과와 공유 미리보기에 나오는 한 문장. */
  description:
    "이름표를 당기면 차가 우러나요. 물 온도와 시간이 적힌 열두 가지 잎차와 티백.",
  company: "콰이어트케틀",
  owner: "홍길동",
  businessNumber: "000-00-00000",
  mailOrderNumber: "0000-지역-0000",
  address: "가게 주소",
  /** 하단에 나온다. 비우면 나오지 않는다. */
  hours: "평일 10:00–17:00",
  /** 배송 안내. 상품 상세의 구매 버튼 아래에 나온다. 비우면 나오지 않는다. */
  delivery: "출고일과 배송비를 적어 주세요",
  phone: "010-0000-0000",
  email: "hello@example.com",
} as const;
