// 카카오맵 SDK를 필요할 때 한 번만 불러온다. 우리가 쓰는 부분만 타입으로 적는다.
// 문서: https://apis.map.kakao.com/web/documentation/

export type KakaoLatLng = { getLat: () => number; getLng: () => number }

export type KakaoMap = {
  setCenter: (latlng: KakaoLatLng) => void
  panTo: (latlng: KakaoLatLng) => void
  getCenter: () => KakaoLatLng
  getLevel: () => number
  setLevel: (level: number) => void
  getBounds: () => { contain: (latlng: KakaoLatLng) => boolean }
}

export type KakaoMarker = {
  setMap: (map: KakaoMap | null) => void
  setPosition: (latlng: KakaoLatLng) => void
  getPosition: () => KakaoLatLng
}

export type KakaoMaps = {
  load: (callback: () => void) => void
  LatLng: new (lat: number, lng: number) => KakaoLatLng
  Size: new (width: number, height: number) => object
  Point: new (x: number, y: number) => object
  Map: new (container: HTMLElement, options: { center: KakaoLatLng; level: number }) => KakaoMap
  Marker: new (options: { position: KakaoLatLng; image: object; draggable: boolean }) => KakaoMarker
  MarkerImage: new (src: string, size: object, options: { offset: object; alt: string }) => object
  event: {
    addListener: (target: KakaoMap | KakaoMarker, type: string, handler: (e: { latLng: KakaoLatLng }) => void) => void
  }
}

declare global {
  interface Window {
    kakao?: { maps: KakaoMaps }
  }
}

const LOAD_TIMEOUT_MS = 10_000

let loading: Promise<KakaoMaps> | null = null

/** 실패하면 흔적을 지우므로 다시 부르면 처음부터 새로 시도한다. */
export function loadKakaoMaps(): Promise<KakaoMaps> {
  loading ??= new Promise<KakaoMaps>((resolve, reject) => {
    // 브라우저에 드러나는 JavaScript 키다. 카카오 설정에서 쓸 수 있는 주소를 제한한다.
    const key = process.env.NEXT_PUBLIC_KAKAO_JS_KEY
    if (!key) {
      reject(new Error('NEXT_PUBLIC_KAKAO_JS_KEY is not set'))
      return
    }

    const script = document.createElement('script')
    const fail = (message: string) => {
      clearTimeout(timer)
      script.remove()
      delete window.kakao
      reject(new Error(message))
    }
    const timer = setTimeout(() => fail('Kakao Maps timed out'), LOAD_TIMEOUT_MS)

    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(key)}&autoload=false`
    script.async = true
    script.onerror = () => fail('Kakao Maps failed to load')
    script.onload = () => {
      const maps = window.kakao?.maps
      if (!maps) {
        fail('Kakao Maps is unavailable')
        return
      }
      maps.load(() => {
        clearTimeout(timer)
        resolve(maps)
      })
    }
    document.head.append(script)
  }).catch((err) => {
    loading = null
    throw err
  })
  return loading
}
