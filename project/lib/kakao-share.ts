// 사진을 학생의 브라우저에서 카카오 서버로 바로 올린다.
// 문서: https://developers.kakao.com/docs/latest/ko/kakaotalk-share/js-link

type KakaoSdk = {
  isInitialized: () => boolean
  init: (key: string) => void
  Share: { uploadImage: (options: { file: File[] }) => Promise<{ infos: { original: { url: string } } }> }
}

declare global {
  interface Window {
    Kakao?: KakaoSdk
  }
}

const SDK_URL = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js'
const SDK_INTEGRITY = 'sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj'

let loading: Promise<KakaoSdk> | null = null

function loadSdk(): Promise<KakaoSdk> {
  loading ??= new Promise<KakaoSdk>((resolve, reject) => {
    const key = process.env.NEXT_PUBLIC_KAKAO_JS_KEY
    if (!key) {
      reject(new Error('NEXT_PUBLIC_KAKAO_JS_KEY is not set'))
      return
    }
    const script = document.createElement('script')
    script.src = SDK_URL
    script.integrity = SDK_INTEGRITY
    script.crossOrigin = 'anonymous'
    script.onload = () => {
      const sdk = window.Kakao
      if (!sdk) {
        reject(new Error('Kakao SDK is unavailable'))
        return
      }
      if (!sdk.isInitialized()) sdk.init(key)
      resolve(sdk)
    }
    script.onerror = () => {
      script.remove()
      reject(new Error('Kakao SDK failed to load'))
    }
    document.head.append(script)
  }).catch((err) => {
    loading = null
    throw err
  })
  return loading
}

/** 카카오 서버에 최대 100일 남는다. */
export async function uploadPhoto(photo: File): Promise<string> {
  const sdk = await loadSdk()
  const { infos } = await sdk.Share.uploadImage({ file: [photo] })
  // 카카오는 http 주소를 준다. https 페이지에서 막히지 않게 바꾼다.
  return infos.original.url.replace(/^http:/, 'https:')
}
