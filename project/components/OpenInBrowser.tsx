import { cn } from '@/lib/utils'

const isKakaoTalk = () => typeof navigator !== 'undefined' && /KAKAOTALK/i.test(navigator.userAgent)

/**
 * 카카오톡 안의 브라우저에서만 보인다. 촬영이나 위치가 안 될 때 다른 브라우저로 옮기게 한다.
 * 여는 주소는 널리 쓰이지만 카카오의 공식 문서에는 없어서, 직접 여는 방법도 함께 알린다.
 */
export function OpenInBrowser({ className }: { className?: string }) {
  if (!isKakaoTalk()) return null
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <a
        href={`kakaotalk://web/openExternal?url=${encodeURIComponent(window.location.origin)}`}
        className="flex min-h-14 items-center justify-center rounded-xl border-[3px] border-ink bg-paper px-5 text-lg font-bold text-ink"
      >
        다른 브라우저로 열기
      </a>
      <p className="text-center text-sm leading-relaxed">안 열리면 카카오톡 메뉴에서 다른 브라우저로 열어 주세요</p>
    </div>
  )
}
