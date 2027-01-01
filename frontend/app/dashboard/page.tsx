'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Eye, Upload, Settings2, Play, AlertTriangle, CheckCircle2,
  Loader2, ArrowLeft, Sliders, X, Wifi, WifiOff, Download,
  BarChart3, Activity, Users, Clock, Bell, Camera, Zap,
  ChevronRight, Film, FileText, Image as ImageIcon, FileArchive,
  MapPin, Lightbulb, ScanSearch, ShieldCheck,
} from 'lucide-react';
import { uploadVideo, streamJobUpdates, checkBackendHealth, resolveBackendUrl, type AnalysisResult } from '@/lib/api';
import { StatsPanel } from '@/components/StatsPanel';
import { AlertSettings, type AlertConfig } from '@/components/AlertSettings';
import { AlertBanner } from '@/components/AlertBanner';
import { LiveChart } from '@/components/LiveChart';
import clsx from 'clsx';

/* ── Inline video player with error handling ─────────────────
   The annotated MP4 is served from FastAPI at 127.0.0.1:8000.
   crossOrigin="use-credentials" is NOT needed for same-device.
   We handle load errors gracefully with a fallback UI.
   ─────────────────────────────────────────────────────────── */
function VideoPlayerInline({ src }: { src: string }) {
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Reset state when src changes
  useEffect(() => { setError(false); setLoaded(false); }, [src]);

  return (
    <div className="relative bg-black" style={{ aspectRatio: '16/9' }}>
      {!loaded && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-cv-surface">
          <div className="text-center">
            <Loader2 size={28} className="text-cv-accent animate-spin mx-auto mb-2" />
            <p className="text-cv-sub text-xs font-mono">Chargement de la vidéo annotée…</p>
          </div>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-cv-surface gap-3 p-6">
          <AlertTriangle size={28} className="text-cv-amber" />
          <p className="text-cv-text font-semibold text-sm">Aperçu vidéo indisponible</p>
          <p className="text-cv-sub text-xs text-center font-mono max-w-xs">
            La vidéo est disponible sur le serveur. Ouvrez-la directement ou téléchargez-la.
          </p>
          <a href={src} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 bg-cv-accent text-cv-black text-xs font-semibold px-4 py-2 rounded-xl">
            <Play size={12} fill="currentColor" /> Ouvrir dans un nouvel onglet
          </a>
        </div>
      )}

      <video
        ref={videoRef}
        src={src}
        controls
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-full object-contain"
        style={{ display: error ? 'none' : 'block' }}
        onLoadedData={() => setLoaded(true)}
        onError={() => setError(true)}
      />
    </div>
  );
}


/* ── Settings slider panel ────────────────────────────────── */
function SettingsPanel({ config, onChange, onClose }: {
  config: Record<string, number>;
  onChange: (k: string, v: number) => void;
  onClose: () => void;
}) {
  const sliders = [
    { key: 'confidence',       label: 'Confiance de détection',         min: 0.2, max: 0.9, step: 0.05 },
    { key: 'overcrowd_thresh', label: 'Seuil de fréquentation',         min: 3,   max: 30,  step: 1    },
    { key: 'queue_thresh',     label: 'Seuil de la file d’attente',     min: 2,   max: 20,  step: 1    },
    { key: 'sustained_sec',    label: 'Durée avant alerte (secondes)',  min: 5,   max: 120, step: 5    },
    { key: 'line_position',    label: 'Position de la ligne de comptage', min: 0.3, max: 0.9, step: 0.05 },
  ];
  return (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
      className="glow-border bg-cv-card rounded-2xl p-6 space-y-5"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sliders size={15} className="text-cv-accent" />
          <span className="font-semibold text-cv-text text-sm">Paramètres de détection</span>
        </div>
        <button onClick={onClose} className="text-cv-sub hover:text-cv-text transition-colors"><X size={15} /></button>
      </div>
      {sliders.map(s => (
        <div key={s.key}>
          <div className="flex justify-between mb-1.5">
            <label className="text-sm text-cv-sub">{s.label}</label>
            <span className="font-mono text-cv-accent text-sm font-bold">{config[s.key]}</span>
          </div>
          <input type="range" min={s.min} max={s.max} step={s.step} value={config[s.key]}
            onChange={e => onChange(s.key, parseFloat(e.target.value))}
            className="w-full h-1.5 bg-cv-border rounded-full appearance-none cursor-pointer accent-cv-accent" />
        </div>
      ))}
    </motion.div>
  );
}

