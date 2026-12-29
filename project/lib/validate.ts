export function isLatLng(lat: unknown, lng: unknown): boolean {
  return (
    typeof lat === 'number' && typeof lng === 'number' && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
  )
}

/** 카카오에 올린 사진 주소만 받는다. */
export function isKakaoImageUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !URL.canParse(value)) return false
  const { protocol, hostname } = new URL(value)
  return protocol === 'https:' && /\.(kakaocdn\.net|kakao\.com)$/.test(hostname)
}
