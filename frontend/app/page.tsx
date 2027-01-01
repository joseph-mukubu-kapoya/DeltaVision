'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence, useInView } from 'framer-motion';
import Link from 'next/link';
import {
  Eye, ArrowRight, ChevronDown, Play, Activity, Users, Clock, Bell, LogIn, LogOut,
  Camera, Cpu, TrendingUp, MapPin, Download, Star, Check, Shield, BarChart3,
  Store, Ticket, HeartPulse, Film, FileText, AlertTriangle,
} from 'lucide-react';

function Counter({ to, suffix = '', duration = 2200 }: { to: number; suffix?: string; duration?: number }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setVal(Math.round(to * (1 - Math.pow(1 - p, 4))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, to, duration]);
  return <span ref={ref}>{val.toLocaleString('fr-FR')}{suffix}</span>;
}

function StatPill({ label, value, color, delay }: { label: string; value: string; color: string; delay: number }) {
  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      style={{ animation: `float ${3.5 + delay * 2}s ease-in-out ${delay}s infinite` }}
      className="flex items-center gap-2.5 bg-cv-surface/90 backdrop-blur-xl border border-cv-border px-4 py-2.5 rounded-full shadow-xl"
    >
      <div className={`w-2 h-2 rounded-full ${color} animate-pulse`} />
      <span className="text-cv-sub text-xs font-mono">{label}</span>
      <span className="text-cv-text text-xs font-semibold">{value}</span>
    </motion.div>
  );
}