/* ── Drag-and-drop upload zone ────────────────────────────── */
function UploadZone({ onFile, disabled }: { onFile: (f: File) => void; disabled?: boolean }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith('video/')) onFile(f);
  }, [onFile]);

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={clsx(
        'drop-zone border-2 border-dashed rounded-2xl p-8 sm:p-12 cursor-pointer text-center transition-all duration-200',
        dragging ? 'dragging' : 'border-cv-border hover:border-cv-accent/40',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      <input ref={inputRef} type="file" accept="video/*" className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) onFile(f); }} />
      <motion.div animate={{ y: dragging ? -10 : 0 }} className="flex flex-col items-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-cv-accent/10 border border-cv-accent/30 flex items-center justify-center">
          <Upload size={34} className="text-cv-accent" />
        </div>
        <div>
          <p className="text-cv-text font-semibold text-lg mb-1">Déposez votre vidéo ici</p>
          <p className="text-cv-sub text-sm">MP4 · AVI · MOV · MKV — jusqu’à 500 Mo</p>
          <p className="text-cv-sub text-xs mt-2 font-mono">Commerce · Entrée d’événement · Couloir</p>
        </div>
        <div className="flex items-center gap-6 text-xs text-cv-sub font-mono flex-wrap justify-center">
          <span className="flex items-center gap-1.5"><Camera size={11} className="text-cv-accent" />Détection YOLOv8</span>
          <span className="flex items-center gap-1.5"><Activity size={11} className="text-cv-cyan" />Suivi ByteTrack</span>
          <span className="flex items-center gap-1.5"><Users size={11} className="text-cv-green" />Comptage par zone</span>
          <span className="flex items-center gap-1.5"><Clock size={11} className="text-cv-amber" />Temps de présence</span>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Live preview frame (the key new feature) ─────────────── */
function LivePreview({ result, isProcessing }: { result: AnalysisResult; isProcessing: boolean }) {
  const fd = result.frame_data;
  const pct = Math.round(result.progress ?? 0);

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="glow-border bg-cv-card rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Loader2 size={14} className="text-cv-accent animate-spin" />
            <span className="text-sm font-semibold text-cv-text">Analyse en cours…</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-cv-sub text-xs font-mono">
              {result.processed_frames ?? 0} / {result.total_frames ?? '—'} images
            </span>
            <span className="font-mono text-cv-accent font-bold">{pct}%</span>
          </div>
        </div>
        <div className="h-2 bg-cv-border rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #B6CE3A, #7FA68A)' }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>
        <div className="flex justify-between mt-1.5 text-[11px] text-cv-sub font-mono">
          <span>{(result.fps ?? 0).toFixed(1)} images/s</span>
          <span>{pct < 100 ? 'Détection et suivi des personnes…' : 'Finalisation…'}</span>
        </div>
      </div>

      {/*
        ══════════════════════════════════════════════════════
        APERÇU EN DIRECT.
        Le serveur transmet périodiquement une image annotée
        pour visualiser l’analyse au fil des images.
        ══════════════════════════════════════════════════════
      */}
      {result.preview_frame ? (
        <div className="relative rounded-2xl overflow-hidden border border-cv-border bg-black">
          {/* The actual live frame from the pipeline */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`data:image/jpeg;base64,${result.preview_frame}`}
            alt="Aperçu en direct de l’analyse vidéo"
            className="w-full object-cover"
            style={{ aspectRatio: '16/9' }}
          />
          {/* Overlay: LIVE badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/75 backdrop-blur-sm px-3 py-1.5 rounded-lg">
            <div className="w-2 h-2 bg-cv-green rounded-full animate-pulse" />
            <span className="text-cv-green font-mono text-[11px] font-bold">EN DIRECT</span>
          </div>
          {/* Overlay: FPS */}
          <div className="absolute top-3 right-3 bg-black/75 backdrop-blur-sm px-3 py-1.5 rounded-lg">
            <span className="text-cv-sub font-mono text-[11px]">
              {(result.fps ?? 0).toFixed(1)} images/s · Image {result.processed_frames}
            </span>
          </div>
          {/* Scan line */}
          <div className="absolute left-0 right-0 h-px pointer-events-none"
            style={{ background: 'linear-gradient(90deg,transparent,rgba(182,206,58,.4),transparent)', animation: 'scan 3s linear infinite' }} />
        </div>
      ) : (
        /* Placeholder while first frame loads */
        <div className="rounded-2xl border border-cv-border bg-cv-surface flex items-center justify-center" style={{ aspectRatio: '16/9' }}>
          <div className="text-center">
            <Loader2 size={32} className="text-cv-accent animate-spin mx-auto mb-3" />
            <p className="text-cv-sub text-sm">Chargement de la première image…</p>
          </div>
        </div>
      )}

      {/* Live stats under the preview */}
      {fd && (
        <StatsPanel
          liveCount={fd.live_count}
          countIn={fd.count_in}
          countOut={fd.count_out}
          occupancy={fd.occupancy}
          entryRate={fd.entry_rate}
          avgDwell={fd.avg_dwell}
          zoneCounts={fd.zone_counts}
          fps={fd.fps}
          isLive
        />
      )}
    </div>
  );
}

