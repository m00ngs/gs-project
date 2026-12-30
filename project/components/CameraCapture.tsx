'use client'

import { useEffect, useRef, useState } from 'react'
import { takePhoto } from '@/lib/photo'
import { Moped } from './Moped'
import { OpenInBrowser } from './OpenInBrowser'
import { BigButton } from './scene'

type Status = 'starting' | 'ready' | 'denied' | 'unavailable'

const MESSAGES: Record<Exclude<Status, 'ready'>, string> = {
  starting: '카메라를 켜고 있어요',
  denied: '카메라 권한이 필요해요.\n브라우저 설정에서 카메라를 허용해 주세요',
  unavailable: '카메라를 열 수 없어요.\n다른 브라우저로 열어 주세요',
}

/** 앨범 사진을 올릴 수 없도록 파일 선택 없이 카메라 화면에서 바로 찍는다. */
export function CameraCapture({ onCapture, onClose }: { onCapture: (photo: File) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<Status>('starting')
  const [attempt, setAttempt] = useState(0)
  const [capturing, setCapturing] = useState(false)

  useEffect(() => {
    const el = dialog.current
    el?.showModal()
    return () => el?.close()
  }, [])

  useEffect(() => {
    let cancelled = false
    let stream: MediaStream | null = null
    const stop = () => stream?.getTracks().forEach((track) => track.stop())

    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('unavailable')
        return
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        })
        if (cancelled || !video.current) {
          stop()
          return
        }
        video.current.srcObject = stream
        await video.current.play()
        if (!cancelled) setStatus('ready')
      } catch (err) {
        stop()
        if (!cancelled) setStatus(err instanceof DOMException && err.name === 'NotAllowedError' ? 'denied' : 'unavailable')
      }
    }
    start()

    return () => {
      cancelled = true
      stop()
    }
  }, [attempt])

  const retry = () => {
    setStatus('starting')
    setAttempt((n) => n + 1)
  }

  const shoot = async () => {
    const source = video.current
    if (!source?.videoWidth || capturing) return
    setCapturing(true)
    const photo = await takePhoto(source)
    setCapturing(false)
    if (photo) onCapture(photo)
  }

  return (
    <dialog
      ref={dialog}
      aria-label="사진 찍기"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className="m-auto h-dvh max-h-none w-full max-w-[480px] lg:max-w-[390px] bg-ink text-paper"
    >
      <div className="flex h-full flex-col">
        <div className="relative min-h-0 flex-1">
          <video ref={video} playsInline muted aria-hidden="true" className="size-full object-contain" />
          {status !== 'ready' ? (
            <div className="spotlight absolute inset-0 flex flex-col items-center justify-center gap-5 px-8 text-center">
              <Moped face={status === 'starting' ? 'what' : 'sad'} className="w-44 short:w-32" />
              <p role="status" className="text-lg font-bold text-balance whitespace-pre-line">
                {MESSAGES[status]}
              </p>
            </div>
          ) : (
            // 화면에만 겹쳐 보인다. 사진은 video에서 바로 만들므로 틀과 글자가 들어가지 않는다.
            <div className="viewfinder viewfinder-live pointer-events-none absolute inset-3 flex justify-center px-8 pt-3">
              <p className="self-start rounded-2xl bg-ink/75 px-4 py-2 text-center font-bold text-balance">
                PM이 보이게, 사람은 나오지 않게 찍어 주세요
              </p>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4 asphalt px-4 pt-4 pb-8">
          {status === 'denied' || status === 'unavailable' ? (
            <>
              <BigButton onClick={retry}>다시 시도</BigButton>
              <OpenInBrowser className="pt-2" />
            </>
          ) : (
            <BigButton onClick={shoot} disabled={status !== 'ready' || capturing} className="disabled:opacity-50">
              찍기
            </BigButton>
          )}
          <button type="button" onClick={onClose} className="min-h-11 text-lg font-bold text-paper">
            닫기
          </button>
        </div>
      </div>
    </dialog>
  )
}