/* ── Real Video Demo ──────────────────────────────────────── */
function RealVideoDemo() {
  const [active, setActive] = useState(0);
  const [videoError, setVideoError] = useState(false);
  const [liveStats, setLiveStats] = useState({ tin: 24, tout: 18, occ: 6, fps: 28.4, queue: 4, alert: false });
  const [clock, setClock] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);

  // When tab changes, reload the video source instead of remounting
  useEffect(() => {
    setVideoError(false);
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {/* autoplay blocked — user will click play */});
    }
  }, [active]);

  useEffect(() => {
    const iv = setInterval(() => {
      setLiveStats(p => {
        const ni = p.tin + (Math.random() > 0.65 ? 1 : 0);
        const no = p.tout + (Math.random() > 0.8 ? 1 : 0);
        const q  = Math.floor(Math.random() * 9);
        return { tin: ni, tout: no, occ: Math.max(0, ni - no), fps: 24 + Math.random() * 9, queue: q, alert: q >= 6 };
      });
    }, 1800);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    const updateClock = () => setClock(new Date().toLocaleTimeString('fr-FR'));
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const scenarios = [
    { label: 'Commerce', icon: Store, video: '/demo-retail.mp4' },
    { label: 'Événement', icon: Ticket, video: '/demo-event.mp4' },
    { label: 'Couloir', icon: Users, video: '/demo-corridor.mp4' },
  ];

  return (
    <section id="demo" className="py-28 px-6 max-w-7xl mx-auto">
      <motion.div
        initial={false} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} transition={{ duration: 0.7 }}
        className="text-center mb-14"
      >
        <div className="inline-flex items-center gap-2 bg-cv-card border border-cv-border px-4 py-2 rounded-full mb-6">
          <div className="w-2 h-2 bg-cv-green rounded-full animate-pulse" />
          <span className="text-cv-sub text-xs font-mono tracking-widest">APERÇU DU SYSTÈME EN DIRECT</span>
        </div>
        <h2 className="font-display text-5xl md:text-6xl text-cv-text mb-5">Des résultats concrets. En vidéo.</h2>
        <p className="text-cv-sub text-lg max-w-2xl mx-auto leading-relaxed">
          Découvrez une vidéo réellement annotée : détections, suivi des personnes,
          zones, lignes de comptage et alertes en direct sur des images de surveillance.
        </p>
      </motion.div>

      {/* Tabs */}
      <div className="flex justify-center gap-3 mb-8 flex-wrap">
        {scenarios.map(({ label, icon: Icon }, i) => (
          <motion.button key={label} onClick={() => setActive(i)}
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              active === i
                ? 'bg-cv-accent text-cv-black shadow-lg shadow-cv-accent/25'
                : 'bg-cv-card border border-cv-border text-cv-sub hover:text-cv-text'
            }`}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
          </motion.button>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6 items-start">
        {/* Video — 3 cols */}
        <motion.div
          initial={false} whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }} className="lg:col-span-3"
        >
          <div className="relative rounded-2xl overflow-hidden border border-cv-border bg-black scanlines">
            {/*
              ════════════════════════════════════════════
              HOW TO ADD YOUR REAL ANNOTATED VIDEO:
              ════════════════════════════════════════════
              1. Run the Colab pipeline on your video
              2. Download the annotated output MP4
              3. Copy/paste it into:
                 crowdvision/frontend/public/demo-retail.mp4
              4. For 3 tabs, add 3 videos:
                 public/demo-retail.mp4
                 public/demo-event.mp4
                 public/demo-corridor.mp4
              If you only have 1 video, use same file for all.
              ════════════════════════════════════════════
            */}
            {/* ── VIDEO PLAYER ──────────────────────────────────────────
                File must be at: crowdvision/frontend/public/demo-event.mp4
                (and demo-retail.mp4, demo-corridor.mp4 for the other tabs)
                ──────────────────────────────────────────────────────── */}
            {!videoError ? (
              <video
                ref={videoRef}
                src={scenarios[active].video}
                loop
                muted
                playsInline
                controls
                className="w-full object-cover"
                style={{ aspectRatio: '16/9', display: 'block' }}
                onError={() => setVideoError(true)}
                onLoadedData={() => setVideoError(false)}
              />
            ) : (
              /* Fallback: video file missing from /public/ */
              <div className="flex flex-col items-center justify-center bg-cv-surface"
                style={{ aspectRatio: '16/9' }}>
                <Camera size={36} className="text-cv-accent/40 mb-3" />
                <p className="text-cv-sub text-sm font-semibold mb-1">Vidéo introuvable</p>
                <p className="text-cv-sub text-xs text-center px-8 font-mono mb-2">
                  Placez la vidéo annotée dans ce dossier :
                </p>
                <code className="text-cv-accent text-xs bg-cv-card px-3 py-1.5 rounded-lg">
                  frontend/public/{scenarios[active].video.replace('/', '')}
                </code>
              </div>
            )}

            {/* Overlay UI — appears on top of video */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Top-left cam info */}
              <div className="absolute top-3 left-3 bg-black/75 backdrop-blur-sm rounded-lg px-3 py-2">
                <p className="text-cv-green font-mono text-[11px]">
                  CAM-0{active + 1}  {scenarios[active].label.toLocaleUpperCase('fr-FR')}
                </p>
                <p className="text-cv-sub font-mono text-[10px]">
                  {clock}  |  Images/s : {liveStats.fps.toFixed(1)}
                </p>
              </div>

              {/* Top-right counters */}
              <div className="absolute top-3 right-3 bg-black/75 backdrop-blur-sm rounded-lg px-3 py-2 text-right">
                <p className="text-cv-green font-mono text-[11px]">ENTRÉES : {liveStats.tin}</p>
                <p className="text-blue-400 font-mono text-[10px]">SORTIES : {liveStats.tout}</p>
                <p className={`font-mono text-[10px] ${liveStats.occ >= 8 ? 'text-cv-red' : 'text-cv-text'}`}>
                  PRÉSENTS : {liveStats.occ}
                </p>
              </div>

              {/* REC blink */}
              <div className="absolute top-3 right-32 flex items-center gap-1">
                <div className="w-2 h-2 bg-cv-red rounded-full animate-pulse" />
                <span className="text-cv-red font-mono text-[10px]">ENR.</span>
              </div>

              {/* Alert banner */}
              <AnimatePresence>
                {liveStats.alert && (
                  <motion.div
                    initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }}
                    className="absolute top-14 left-1/2 -translate-x-1/2 bg-cv-red/90 text-white font-mono text-[11px] px-4 py-1.5 rounded-lg whitespace-nowrap"
                  >
                    <><AlertTriangle size={13} className="inline mr-1.5" />File d’attente saturée — {liveStats.queue} personnes</>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Bottom zone label */}
              <div className="absolute bottom-3 left-3 bg-cv-surface/90 border border-cv-accent/35 rounded-lg px-3 py-1.5">
                <p className="text-cv-accent font-mono text-[10px]">[ FILE D’ATTENTE ] {liveStats.queue} personnes</p>
              </div>

              {/* Scan line */}
              <div className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-cv-accent/30 to-transparent"
                style={{ animation: 'scan 5s linear infinite' }} />
            </div>
          </div>

          {/* Caption + CTA */}
          <div className="mt-4 flex items-center justify-between">
            <div>
              <p className="text-cv-text font-medium text-sm">{scenarios[active].label} — vidéo annotée</p>
              <p className="text-cv-sub text-xs font-mono mt-0.5">
                Détection YOLOv8n · suivi ByteTrack · zones · ligne de comptage
              </p>
            </div>
            <Link href="/dashboard">
              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 bg-cv-accent hover:bg-cv-accentL text-cv-black text-xs font-semibold px-4 py-2 rounded-xl transition-colors">
                <Play size={12} fill="currentColor" /> Analyser votre vidéo
              </motion.button>
            </Link>
          </div>
        </motion.div>

        {/* Live analytics */}
        <motion.div
          initial={false} whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }} transition={{ delay: 0.1 }}
          className="lg:col-span-2 grid grid-cols-2 content-start gap-3"
        >
          <div className="col-span-2 flex items-center justify-between px-1 pb-1">
            <div>
              <p className="text-cv-text text-sm font-semibold">Indicateurs en direct</p>
              <p className="mt-1 text-[10px] font-mono tracking-wider text-cv-sub">SUIVI DE FRÉQUENTATION</p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-cv-green/25 bg-cv-green/10 px-2.5 py-1 text-[10px] font-mono text-cv-green">
              <span className="h-1.5 w-1.5 rounded-full bg-cv-green animate-pulse" />
              EN DIRECT
            </span>
          </div>

          {[
            { label: 'Entrées', icon: LogIn, value: liveStats.tin, color: 'text-cv-green', iconBg: 'bg-cv-green/10' },
            { label: 'Sorties', icon: LogOut, value: liveStats.tout, color: 'text-cv-cyan', iconBg: 'bg-cv-cyan/10' },
            { label: 'Présents', icon: Users, value: liveStats.occ, color: liveStats.occ >= 8 ? 'text-cv-red' : 'text-cv-amber', iconBg: liveStats.occ >= 8 ? 'bg-cv-red/10' : 'bg-cv-amber/10' },
            { label: 'File d’attente', icon: Clock, value: liveStats.queue, color: 'text-cv-accent', iconBg: 'bg-cv-accent/10' },
          ].map(({ label, icon: Icon, value, color, iconBg }) => (
            <div key={label} className="group rounded-xl border border-cv-border/80 bg-cv-card/80 p-4 transition-colors hover:border-cv-accent/35">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[10px] font-mono tracking-wider text-cv-sub">{label}</span>
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconBg} ${color}`}>
                  <Icon size={15} aria-hidden="true" />
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <motion.span key={value} initial={false} animate={{ y: 0, opacity: 1 }}
                  className={`font-display text-3xl font-semibold tabular-nums ${color}`}>{value}</motion.span>
                <span className="text-[10px] text-cv-sub">personnes</span>
              </div>
            </div>
          ))}

          {/* Recent alerts */}
          <div className="col-span-2 rounded-xl border border-cv-border/80 bg-cv-card/80 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell size={14} className="text-cv-amber" />
                <span className="text-[10px] font-mono tracking-wider text-cv-sub">ALERTES RÉCENTES</span>
              </div>
              <span className="rounded-md border border-cv-border px-2 py-1 text-[9px] font-mono text-cv-sub">3 ÉVÉNEMENTS</span>
            </div>
            {[
              { t: '09:14:22', msg: 'File saturée — 7/6', lvl: 'AVERT.' },
              { t: '09:12:08', msg: 'Afflux rapide — 3,1/s', lvl: 'AVERT.' },
              { t: '09:08:51', msg: 'Surfréquentation — 11/10', lvl: 'CRIT.' },
            ].map((a, i) => (
              <div key={i} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 border-t border-cv-border/50 py-2 first:border-0 first:pt-0 last:pb-0">
                <span className={`rounded-md px-2 py-1 text-[9px] font-mono font-bold ${a.lvl === 'CRIT.' ? 'bg-cv-red/10 text-cv-red' : 'bg-cv-amber/10 text-cv-amber'}`}>{a.lvl}</span>
                <span className="min-w-0 truncate text-xs text-cv-text">{a.msg}</span>
                <span className="text-[10px] font-mono tabular-nums text-cv-sub">{a.t}</span>
              </div>
            ))}
          </div>

          {/* FPS bar */}
          <div className="col-span-2 rounded-xl border border-cv-border/80 bg-cv-card/80 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono tracking-wider text-cv-sub">VITESSE D’ANALYSE</p>
                <p className="mt-1 text-[10px] text-cv-sub">GPU T4 · YOLOv8n · image 640 px</p>
              </div>
              <p className="font-display text-xl font-semibold tabular-nums text-cv-cyan">
                {liveStats.fps.toFixed(1)} <span className="text-[10px] font-mono font-normal">img/s</span>
              </p>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-cv-border">
              <motion.div className="h-full bg-gradient-to-r from-cv-accent to-cv-green rounded-full"
                animate={{ width: `${Math.min((liveStats.fps / 35) * 100, 100)}%` }} transition={{ duration: 0.5 }} />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ── Feature grid ─────────────────────────────────────────── */
