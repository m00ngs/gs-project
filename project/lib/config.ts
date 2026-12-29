/** 검토용 패널은 개발 서버에서만 보이고, 배포용 빌드에서는 숨긴다. */
export const SHOW_REVIEW_PANEL = process.env.NODE_ENV !== 'production'

/** 전달 화면(화면 6)은 두 번째 버전에서 만든다. 그때까지 배포용 빌드에서는 404로 막는다. */
export const SHOW_FORWARD_SCREEN = process.env.NODE_ENV !== 'production'

/** 제보가 실제로 전송되지 않는 동안 화면 맨 위에 "시험 중"을 띄운다. 스프린트 3(3-7)에서 지운다. */
export const SHOW_TESTING_NOTICE = true

export const SEND_DURATION_MS = 2000
