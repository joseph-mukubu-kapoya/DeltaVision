'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Mail, Eye, EyeOff, CheckCircle2, AlertTriangle, X, ExternalLink, Loader2 } from 'lucide-react';
import clsx from 'clsx';

export interface AlertConfig {
  email_enabled: boolean;
  email_from: string;
  email_password: string;
  email_to: string;
  sustained_sec: number;
}

interface Props {
  config: AlertConfig;
  onChange: (cfg: AlertConfig) => void;
  onClose: () => void;
}

export function AlertSettings({ config, onChange, onClose }: Props) {
  const [showPass, setShowPass]   = useState(false);
  const [testing, setTesting]     = useState(false);
  const [testResult, setTestResult] = useState<'ok' | 'fail' | null>(null);

  const update = (k: keyof AlertConfig, v: string | boolean | number) =>
    onChange({ ...config, [k]: v });

  const testEmail = async () => {
    if (!config.email_from || !config.email_password || !config.email_to) return;
    setTesting(true);
    setTestResult(null);
    try {
      const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:8000';
      const res = await fetch(`${BACKEND}/api/test-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email_from:     config.email_from,
          email_password: config.email_password,
          email_to:       config.email_to,
        }),
      });
      setTestResult(res.ok ? 'ok' : 'fail');
    } catch {
      setTestResult('fail');
    } finally {
      setTesting(false);
    }
  };

  const allFilled = config.email_from && config.email_password && config.email_to;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="glow-border bg-cv-card rounded-2xl p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell size={15} className="text-cv-accent" />
          <span className="font-semibold text-cv-text text-sm">Paramètres des alertes e-mail</span>
        </div>
        <button onClick={onClose} className="text-cv-sub hover:text-cv-text transition-colors">
          <X size={15} />
        </button>
      </div>

      {/* Enable toggle */}
      <div className="flex items-center justify-between bg-cv-surface border border-cv-border rounded-xl px-4 py-3">
        <div>
          <p className="text-cv-text text-sm font-medium">Activer les alertes par e-mail</p>
          <p className="text-cv-sub text-xs mt-0.5">
            {config.sustained_sec === 0 ? 'Envoi immédiat dès le dépassement du seuil' : `Envoi après ${config.sustained_sec} s de surfréquentation continue`}
          </p>
        </div>
        <button
          onClick={() => update('email_enabled', !config.email_enabled)}
          aria-label="Activer ou désactiver les alertes par e-mail"
          aria-pressed={config.email_enabled}
          className={clsx(
            'w-11 h-6 rounded-full transition-colors duration-200 relative flex-shrink-0',
            config.email_enabled ? 'bg-cv-accent' : 'bg-cv-border'
          )}
        >
          <span className={clsx(
            'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200',
            config.email_enabled ? 'left-5.5' : 'left-0.5'
          )} style={{ left: config.email_enabled ? '22px' : '2px' }} />
        </button>
      </div>

      {/* Sustained alert duration */}
      <div className="bg-cv-surface border border-cv-border rounded-xl px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-cv-text text-sm font-medium">Délai avant l’envoi d’une alerte</p>
            <p className="text-cv-sub text-xs mt-0.5">
              {config.sustained_sec === 0
                ? 'Envoi immédiat dès la première détection'
                : `Envoi après ${config.sustained_sec} s de surfréquentation continue`}
            </p>
          </div>
          <span className="text-cv-accent font-mono font-bold text-lg min-w-[48px] text-right">
            {config.sustained_sec}s
          </span>
        </div>

        {/* Quick select buttons */}
        <div className="flex gap-2 mb-3 flex-wrap">
          {[0, 10, 15, 20, 30, 45, 60].map(sec => (
            <button
              key={sec}
              onClick={() => update('sustained_sec', sec)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                config.sustained_sec === sec
                  ? 'bg-cv-accent text-cv-black'
                  : 'bg-cv-card border border-cv-border text-cv-sub hover:text-cv-text hover:border-cv-accent/40'
              }`}
            >
              {sec === 0 ? 'Immédiat' : `${sec} s`}
            </button>
          ))}
        </div>

        {/* Fine-tune slider */}
        <input
          type="range"
          min={5} max={120} step={5}
          value={config.sustained_sec}
          onChange={e => update('sustained_sec', parseInt(e.target.value))}
          className="w-full h-1.5 bg-cv-border rounded-full appearance-none cursor-pointer accent-cv-accent"
        />
        <div className="flex justify-between text-[10px] text-cv-sub font-mono mt-1">
          <span>5 s (minimum)</span>
          <span>60 s (1 min)</span>
          <span>120 s (2 min)</span>
        </div>
      </div>

      {/* Gmail App Password guide */}
      <div className="bg-cv-amber/5 border border-cv-amber/20 rounded-xl px-4 py-3">
        <p className="text-cv-amber text-xs font-semibold mb-1">
          Utilisez un mot de passe d’application Gmail, et non votre mot de passe habituel.
        </p>
        <p className="text-cv-sub text-xs leading-relaxed">
          Compte Google → Sécurité → Validation en deux étapes → Mots de passe des applications
        </p>
        <a
          href="https://myaccount.google.com/apppasswords"
          target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-1 text-cv-accent text-xs mt-2 hover:underline"
        >
          <ExternalLink size={11} /> Ouvrir la page des mots de passe d’application
        </a>
      </div>

      {/* Email from */}
      <div>
        <label className="text-cv-sub text-xs font-mono mb-1.5 block">
          ADRESSE GMAIL D’ENVOI
        </label>
        <input
          type="email"
          value={config.email_from}
          onChange={e => update('email_from', e.target.value)}
          placeholder="yourname@gmail.com"
          className="w-full bg-cv-surface border border-cv-border rounded-xl px-4 py-2.5
            text-cv-text text-sm placeholder:text-cv-muted focus:border-cv-accent
            focus:outline-none transition-colors"
        />
      </div>

      {/* App password */}
      <div>
        <label className="text-cv-sub text-xs font-mono mb-1.5 block">
          MOT DE PASSE D’APPLICATION GMAIL (16 caractères)
        </label>
        <div className="relative">
          <input
            type={showPass ? 'text' : 'password'}
            value={config.email_password}
            onChange={e => update('email_password', e.target.value)}
            placeholder="xxxx xxxx xxxx xxxx"
            className="w-full bg-cv-surface border border-cv-border rounded-xl px-4 py-2.5
              text-cv-text text-sm placeholder:text-cv-muted focus:border-cv-accent
              focus:outline-none transition-colors pr-12"
          />
          <button
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-cv-sub hover:text-cv-text transition-colors"
          >
            {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
      </div>

      {/* Alert recipient */}
      <div>
        <label className="text-cv-sub text-xs font-mono mb-1.5 block">
          ADRESSE E-MAIL DU DESTINATAIRE
        </label>
        <input
          type="email"
          value={config.email_to}
          onChange={e => update('email_to', e.target.value)}
          placeholder="manager@company.com"
          className="w-full bg-cv-surface border border-cv-border rounded-xl px-4 py-2.5
            text-cv-text text-sm placeholder:text-cv-muted focus:border-cv-accent
            focus:outline-none transition-colors"
        />
        <p className="text-cv-sub text-[11px] font-mono mt-1">
          Vous pouvez indiquer la même adresse pour recevoir les alertes vous-même.
        </p>
      </div>

      {/* Alert triggers info */}
      <div className="bg-cv-surface border border-cv-border rounded-xl px-4 py-3">
        <p className="text-cv-sub text-xs font-mono mb-2">UNE ALERTE EST ENVOYÉE SI :</p>
        <div className="space-y-1.5">
          {[
            config.sustained_sec === 0
              ? 'La file d’attente dépasse le seuil'
              : `La file d’attente dépasse le seuil pendant ${config.sustained_sec} s`,
            config.sustained_sec === 0
              ? 'La fréquentation de la zone dépasse le seuil'
              : `La fréquentation de la zone dépasse le seuil pendant ${config.sustained_sec} s`,
            'Le flux entrant dépasse 2,5 personnes par seconde',
          ].map(t => (
            <div key={t} className="flex items-start gap-2">
              <Mail size={11} className="text-cv-accent mt-0.5 flex-shrink-0" />
              <span className="text-cv-sub text-xs">{t}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Test + save buttons */}
      <div className="flex gap-3">
        <button
          onClick={testEmail}
          disabled={!allFilled || testing}
          className={clsx(
            'flex-1 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all',
            allFilled && !testing
              ? 'glow-border text-cv-text hover:border-cv-accent/50'
              : 'opacity-40 cursor-not-allowed glow-border text-cv-sub'
          )}
        >
          {testing ? (
            <><Loader2 size={14} className="animate-spin" /> Envoi du test…</>
          ) : (
            <><Mail size={14} /> Envoyer un e-mail de test</>
          )}
        </button>
      </div>

      {/* Test result */}
      <AnimatePresence>
        {testResult && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={clsx(
              'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm',
              testResult === 'ok'
                ? 'bg-cv-green/10 border border-cv-green/30 text-cv-green'
                : 'bg-cv-red/10 border border-cv-red/30 text-cv-red'
            )}
          >
            {testResult === 'ok'
              ? <><CheckCircle2 size={15} /> E-mail de test envoyé. Vérifiez votre boîte de réception.</>
              : <><AlertTriangle size={15} /> Échec de l’envoi. Vérifiez vos identifiants et le mot de passe d’application.</>
            }
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}