function Features() {
  const items = [
    { icon: Activity,  title: 'Suivi ByteTrack', desc: 'Un identifiant stable par personne, image après image, pour éviter les doubles comptages.', tag: 'SUIVI', g: 'from-lime-800 to-lime-500' },
    { icon: MapPin,    title: 'Comptage par zone', desc: 'Définissez des zones de forme libre et suivez leur fréquentation en temps réel.', tag: 'ZONES', g: 'from-amber-800 to-yellow-500' },
    { icon: Clock,     title: 'Temps de présence', desc: 'Mesurez le temps passé dans une file et suivez son évolution en direct.', tag: 'MESURE', g: 'from-yellow-800 to-amber-500' },
    { icon: Shield,    title: 'Alertes intelligentes', desc: 'Déclenchez une alerte uniquement si un seuil est dépassé pendant une durée définie.', tag: 'ALERTES', g: 'from-green-800 to-lime-600' },
    { icon: Cpu,       title: 'Exécution en périphérie', desc: 'Export ONNX et comparaison des performances sur différents appareils.', tag: 'ONNX', g: 'from-emerald-800 to-green-500' },
    { icon: BarChart3, title: 'Rapports détaillés', desc: 'Tableau de bord, carte de fréquentation, journaux CSV et indicateurs d’évaluation.', tag: 'DONNÉES', g: 'from-lime-900 to-amber-600' },
  ];
  return (
    <section id="features" className="py-24 px-6 max-w-6xl mx-auto">
      <motion.div initial={false} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} className="text-center mb-14">
        <div className="inline-flex items-center gap-2 bg-cv-card border border-cv-border px-4 py-2 rounded-full mb-5">
          <Star size={12} className="text-cv-amber" />
          <span className="text-cv-sub text-xs font-mono tracking-widest">UNE APPROCHE COMPLÈTE</span>
        </div>
        <h2 className="font-display text-5xl text-cv-text mb-4">Bien plus qu’un simple comptage</h2>
        <p className="text-cv-sub max-w-xl mx-auto">
          Des outils conçus pour analyser les flux, comprendre la fréquentation et agir au bon moment.
        </p>
      </motion.div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((f, i) => (
          <motion.div key={f.title}
            initial={false} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: i * 0.08 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="group glow-border bg-cv-card rounded-2xl p-6 cursor-default relative overflow-hidden"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${f.g} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
            <div className="flex items-start justify-between mb-4">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.g} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                <f.icon size={20} className="text-white" />
              </div>
              <span className="text-[10px] font-mono font-bold text-cv-sub bg-cv-border px-2 py-1 rounded-md">{f.tag}</span>
            </div>
            <h3 className="font-display text-xl text-cv-text mb-2">{f.title}</h3>
            <p className="text-cv-sub text-sm leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ── Outputs showcase ─────────────────────────────────────── */
function Outputs() {
  const items = [
    { icon: Film, t: 'Vidéo annotée (MP4)', d: 'Détections, identifiants de suivi, zones et alertes intégrés.' },
    { icon: MapPin, t: 'Carte de fréquentation (PNG)', d: 'Visualisez les zones les plus fréquentées.' },
    { icon: BarChart3, t: 'Tableau de bord analytique', d: 'Flux entrants et sortants, fréquentation, zones et alertes.' },
    { icon: Cpu, t: 'Comparatif ONNX', d: 'Comparez les performances selon la plateforme utilisée.' },
    { icon: FileText, t: 'Journaux CSV', d: 'Données par image, passages, temps de présence et alertes.' },
    { icon: Download, t: 'Archive complète', d: 'Retrouvez tous les résultats dans un fichier ZIP.' },
  ];
  return (
    <section className="py-24 px-6 max-w-6xl mx-auto">
      <motion.div initial={false} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} className="text-center mb-14">
        <div className="inline-flex items-center gap-2 bg-cv-card border border-cv-border px-4 py-2 rounded-full mb-5">
          <Download size={12} className="text-cv-cyan" />
          <span className="text-cv-sub text-xs font-mono tracking-widest">VOS LIVRABLES</span>
        </div>
        <h2 className="font-display text-5xl text-cv-text mb-4">Tous vos résultats, réunis.</h2>
        <p className="text-cv-sub max-w-xl mx-auto">Importez une vidéo et récupérez automatiquement vos rapports d’analyse.</p>
      </motion.div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(({ icon: Icon, t, d }, i) => (
          <motion.div key={t}
            initial={false} whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }} transition={{ delay: i * 0.07 }}
            className="glow-border bg-cv-card rounded-xl p-5 flex gap-4 hover:border-cv-accent/40 transition-colors duration-200"
          >
            <span className="w-10 h-10 shrink-0 rounded-xl bg-cv-accent/10 border border-cv-accent/20 flex items-center justify-center">
              <Icon size={18} className="text-cv-accent" />
            </span>
            <div>
              <p className="text-cv-text font-semibold text-sm mb-1">{t}</p>
              <p className="text-cv-sub text-xs leading-relaxed">{d}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ── Industries ───────────────────────────────────────────── */
function Industries() {
  const list = [
    { icon: Store, n: 'Commerce', co: 'Shoppers Stop · DMart',
      u: 'Files d’attente aux caisses, fréquentation horaire et zones de passage.',
      s: '31 370 ₹ contre 180 000 ₹ par an et par caméra (offre commerciale).' },
    { icon: Ticket, n: 'Événementiel', co: 'BookMyShow',
      u: 'Affluence aux entrées, densité de foule et comptage multi-caméras.',
      s: 'Suivi des seuils de sécurité sans équipe dédiée.' },
    { icon: HeartPulse, n: 'Santé', co: 'Eka Care',
      u: 'Temps d’attente, fréquentation des espaces de consultation et alertes.',
      s: 'Temps d’attente moyen actualisé en direct.' },
  ];
  return (
    <section id="industries" className="py-24 px-6 max-w-6xl mx-auto">
      <motion.div initial={false} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} className="text-center mb-14">
        <h2 className="font-display text-5xl text-cv-text mb-4">Trois secteurs. Une même solution.</h2>
        <p className="text-cv-sub max-w-xl mx-auto">Adaptez les seuils à votre activité, sans changer le fonctionnement de l’analyse.</p>
      </motion.div>
      <div className="grid md:grid-cols-3 gap-6">
        {list.map(({ icon: Icon, ...ind }, i) => (
          <motion.div key={ind.n}
            initial={false} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className="glow-border bg-cv-card rounded-2xl p-7"
          >
            <div className="w-12 h-12 rounded-xl bg-cv-accent/10 border border-cv-accent/20 flex items-center justify-center mb-4">
              <Icon size={22} className="text-cv-accent" />
            </div>
            <h3 className="font-display text-2xl text-cv-text mb-1">{ind.n}</h3>
            <p className="text-cv-accent text-xs font-mono mb-4">{ind.co}</p>
            <p className="text-cv-sub text-sm leading-relaxed mb-4">{ind.u}</p>
            <div className="bg-cv-surface border border-cv-border rounded-lg px-3 py-2">
              <p className="text-cv-green text-xs font-mono">{ind.s}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ── CTA ──────────────────────────────────────────────────── */
function CTA() {
  return (
    <section className="py-24 px-6">
      <motion.div initial={false} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} className="max-w-3xl mx-auto text-center">
        <div className="glow-border bg-cv-card rounded-3xl p-12 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-cv-accent/8 via-transparent to-cv-amber/6" />
          <div className="relative">
            <h2 className="font-display text-5xl text-cv-text mb-5">Prêt à mieux comprendre vos flux ?</h2>
            <p className="text-cv-sub text-lg mb-8 leading-relaxed">
              Importez votre vidéo et obtenez une vidéo annotée, une carte et des rapports détaillés.
            </p>
            <Link href="/dashboard">
              <motion.button
                whileHover={{ scale: 1.04, boxShadow: '0 0 40px rgba(182,206,58,0.28)' }}
                whileTap={{ scale: 0.97 }}
                className="bg-cv-accent hover:bg-cv-accentL text-cv-black font-semibold px-10 py-5 rounded-2xl text-lg inline-flex items-center gap-3 transition-colors"
              >
                <Play size={20} fill="currentColor" /> Lancer une analyse
              </motion.button>
            </Link>
            <div className="flex items-center justify-center gap-6 mt-8 flex-wrap">
              {['Sans inscription', 'Fonctionne sur processeur', 'Tous les résultats téléchargeables'].map(t => (
                <div key={t} className="flex items-center gap-1.5 text-cv-sub text-sm">
                  <Check size={14} className="text-cv-green" /><span>{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* ── Main ─────────────────────────────────────────────────── */
export default function HomePage() {
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const heroY       = useTransform(scrollY, [0, 500], [0, -100]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);
  useEffect(() => scrollY.on('change', v => setScrolled(v > 30)), [scrollY]);

  return (
    <main className="home-shell noise mesh-bg min-h-screen overflow-x-hidden">
      {/* Nav */}
      <motion.nav initial={false} animate={{ y: 0, opacity: 1 }}
        className={`fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between transition-all duration-300 ${
          scrolled ? 'bg-cv-surface/90 backdrop-blur-xl border-b border-cv-border' : ''
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-cv-accent rounded-lg flex items-center justify-center">
            <Eye size={15} className="text-cv-black" />
          </div>
          <span className="font-display text-xl text-cv-text">DeltaVision</span>
          <span className="hidden md:block text-[10px] font-mono text-cv-sub bg-cv-card border border-cv-border px-2 py-0.5 rounded-md ml-1">Équipe de Joseph</span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          {[['Démonstration','#demo'],['Fonctionnalités','#features'],['Secteurs','#industries']].map(([l,h])=>(
            <a key={l} href={h} className="text-cv-sub hover:text-cv-text text-sm transition-colors">{l}</a>
          ))}
        </div>
        <Link href="/dashboard">
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            className="bg-cv-accent hover:bg-cv-accentL text-cv-black text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2">
            Analyser une vidéo <ArrowRight size={14} />
          </motion.button>
        </Link>
      </motion.nav>

      {/* Hero */}
      <motion.section style={{ opacity: heroOpacity, y: heroY }}
        className="hero-stage relative pt-36 pb-10 px-6 flex flex-col items-center text-center min-h-screen justify-center"
      >
        <motion.div initial={false} animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-2 bg-cv-card border border-cv-border px-4 py-2 rounded-full mb-8">
          <div className="w-2 h-2 bg-cv-green rounded-full animate-pulse" />
          <span className="text-cv-sub text-xs font-mono tracking-widest">YOLOv8n + ByteTrack · Modèle COCO · Compatible périphérie</span>
        </motion.div>

        <motion.h1 initial={false} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="font-ethnocentric uppercase tracking-[0.035em] text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-cv-text max-w-5xl leading-[1.12] mb-6"
        >
          Comprenez les{' '}
          <span className="relative">
            <span className="font-xirod bg-gradient-to-r from-cv-accent via-cv-amber to-cv-green bg-clip-text text-[0.82em] text-transparent">flux.</span>
          </span>
          <br />Optimisez les files.
        </motion.h1>

        <motion.p initial={false} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-cv-sub text-xl max-w-2xl leading-relaxed mb-12"
        >
          Importez une vidéo de surveillance et obtenez le comptage des personnes,
          l’analyse des files d’attente, les temps de présence et les alertes d’affluence.
        </motion.p>

        <motion.div initial={false} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center gap-4 mb-16"
        >
          <Link href="/dashboard">
            <motion.button whileHover={{ scale: 1.04, boxShadow: '0 0 40px rgba(182,206,58,0.3)' }}
              whileTap={{ scale: 0.97 }}
              className="bg-cv-accent hover:bg-cv-accentL text-cv-black font-semibold px-10 py-5 rounded-2xl text-lg transition-all flex items-center gap-3">
              <Play size={20} fill="currentColor" /> Analyser votre vidéo
            </motion.button>
          </Link>
          <a href="#demo">
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              className="glow-border bg-cv-card text-cv-text font-semibold px-10 py-5 rounded-2xl text-lg flex items-center gap-3">
              <Eye size={20} /> Voir la démonstration
            </motion.button>
          </a>
        </motion.div>

        <motion.div initial={false} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-16"
        >
          {[
            { label: 'Précision de détection', to: 94, suffix: '%' },
            { label: 'Images/s sur GPU',       to: 100, suffix: '+' },
            { label: 'Types d’alerte',         to: 4, suffix: '' },
            { label: 'Fichiers exportés',       to: 7, suffix: '' },
          ].map(({ label, to, suffix }) => (
            <div key={label} className="text-center">
              <p className="font-display text-5xl text-cv-text mb-2">
                <Counter to={to} suffix={suffix} />
              </p>
              <p className="text-cv-sub text-sm font-mono">{label}</p>
            </div>
          ))}
        </motion.div>

        {/* Floating pills */}
        <div className="absolute left-8 top-1/2 hidden xl:flex flex-col gap-3">
          <StatPill label="DÉTECTÉES" value="8 personnes" color="bg-cv-green" delay={0.8} />
          <StatPill label="ATTENTE MOY." value="42,1 s" color="bg-cv-amber" delay={1.0} />
        </div>
        <div className="absolute right-8 top-1/2 hidden xl:flex flex-col gap-3">
          <StatPill label="FLUX ENTRANT" value="2,3/s" color="bg-cv-cyan" delay={0.9} />
          <StatPill label="ALERTES" value="3 aujourd’hui" color="bg-cv-red" delay={1.1} />
        </div>

        <motion.a href="#demo" animate={{ y: [0,8,0] }} transition={{ repeat: Infinity, duration: 2 }}>
          <ChevronDown size={28} className="text-cv-sub" />
        </motion.a>
      </motion.section>

      <RealVideoDemo />
      <Features />
      <Outputs />
      <Industries />
      <CTA />

      <footer className="border-t border-cv-border py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-cv-accent rounded-lg flex items-center justify-center">
              <Eye size={13} className="text-cv-black" />
            </div>
            <span className="font-display text-lg text-cv-text">DeltaVision</span>
          </div>
          <p className="text-cv-sub text-sm text-center">Équipe de Joseph · Data Science &amp; IA · Polytechnique Sousse</p>
          <p className="text-cv-muted text-xs font-mono">YOLOv8 · ByteTrack · FastAPI · Next.js</p>
        </div>
      </footer>
    </main>
  );
}
