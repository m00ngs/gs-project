// 길막이 대사는 모두 이 파일에서만 관리한다. 빈 문자열로 두면 말풍선이 사라진다.
export const LINES = {
  start: ['나 여기 서 있어도 되지?', '왜', '뭐', '안 비켜'],
  photoEmpty: '어? 나 찍어?',
  photoTaken: '나 잘 나왔어?',
  photoMissing: '사진 없으면 안 믿을걸?',
  locating: '나 어디게?',
  sending: '야 뭐 보내? 야 잠깐만',
  done: '...봤어?',
  fail: '중요한 건 꺾이지 않는 와이파이~',
  duplicate: '나 벌써 소문났어?',
  /** 운영자가 제보 위치를 열었을 때 */
  map: '또 나야',
  forward: '또 나야',
  /** 잘못된 주소로 들어왔을 때 */
  lost: '여긴 어디야?',
  count: {
    one: '나 혼자야',
    few: '친구 불렀어',
    many: '우리 정모 중',
  },
} as const
