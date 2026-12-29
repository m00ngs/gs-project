/** 검토용 패널은 개발 서버에서만 보이고, 배포용 빌드에서는 숨긴다. */
export const SHOW_REVIEW_PANEL = process.env.NODE_ENV !== 'production'

export const SEND_DURATION_MS = 2000
