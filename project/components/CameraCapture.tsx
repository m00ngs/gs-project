'use client'

import { useEffect, useRef, useState } from 'react'
import { BigButton } from './scene'

type Status = 'starting' | 'ready' | 'denied' | 'unavailable'

const MAX_SIDE = 1920

const MESSAGES: Record<Exclude<Status, 'ready'>, string> = {
  starting: '카메라를 켜고 있어요',
  denied: '카메라 권한이 필요해요. 브라우저 설정에서 카메라를 허용해 주세요',
  unavailable: '카메라를 열 수 없어요. 다른 브라우저로 열어 주세요',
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

  const shoot = () => {
    const source = video.current
    if (!source?.videoWidth || capturing) return
    const scale = Math.min(1, MAX_SIDE / Math.max(source.videoWidth, source.videoHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(source.videoWidth * scale)
    canvas.height = Math.round(source.videoHeight * scale)
    canvas.getContext('2d')?.drawImage(source, 0, 0, canvas.width, canvas.height)
    setCapturing(true)
    canvas.toBlob(
      (blob) => {
        setCapturing(false)
        if (blob) onCapture(new File([blob], 'report.jpg', { type: 'image/jpeg' }))
      },
      'image/jpeg',
      0.85,
    )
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
            <p role="status" className="absolute inset-0 flex items-center justify-center px-8 text-center text-lg font-bold">
              {MESSAGES[status]}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-4 bg-road px-4 pt-4 pb-8">
          {status === 'denied' || status === 'unavailable' ? (
            <BigButton onClick={retry}>다시 시도</BigButton>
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