/* ── Full results panel (shown after processing completes) ─── */
function ResultsPanel({ result, jobId }: { result: AnalysisResult; jobId: string }) {
  const stats = result.stats;
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:8000';
  const videoUrl = result.annotated_video_url ? resolveBackendUrl(result.annotated_video_url) : undefined;
  const heatmapUrl = result.heatmap_url ? resolveBackendUrl(result.heatmap_url) : undefined;
  const frameStatsUrl = result.frame_stats_url ? resolveBackendUrl(result.frame_stats_url) : undefined;
  const eventsUrl = result.events_url ? resolveBackendUrl(result.events_url) : undefined;
  const dwellUrl = result.dwell_url ? resolveBackendUrl(result.dwell_url) : undefined;

  return (
    <div className="space-y-5">
      {/* Success banner */}
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
        className="glow-border bg-cv-green/5 border-cv-green/30 rounded-2xl p-5 flex items-center gap-4"
      >
        <CheckCircle2 size={24} className="text-cv-green flex-shrink-0" />
        <div className="flex-1">
          <p className="font-semibold text-cv-text">Analyse terminée</p>
          <p className="text-cv-sub text-sm">
            {stats?.total_frames ?? result.total_frames} images · {stats?.duration_sec?.toFixed(1)} s · {stats?.resolution}
          </p>
        </div>
        <a href={`${BACKEND}/api/download/${jobId}/zip`}
          className="flex items-center gap-2 bg-cv-accent hover:bg-cv-accentL text-cv-black text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors flex-shrink-0">
          <Download size={15} /> Télécharger les résultats
        </a>
      </motion.div>

      {/* Annotated video player — inline on the website */}
      {videoUrl && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="glow-border bg-cv-card rounded-2xl overflow-hidden"
        >
          <div className="px-5 py-3 border-b border-cv-border flex items-center gap-2">
            <Film size={15} className="text-cv-accent" />
            <span className="font-semibold text-cv-text text-sm">Vidéo annotée</span>
            <span className="text-cv-sub text-xs font-mono ml-auto">
              Détections · Suivi des personnes · Zones · Indicateurs · Alertes
            </span>
          </div>

          {/* VideoPlayer with error handling and CORS-aware src */}
          <VideoPlayerInline src={videoUrl} />

          <div className="px-5 py-3 flex items-center justify-between border-t border-cv-border">
            <span className="text-cv-sub text-xs font-mono">
              {stats?.source_fps?.toFixed(1)} images/s · {stats?.resolution} · {stats?.total_frames} images
            </span>
            <a href={videoUrl}
              target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-cv-accent hover:text-cv-accentL text-xs font-mono transition-colors">
              <Download size={12} /> Ouvrir ou télécharger le MP4
            </a>
          </div>
        </motion.div>
      )}

      {/* Key stats */}
      {stats && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <StatsPanel
            liveCount={0}
            countIn={stats.total_in}
            countOut={stats.total_out}
            occupancy={stats.peak_occupancy}
            entryRate={0}
            avgDwell={stats.avg_dwell_sec}
            zoneCounts={{}}
            fps={stats.source_fps}
            isLive={false}
          />
        </motion.div>
      )}

      {/* Heatmap inline */}
      {heatmapUrl && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glow-border bg-cv-card rounded-2xl overflow-hidden"
        >
          <div className="px-5 py-3 border-b border-cv-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ImageIcon size={15} className="text-cv-red" />
              <span className="font-semibold text-cv-text text-sm">Carte de fréquentation</span>
            </div>
            <a href={heatmapUrl} download
              className="flex items-center gap-1.5 text-cv-accent hover:text-cv-accentL text-xs font-mono transition-colors">
              <Download size={12} /> Télécharger le PNG
            </a>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={heatmapUrl} alt="Carte de fréquentation" className="w-full object-cover" />
          <div className="px-5 py-3 border-t border-cv-border">
            <p className="text-cv-sub text-xs font-mono">
              Rouge : forte fréquentation · Bleu : faible fréquentation
            </p>
          </div>
        </motion.div>
      )}

      {/* Analytics chart */}
      {frameStatsUrl && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <LiveChart frameStatsUrl={frameStatsUrl} />
        </motion.div>
      )}

      {/* Alert log */}
      {result.alerts && result.alerts.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <AlertBanner alerts={result.alerts} />
        </motion.div>
      )}

      {/* Zone summary */}
      {result.zones && result.zones.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
          className="glow-border bg-cv-card rounded-2xl p-5"
        >
          <p className="text-cv-sub text-xs font-mono mb-4">SYNTHÈSE PAR ZONE</p>
          <div className="grid grid-cols-2 gap-3">
            {result.zones.map(z => (
              <div key={z.name} className="bg-cv-surface border border-cv-border rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-cv-text text-sm font-medium">{z.name}</span>
                  <span className="text-[10px] font-mono bg-cv-border text-cv-sub px-2 py-0.5 rounded">
                    {z.type === 'queue' ? 'FILE D’ATTENTE' : 'ZONE GÉNÉRALE'}
                  </span>
                </div>
                <p className="text-cv-sub text-xs font-mono">Maximum observé : <span className="text-cv-amber font-bold">{z.max_count}</span></p>
                <p className="text-cv-sub text-xs font-mono">Seuil d’alerte : {z.alert_threshold}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* CSV download links */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
        className="glow-border bg-cv-card rounded-2xl p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <FileText size={15} className="text-cv-cyan" />
          <span className="font-semibold text-cv-text text-sm">Exporter les données</span>
          <span className="text-cv-sub text-xs font-mono ml-auto">Tous les fichiers sont dans l’archive</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'frame_stats.csv', url: frameStatsUrl, desc: 'Fréquentation et débit par image' },
            { label: 'events.csv',      url: eventsUrl,     desc: 'Passages détectés' },
            { label: 'dwell_times.csv', url: dwellUrl,      desc: 'Temps de présence par personne' },
            { label: 'alerts.csv',      url: `${BACKEND}/api/file/${jobId}/alerts.csv`, desc: 'Alertes horodatées' },
          ].map(({ label, url, desc }) => (
            <a key={label} href={url} download
              className={clsx(
                'flex items-center gap-2 bg-cv-surface border border-cv-border hover:border-cv-accent/40 rounded-xl p-3 transition-colors group',
                !url && 'opacity-40 pointer-events-none'
              )}>
              <FileText size={13} className="text-cv-sub group-hover:text-cv-accent transition-colors" />
              <div>
                <p className="text-cv-text text-xs font-mono">{label}</p>
                <p className="text-cv-sub text-[10px]">{desc}</p>
              </div>
              <Download size={11} className="text-cv-sub ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

/* ── Main dashboard page ──────────────────────────────────── */
export default function DashboardPage() {
  const [file, setFile]               = useState<File | null>(null);
  const [jobId, setJobId]             = useState<string | null>(null);
  const [result, setResult]           = useState<AnalysisResult | null>(null);
  const [state, setState]             = useState<'idle'|'uploading'|'processing'|'done'|'error'>('idle');
  const [error, setError]             = useState<string | null>(null);
  const [showConfig, setShowConfig]   = useState(false);
  const [backendOnline, setBackend]   = useState<boolean | null>(null);
  const [alertConfig, setAlertConfig] = useState<AlertConfig>({
    email_enabled: false,
    email_from: '',
    email_password: '',
    email_to: '',
    sustained_sec: 30,
  });
  const [showAlerts, setShowAlerts]   = useState(false);
  const [config, setConfig]           = useState({
    confidence: 0.40, overcrowd_thresh: 10, queue_thresh: 6,
    sustained_sec: 30, line_position: 0.72,
  });
  const stopStream = useRef<(()=>void)|null>(null);

  useEffect(() => { checkBackendHealth().then(setBackend); }, []);

  const handleFile = useCallback((f: File) => {
    setFile(f); setResult(null); setState('idle'); setError(null);
  }, []);

  const handleStart = async () => {
    if (!file) return;
    setState('uploading'); setError(null);
    try {
      const { job_id } = await uploadVideo(file, {
        ...config,
        email_enabled: alertConfig.email_enabled,
        email_from:    alertConfig.email_from,
        email_password: alertConfig.email_password,
        email_to:      alertConfig.email_to,
        sustained_sec: alertConfig.sustained_sec,
      });
      setJobId(job_id); setState('processing');
      stopStream.current = streamJobUpdates(
        job_id,
        upd => setResult(upd),
        done => { setResult(done); setState('done'); },
        err  => { setError(err); setState('error'); }
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Échec de l’envoi de la vidéo.');
      setState('error');
    }
  };

  const handleReset = () => {
    stopStream.current?.();
    setFile(null); setJobId(null); setResult(null);
    setState('idle'); setError(null);
  };

  return (
    <div lang="fr" className="dashboard-shell noise mesh-bg min-h-screen">
      {/* Nav */}
      <nav className="border-b border-cv-border bg-cv-surface/90 backdrop-blur-xl px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <Link href="/" aria-label="Retour à l’accueil" className="text-cv-sub hover:text-cv-text transition-colors"><ArrowLeft size={18} /></Link>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-cv-accent rounded-lg flex items-center justify-center">
              <Eye size={13} className="text-cv-black" />
            </div>
            <span className="font-display text-lg text-cv-text">DeltaVision</span>
            <ChevronRight size={14} className="text-cv-border" />
            <span className="text-cv-sub text-sm">Espace d’analyse</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Backend indicator */}
          <div className={clsx(
            'flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-full border',
            backendOnline === null ? 'border-cv-border text-cv-sub' :
            backendOnline  ? 'border-cv-green/30 text-cv-green bg-cv-green/5' :
                             'border-cv-red/30 text-cv-red bg-cv-red/5'
          )}>
            {backendOnline === null ? <Loader2 size={11} className="animate-spin" /> :
             backendOnline  ? <Wifi size={11} />   : <WifiOff size={11} />}
            {            backendOnline === null ? 'Vérification…' :
             backendOnline  ? 'Service opérationnel' : 'Service indisponible'}
          </div>

          <button onClick={() => setShowAlerts(!showAlerts)}
            className={clsx('glow-border bg-cv-card px-3 py-1.5 rounded-xl text-sm flex items-center gap-2 transition-colors',
              showAlerts ? 'text-cv-amber' : 'text-cv-sub hover:text-cv-text')}>
            <Bell size={14} /> Alertes
            {alertConfig.email_enabled && (
              <span className="w-1.5 h-1.5 bg-cv-green rounded-full" />
            )}
          </button>

          {state === 'idle' && file && (
            <button onClick={() => setShowConfig(!showConfig)}
              className={clsx('glow-border bg-cv-card px-3 py-1.5 rounded-xl text-sm flex items-center gap-2 transition-colors',
                showConfig ? 'text-cv-accent' : 'text-cv-sub hover:text-cv-text')}>
              <Settings2 size={14} /> Réglages
            </button>
          )}

          {state === 'done' && (
            <button onClick={handleReset}
              className="glow-border bg-cv-card text-cv-sub hover:text-cv-text px-3 py-1.5 rounded-xl text-sm flex items-center gap-2 transition-colors">
              <Upload size={14} /> Nouvelle vidéo
            </button>
          )}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 sm:mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-cv-accent mb-3">
              <ScanSearch size={14} />
              <span>Centre de contrôle · Analyse vidéo</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl text-cv-text mb-2">
              {state === 'done' ? 'Analyse terminée' :
               state === 'processing' ? 'Analyse en cours' :
               'Analyse de fréquentation'}
            </h1>
            <p className="text-cv-sub max-w-2xl">
              {state === 'idle'       && 'Importez une vidéo pour mesurer les flux, suivre la fréquentation et repérer les situations de forte affluence.'}
              {state === 'uploading'  && 'Envoi de votre vidéo au serveur…'}
              {state === 'processing' && 'Détection et suivi des personnes image par image. L’aperçu se met à jour en direct.'}
              {state === 'done'       && 'La vidéo annotée, la carte de fréquentation et les rapports sont disponibles.'}
              {state === 'error'      && 'Une erreur est survenue. Consultez le détail ci-dessous.'}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-cv-sub bg-cv-card/70 border border-cv-border rounded-xl px-3 py-2.5 self-start sm:self-auto">
            <ShieldCheck size={15} className="text-cv-green" />
            <span>Comptage · fréquentation · alertes</span>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-5 lg:gap-6">
          {/* Main column — 2/3 width */}
          <div className="lg:col-span-8 space-y-5">
            {/* Upload zone */}
            <AnimatePresence>
              {(state === 'idle' || state === 'uploading') && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <UploadZone onFile={handleFile} disabled={state === 'uploading'} />

                  {file && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      className="mt-3 glow-border bg-cv-card rounded-xl p-4 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-cv-accent/10 rounded-lg flex items-center justify-center">
                          <Film size={16} className="text-cv-accent" />
                        </div>
                        <div>
                          <p className="text-cv-text text-sm font-medium">{file.name}</p>
                          <p className="text-cv-sub text-xs font-mono">{(file.size/1e6).toFixed(1)} Mo · {file.type}</p>
                        </div>
                      </div>
                      <button onClick={handleReset} className="text-cv-sub hover:text-cv-red transition-colors"><X size={16} /></button>
                    </motion.div>
                  )}

                  <AnimatePresence>
                    {showConfig && file && (
                      <motion.div className="mt-3">
                        <SettingsPanel config={config} onChange={(k,v) => setConfig(p=>({...p,[k]:v}))} onClose={() => setShowConfig(false)} />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <AnimatePresence>
                    {showAlerts && (
                      <motion.div className="mt-3">
                        <AlertSettings
                          config={alertConfig}
                          onChange={setAlertConfig}
                          onClose={() => setShowAlerts(false)}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {file && (
                    <motion.button initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      onClick={handleStart}
                      disabled={state === 'uploading' || !backendOnline}
                      whileHover={{ scale: backendOnline ? 1.02 : 1 }} whileTap={{ scale: backendOnline ? 0.98 : 1 }}
                      className={clsx(
                        'mt-4 w-full py-4 rounded-2xl font-semibold text-base flex items-center justify-center gap-3 transition-all',
                        backendOnline ? 'bg-cv-accent hover:bg-cv-accentL text-cv-black' : 'bg-cv-muted text-cv-sub cursor-not-allowed',
                        state === 'uploading' && 'opacity-70 cursor-wait'
                      )}
                    >
                      {state === 'uploading'
                        ? <><Loader2 size={18} className="animate-spin" /> Envoi en cours…</>
                        : <><Play size={18} fill="currentColor" /> Lancer l’analyse</>
                      }
                    </motion.button>
                  )}

                  {backendOnline === false && (
                    <p className="text-cv-red text-xs text-center mt-2 font-mono">
                      <AlertTriangle size={14} className="inline mr-1.5" />
                      Service indisponible. Vérifiez que le serveur d’analyse est démarré.
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* LIVE PREVIEW during processing */}
            <AnimatePresence>
              {state === 'processing' && result && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <LivePreview result={result} isProcessing />
                </motion.div>
              )}
            </AnimatePresence>

            {/* FULL RESULTS after done */}
            <AnimatePresence>
              {state === 'done' && result && jobId && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <ResultsPanel result={result} jobId={jobId} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error */}
            <AnimatePresence>
              {state === 'error' && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="glow-border bg-cv-red/5 border-cv-red/30 rounded-2xl p-5 flex items-start gap-4"
                >
                  <AlertTriangle size={20} className="text-cv-red flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-cv-text mb-1">Échec de l’analyse</p>
                    <p className="text-cv-sub text-sm font-mono">{error}</p>
                  </div>
                  <button onClick={handleReset} className="text-cv-sub hover:text-cv-text"><X size={16} /></button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            {/* Pipeline steps */}
            <div className="glow-border bg-cv-card rounded-2xl p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-5">
                <Activity size={15} className="text-cv-accent" />
                <p className="text-xs font-mono text-cv-sub tracking-wider">ÉTAPES DE L’ANALYSE</p>
              </div>
              {[
                { n:'01', label:'Détection des personnes', color:'bg-cv-accent',  done: ['processing','done'].includes(state) },
                { n:'02', label:'Suivi des déplacements', color:'bg-cv-cyan',    done: ['processing','done'].includes(state) },
                { n:'03', label:'Comptage par zone',       color:'bg-cv-green',   done: ['processing','done'].includes(state) },
                { n:'04', label:'Temps de présence',       color:'bg-cv-amber',   done: state === 'done' },
                { n:'05', label:'Détection des alertes',   color:'bg-cv-red',     done: state === 'done' },
                { n:'06', label:'Rapports et carte',        color:'bg-cv-amber', done: state === 'done' },
              ].map(({ n, label, color, done }) => (
                <div key={n} className="flex items-center gap-3 mb-3">
                  <div className={clsx(
                    'w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 transition-all duration-500',
                    done ? color : 'bg-cv-border'
                  )}>
                    {done
                      ? <CheckCircle2 size={13} className="text-white" />
                      : <span className="text-[9px] font-mono text-cv-sub font-bold">{n}</span>
                    }
                  </div>
                  <span className={clsx('text-sm transition-colors duration-300', done ? 'text-cv-text' : 'text-cv-sub')}>{label}</span>
                </div>
              ))}
            </div>

            {/* Exports */}
            <div className="glow-border bg-cv-card rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <FileArchive size={15} className="text-cv-cyan" />
                <p className="text-xs font-mono text-cv-sub tracking-wider">VOS RÉSULTATS</p>
              </div>
              {[
                { icon: Film, label:'Vidéo annotée', detail:'MP4' },
                { icon: MapPin, label:'Carte de fréquentation', detail:'PNG' },
                { icon: BarChart3, label:'Rapports d’analyse', detail:'CSV' },
                { icon: FileArchive, label:'Archive complète', detail:'ZIP' },
              ].map(({ icon: Icon, label, detail }) => (
                <div key={label} className="flex items-center gap-3 mb-3 last:mb-0 text-sm text-cv-sub">
                  <span className="w-8 h-8 rounded-lg bg-cv-surface border border-cv-border flex items-center justify-center">
                    <Icon size={15} className="text-cv-accent" />
                  </span>
                  <span className="text-xs">{label}</span>
                  <span className="ml-auto text-[10px] font-mono text-cv-muted">{detail}</span>
                </div>
              ))}
            </div>

            {/* Recommandations */}
            <div className="glow-border bg-cv-card rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb size={15} className="text-cv-amber" />
                <p className="text-xs font-mono text-cv-sub tracking-wider">CONSEILS</p>
              </div>
              {[
                'Une caméra en hauteur améliore la précision.',
                'Une vidéo de moins de 100 Mo sera traitée plus rapidement.',
                'La vidéo annotée peut être lue dans le navigateur.',
                'Téléchargez l’archive avant de quitter cette page.',
              ].map(t => (
                <div key={t} className="flex items-start gap-2 mb-3">
                  <Zap size={12} className="text-cv-accent mt-0.5 flex-shrink-0" />
                  <span className="text-cv-sub text-xs leading-relaxed">{t}</span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
