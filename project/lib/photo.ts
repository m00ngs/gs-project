/** 카카오는 5MB까지 받는다. PRD(R-04)에 맞춰 4.5MB보다 작게 만든다. */
export const MAX_PHOTO_BYTES = 4_500_000

const MAX_SIDE = 1920
const QUALITY = 0.85

const toJpeg = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))

/**
 * 화면에 보이는 장면을 새 JPEG로 그린다. 새로 그린 파일이라 촬영 위치와 기기 정보가 들어가지 않는다. (R-05)
 * 한도를 넘으면 크기와 화질을 낮춰 다시 만든다.
 */
export async function takePhoto(source: HTMLVideoElement): Promise<File | null> {
  const longSide = Math.max(source.videoWidth, source.videoHeight)
  for (let side = MAX_SIDE, quality = QUALITY; side >= 480; side *= 0.75, quality -= 0.1) {
    const scale = Math.min(1, side / longSide)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(source.videoWidth * scale)
    canvas.height = Math.round(source.videoHeight * scale)
    canvas.getContext('2d')?.drawImage(source, 0, 0, canvas.width, canvas.height)
    const blob = await toJpeg(canvas, quality)
    if (!blob) return null
    if (blob.size < MAX_PHOTO_BYTES) return new File([blob], 'report.jpg', { type: 'image/jpeg' })
  }
  return null
}
