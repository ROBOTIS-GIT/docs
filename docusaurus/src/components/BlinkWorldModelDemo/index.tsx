import React, {useCallback, useEffect, useRef, useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import MovinCredit from '../MovinCredit';
import forecast from './forecast-error.json';
import styles from './styles.module.css';

/** Video time 0 = simulation time SIM_T0; the clips play at half speed. */
const SIM_T0 = 3.6;
const SIM_T1 = 6.8;
const SPEED = 0.5;
const DURATION = (SIM_T1 - SIM_T0) / SPEED;

type ModeId = 'on' | 'off' | 'slip';
const MODES: {id: ModeId; label: string; cue?: string; title: string; body: string}[] = [
  {
    id: 'on',
    label: 'Policy on',
    title: 'K1 lands the jump.',
    body: 'Every 20 ms the world model imagines the next 0.64 s from the current state. The ghosts and trails show that forecast.',
  },
  {
    id: 'off',
    label: 'Policy off',
    cue: 'Policy off',
    title: 'Control stops at take-off.',
    body: 'K1 falls, and the model forecasts the fall. Once K1 is on the ground, outside anything it saw in training, the forecast drifts.',
  },
  {
    id: 'slip',
    label: 'Slippery floor',
    cue: 'Friction 0.3',
    title: 'The floor loses grip at take-off.',
    body: 'The model is given the new friction. Watch the feet as K1 lands, stumbles and catches itself.',
  },
];

const errorSeries = forecast as Record<ModeId, {err: number[]; event: number | null}>;
const toSim = (videoTime: number) => SIM_T0 + videoTime * SPEED;
const toPct = (sim: number) => ((sim - SIM_T0) / (SIM_T1 - SIM_T0)) * 100;

/** Log-scale sparkline of the pelvis forecast error at +0.64 s (1 cm .. 400 cm). */
function errorPath(err: number[], w: number, h: number) {
  const y = (cm: number) => h - (Math.log10(Math.max(cm, 1)) / Math.log10(400)) * h;
  return err.map((cm, i) => `${i ? 'L' : 'M'}${((i / (err.length - 1)) * w).toFixed(1)},${y(cm).toFixed(1)}`).join('');
}

export default function BlinkWorldModelDemo() {
  const base = useBaseUrl('/assets/aisapiens/k1/blink-jump02/');
  const [mode, setMode] = useState<ModeId>('on');
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scrub = useRef<HTMLInputElement>(null);
  const timeOut = useRef<HTMLOutputElement>(null);
  const errOut = useRef<HTMLOutputElement>(null);
  const cursor = useRef<SVGLineElement>(null);
  const userPaused = useRef(false);
  const visible = useRef(false);
  const dragging = useRef(false);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const sync = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (visible.current && !document.hidden && !userPaused.current && !dragging.current) void v.play().catch(() => {});
    else v.pause();
  }, []);

  // Frame-accurate readouts without React re-renders.
  useEffect(() => {
    let raf = 0;
    const paint = () => {
      const v = video.current;
      if (v && scrub.current && timeOut.current && errOut.current) {
        const t = dragging.current ? Number(scrub.current.value) : v.currentTime;
        if (!dragging.current) scrub.current.value = String(t);
        const sim = toSim(t);
        const pct = Math.min(100, (t / DURATION) * 100);
        stage.current?.style.setProperty('--played', `${pct}%`);
        cursor.current?.setAttribute('x1', String(pct * 3));
        cursor.current?.setAttribute('x2', String(pct * 3));
        const s = errorSeries[modeRef.current];
        const cm = s.err[Math.min(s.err.length - 1, Math.round((sim - SIM_T0) / 0.02))];
        timeOut.current.textContent = `${sim.toFixed(2)} s`;
        errOut.current.textContent = cm < 100 ? `${cm.toFixed(1)} cm` : `${(cm / 100).toFixed(2)} m`;
        stage.current?.toggleAttribute('data-after', s.event !== null && sim >= s.event);
      }
      raf = requestAnimationFrame(paint);
    };
    raf = requestAnimationFrame(paint);
    userPaused.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.intersectionRatio >= 0.4;
      sync();
    }, {threshold: [0, 0.4]});
    if (stage.current) io.observe(stage.current);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [sync]);

  // All three experiments are tiles of one video (2x2 atlas, fourth tile empty): switching a mode only moves
  // the visible tile, so playback continues without reloading.
  function select(id: ModeId) {
    setMode(id);
  }

  function toggle() {
    const v = video.current;
    if (!v) return;
    userPaused.current = !v.paused;
    if (userPaused.current) v.pause();
    else void v.play().catch(() => {});
  }

  function seek(t: number) {
    const v = video.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(DURATION, t));
  }

  const current = MODES.find(m => m.id === mode)!;
  const event = errorSeries[mode].event;

  return (
    <section className={styles.demo} aria-label="K1 Jump 02 with world-model forecast">
      <div ref={stage} className={styles.stage}>
        <div className={styles.viewport} data-mode={mode}>
          <video
            ref={video}
            muted
            playsInline
            preload="metadata"
            poster={`${base}atlas-poster.webp`}
            aria-label={`${current.label}: simulated K1 and the world model's forecast`}
            onLoadedData={() => setFailed(false)}
            onLoadedMetadata={sync}
            onEnded={e => {
              e.currentTarget.currentTime = 0;
              sync();
            }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          >
            <source media="(max-width: 1024px), (pointer: coarse)" src={`${base}atlas-phone.mp4`} type="video/mp4" />
            <source src={`${base}atlas.webm`} type="video/webm" />
            <source src={`${base}atlas-phone.mp4`} type="video/mp4" onError={() => setFailed(true)} />
          </video>

          <div className={styles.legend} aria-hidden="true">
            <span className={styles.now}>Simulator · now</span>
            <span className={styles.future}>
              World model
              <i className={styles.ramp} />
              <small>+0.08</small><small>+0.64 s</small>
            </span>
          </div>
          <span className={styles.badge} aria-hidden="true">0.5× speed</span>

          <div className={styles.readout} aria-live="off">
            <div><span>Sim time</span><output ref={timeOut}>3.60 s</output></div>
            <div>
              <span>Forecast error at +0.64 s</span>
              <output ref={errOut}>–</output>
              <svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true">
                <path d={errorPath(errorSeries[mode].err, 300, 40)} />
                <line ref={cursor} x1="0" x2="0" y1="0" y2="40" />
              </svg>
            </div>
          </div>
        </div>

        {failed && (
          <p role="alert" className={styles.alert}>
            The video could not load. <a href={`${base}atlas-phone.mp4`}>Open the recording</a>.
          </p>
        )}

        <div className={styles.controls}>
          <div className={styles.modes} role="radiogroup" aria-label="Experiment">
            {MODES.map(m => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={mode === m.id}
                data-mode={m.id}
                onClick={() => select(m.id)}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className={styles.caption}>
            <strong>{current.title}</strong> {current.body}
          </p>

          <div className={styles.transport}>
            <button type="button" className={styles.play} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} />
            <div className={styles.timeline}>
              <div className={styles.rail}>
                <div className={styles.track} aria-hidden="true">
                  {[4.72, 4.9, 5.1].map((t, i) => (
                    <span key={t} className={styles.phase} style={{left: `${toPct(t)}%`}}>
                      {['take-off', 'apex', 'landing'][i]}
                    </span>
                  ))}
                  {event !== null && (
                    <span className={styles.event} data-mode={mode} style={{left: `${toPct(event)}%`}}>
                      {current.cue}
                    </span>
                  )}
                </div>
                <input
                  ref={scrub}
                  type="range"
                  min="0"
                  max={DURATION}
                  step="0.02"
                  defaultValue="0"
                  aria-label="Playback position"
                  onPointerDown={e => {
                    dragging.current = true;
                    video.current?.pause();
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onLostPointerCapture={() => {
                    dragging.current = false;
                    sync();
                  }}
                  onInput={e => seek(Number(e.currentTarget.value))}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className={styles.source}>
        BlinkMimic policy on K1 Rev.2, simulated in MuJoCo. Forecasts come from the policy&apos;s own world model,
        rolled out with the policy for 32 steps.
      </p>
      <MovinCredit />
    </section>
  );
}
