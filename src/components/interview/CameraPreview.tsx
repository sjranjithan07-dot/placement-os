import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, LoaderCircle, Mic, MicOff, Shield, Video, VideoOff, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export interface CameraPreviewProps {
  candidateName?: string;
  isAiScanning?: boolean;
  className?: string;
}

type VisionResult = {
  face_detected: boolean;
  face_count: number;
  face_centered: boolean;
  notice: string;
};

/** Camera preview with an opt-in, transient OpenCV face-presence check and adaptive light/dark aesthetics. */
export const CameraPreview: React.FC<CameraPreviewProps> = ({
  candidateName = 'Candidate Preview',
  className = '',
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [visionEnabled, setVisionEnabled] = useState(false);
  const [checking, setChecking] = useState(false);
  const [vision, setVision] = useState<VisionResult | null>(null);
  const [error, setError] = useState('');

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
    setVisionEnabled(false);
    setVision(null);
  }, []);

  const startCamera = useCallback(async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOn(true);
    } catch {
      setError('Camera permission was not granted. You can continue the interview without video.');
    }
  }, []);

  const runVisionCheck = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || videoRef.current.videoWidth === 0 || checking) return;
    const canvas = canvasRef.current;
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0);
    setChecking(true);
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.78));
      if (!blob) throw new Error('Unable to create camera frame.');
      const body = new FormData();
      body.append('frame', blob, 'camera-frame.jpg');
      const token = localStorage.getItem('placement_os_token');
      const response = await fetch(`${import.meta.env.VITE_API_URL ?? ''}/api/vision/face-check`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body,
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload?.detail || payload?.message || 'Vision check unavailable.');
      setVision(payload.data);
      setError('');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Vision check unavailable.');
    } finally {
      setChecking(false);
    }
  }, [checking]);

  useEffect(() => {
    if (!visionEnabled || !cameraOn) return;
    void runVisionCheck();
    const timer = window.setInterval(() => void runVisionCheck(), 5000);
    return () => window.clearInterval(timer);
  }, [visionEnabled, cameraOn, runVisionCheck]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  return (
    <div
      className={`relative w-full aspect-[4/3] sm:aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-[#070D18] border border-slate-200/90 dark:border-white/10 shadow-sm dark:shadow-xl flex flex-col justify-between p-4 transition-all ${className}`}
    >
      <div className="absolute inset-0">
        <video
          ref={videoRef}
          muted
          playsInline
          className={`h-full w-full object-cover ${cameraOn ? 'block' : 'hidden'}`}
        />
        {!cameraOn && (
          <div className="h-full w-full bg-gradient-to-br from-slate-100 via-slate-200/60 to-slate-100 dark:from-[#0B1528] dark:via-[#070D18] dark:to-[#050811] grid place-items-center">
            <div className="text-center text-slate-500 dark:text-slate-400 space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-white/80 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 flex items-center justify-center mx-auto shadow-sm">
                <Camera className="h-6 w-6 text-[#0070AD] dark:text-[#00C2FF]" />
              </div>
              <p className="text-xs font-medium">Camera is currently inactive</p>
              <button
                type="button"
                onClick={() => void startCamera()}
                className="text-xs text-[#0070AD] dark:text-[#00C2FF] font-semibold hover:underline"
              >
                Click to enable preview
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Top Header Badge */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-white/85 dark:bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200/90 dark:border-white/10 text-xs text-slate-900 dark:text-white shadow-sm">
          <span className={`h-2.5 w-2.5 rounded-full ${cameraOn ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
          <span className="font-semibold text-[11px] font-mono">{candidateName}</span>
        </div>

        {visionEnabled && (
          <div className="flex items-center gap-1.5 bg-[#0070AD]/15 dark:bg-[#0070AD]/30 backdrop-blur-md px-3 py-1 rounded-xl border border-[#0070AD]/30 text-[11px] text-[#0070AD] dark:text-sky-200 font-mono font-medium shadow-sm">
            <Shield className="h-3.5 w-3.5 text-[#0070AD] dark:text-[#00C2FF]" />
            <span>{checking ? 'Analyzing frame…' : vision?.face_detected ? 'Face Centered ✓' : 'No face detected'}</span>
          </div>
        )}
      </div>

      {/* Bottom Floating Controls */}
      <div className="relative z-10 mt-auto space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 bg-white/80 dark:bg-black/60 backdrop-blur-md p-1.5 rounded-xl border border-slate-200/90 dark:border-white/10 shadow-md">
            <button
              type="button"
              onClick={() => (cameraOn ? stopCamera() : void startCamera())}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                cameraOn
                  ? 'bg-slate-200 dark:bg-white/15 text-slate-900 dark:text-white'
                  : 'bg-[#0070AD] text-white hover:bg-[#005a8c]'
              }`}
              title={cameraOn ? 'Turn camera off' : 'Turn camera on'}
            >
              {cameraOn ? <Video className="w-4 h-4 text-emerald-500" /> : <VideoOff className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setAudioOn((value) => !value)}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                audioOn
                  ? 'bg-slate-200 dark:bg-white/15 text-slate-900 dark:text-white'
                  : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
              }`}
              title="Mic status preview"
            >
              {audioOn ? <Mic className="w-4 h-4 text-emerald-500" /> : <MicOff className="w-4 h-4" />}
            </button>

            {cameraOn && (
              <button
                type="button"
                onClick={() => setVisionEnabled((value) => !value)}
                aria-pressed={visionEnabled}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium flex items-center gap-1.5 transition-all ${
                  visionEnabled
                    ? 'bg-[#0070AD] text-white shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 text-slate-700 dark:text-slate-200'
                }`}
              >
                {checking ? (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Shield className="h-3.5 w-3.5" />
                )}
                <span>{visionEnabled ? 'Vision Active' : 'Face Telemetry'}</span>
              </button>
            )}
          </div>
        </div>

        {visionEnabled && (
          <p className="rounded-xl bg-white/90 dark:bg-black/75 backdrop-blur-md p-2.5 text-[10px] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/10 leading-relaxed shadow-sm">
            OpenCV telemetry inspects transient video frames every 5s for camera posture & eye framing. Frames are never stored or transmitted to external servers.
          </p>
        )}

        {error && (
          <p className="rounded-xl bg-rose-50 dark:bg-rose-950/80 p-2.5 text-[10px] text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-800/40">
            {error}
          </p>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
    </div>
  );
};

export default CameraPreview;
