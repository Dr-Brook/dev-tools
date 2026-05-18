import { useState, useRef, useCallback, useEffect } from 'react'
import CopyButton from '../shared/CopyButton'

export default function CameraRecorder() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user')
  const [photo, setPhoto] = useState<string | null>(null)
  const [recording, setRecording] = useState(false)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [error, setError] = useState('')
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  const startCamera = useCallback(async () => {
    try {
      setError('')
      if (stream) {
        stream.getTracks().forEach(t => t.stop())
      }
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode },
        audio: true,
      })
      setStream(s)
      if (videoRef.current) {
        videoRef.current.srcObject = s
      }
    } catch (e) {
      setError(`Camera access failed: ${(e as Error).message}`)
    }
  }, [facingMode, stream])

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(t => t.stop())
      setStream(null)
    }
  }, [stream])

  useEffect(() => {
    return () => {
      if (stream) stream.getTracks().forEach(t => t.stop())
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const takePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return
    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0)
    setPhoto(canvas.toDataURL('image/png'))
  }, [])

  const startRecording = useCallback(() => {
    if (!stream) return
    chunksRef.current = []
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'video/webm' })
      setVideoUrl(URL.createObjectURL(blob))
    }
    mediaRecorderRef.current = recorder
    recorder.start()
    setRecording(true)
  }, [stream])

  const stopRecording = useCallback(() => {
    mediaRecorderRef.current?.stop()
    setRecording(false)
  }, [])

  const downloadPhoto = () => {
    if (!photo) return
    const a = document.createElement('a')
    a.href = photo
    a.download = `photo-${Date.now()}.png`
    a.click()
  }

  const downloadVideo = () => {
    if (!videoUrl) return
    const a = document.createElement('a')
    a.href = videoUrl
    a.download = `video-${Date.now()}.webm`
    a.click()
  }

  const switchCamera = () => {
    const newMode = facingMode === 'user' ? 'environment' : 'user'
    setFacingMode(newMode)
    if (stream) {
      stream.getTracks().forEach(t => t.stop())
      setStream(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Camera Recorder</h2>
        <p className="text-sm text-gray-400">Take photos or record video from your webcam</p>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex gap-2 flex-wrap">
        {!stream ? (
          <button
            onClick={startCamera}
            className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
          >
            📷 Start Camera
          </button>
        ) : (
          <>
            <button
              onClick={takePhoto}
              className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
            >
              📸 Take Photo
            </button>
            {!recording ? (
              <button
                onClick={startRecording}
                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-400"
              >
                ⏺ Record Video
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-400 animate-pulse"
              >
                ⏹ Stop Recording
              </button>
            )}
            <button
              onClick={switchCamera}
              className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-600"
            >
              🔄 Switch Camera
            </button>
            <button
              onClick={stopCamera}
              className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-600"
            >
              ✕ Stop Camera
            </button>
          </>
        )}
      </div>

      {/* Video preview */}
      {stream && (
        <div className="rounded-lg border border-gray-700 bg-black overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full max-h-96 object-contain"
          />
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />

      {/* Photo result */}
      {photo && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-teal-400">📸 Photo Captured</h3>
            <div className="flex gap-2">
              <button onClick={downloadPhoto} className="rounded-lg bg-gray-700 px-3 py-1 text-xs text-gray-200 hover:bg-gray-600">
                Download PNG
              </button>
              <CopyButton text={photo} />
            </div>
          </div>
          <img src={photo} alt="Captured" className="rounded border border-gray-700 max-h-72 object-contain" />
        </div>
      )}

      {/* Video result */}
      {videoUrl && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-teal-400">🎬 Video Recorded</h3>
            <button onClick={downloadVideo} className="rounded-lg bg-gray-700 px-3 py-1 text-xs text-gray-200 hover:bg-gray-600">
              Download WebM
            </button>
          </div>
          <video src={videoUrl} controls className="w-full rounded border border-gray-700 max-h-72" />
        </div>
      )}
    </div>
  )
}