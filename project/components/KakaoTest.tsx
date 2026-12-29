'use client'

import { useState } from 'react'
import { uploadPhoto } from '@/lib/kakao-share'
import { CameraCapture } from './CameraCapture'
import { BigButton } from './scene'

/** 시험 위치는 정문 앞으로 정해 둔다. */
const TEST_PIN = { lat: 37.2801, lng: 127.0437 }

async function post(body: object) {
  const res = await fetch('/api/kakao-test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.error ?? `오류 ${res.status}`)
}

const describe = (err: unknown) => {
  if (err instanceof Error) return err.message
  const { msg, code } = (err ?? {}) as { msg?: string; code?: number }
  return msg ? `${msg} (${code ?? '코드 없음'})` : '알 수 없는 오류'
}

export function KakaoTest() {
  const [password, setPassword] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')

  const run = async (working: string, done: string, task: () => Promise<void>) => {
    setBusy(true)
    setStatus(working)
    try {
      await task()
      setStatus(done)
    } catch (err) {
      setStatus(`실패: ${describe(err)}`)
    } finally {
      setBusy(false)
    }
  }

  const send = (delay: boolean) =>
    run(
      delay ? '15초 뒤에 보내요. 지금 휴대폰을 잠가 주세요' : '보내는 중이에요',
      '카카오가 메시지를 받았어요. 카카오톡의 나와의 채팅을 확인해 주세요',
      () => post({ password, imageUrl, ...TEST_PIN, delay }),
    )

  return (
    <div className="flex flex-1 flex-col gap-6 px-4 pt-8 pb-10">
      <h1 className="font-display text-3xl text-ink">카카오톡 시험</h1>

      {!unlocked ? (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            run('확인하는 중이에요', '', async () => {
              await post({ password, action: 'check' })
              setUnlocked(true)
            })
          }}
        >
          <label className="flex flex-col gap-2 font-bold text-ink">
            운영자 암호
            <input
              type="password"
              autoComplete="off"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-14 rounded-xl border-[3px] border-ink bg-paper px-4 text-lg"
            />
          </label>
          <BigButton type="submit" disabled={busy || !password}>
            열기
          </BigButton>
        </form>
      ) : (
        <div className="flex flex-col gap-4">
          <p className="leading-relaxed text-ink">사진은 카카오 서버에 최대 100일 남아요. 사람이 없는 곳을 찍어 주세요.</p>
          <BigButton onClick={() => setCameraOpen(true)} disabled={busy}>
            1. 사진 찍기
          </BigButton>
          {imageUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- 카카오에 올라간 사진을 그대로 확인한다 */}
              <img src={imageUrl} alt="카카오에 올라간 사진" className="w-full rounded-2xl border-[3px] border-ink" />
              <BigButton onClick={() => send(true)} disabled={busy}>
                2. 15초 뒤에 보내기
              </BigButton>
              <button
                type="button"
                onClick={() => send(false)}
                disabled={busy}
                className="min-h-14 rounded-xl border-[3px] border-ink bg-paper px-5 text-lg font-bold disabled:opacity-50"
              >
                바로 보내기
              </button>
            </>
          ) : null}
        </div>
      )}

      <p role="status" className="text-lg leading-relaxed font-bold break-words text-ink">
        {status}
      </p>

      {cameraOpen ? (
        <CameraCapture
          onClose={() => setCameraOpen(false)}
          onCapture={(photo) => {
            setCameraOpen(false)
            setImageUrl(null)
            run('사진을 카카오에 올리는 중이에요', '사진이 카카오에 올라갔어요', async () => setImageUrl(await uploadPhoto(photo)))
          }}
        />
      ) : null}
    </div>
  )
}
