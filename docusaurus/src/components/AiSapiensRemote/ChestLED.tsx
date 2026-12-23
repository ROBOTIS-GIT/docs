import React, {useEffect, useRef, useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './ChestLED.module.css';

const restartBoth = 'If E-STOP is active, keep the controller on and follow the emergency stop procedure. Otherwise, turn K1 off before restarting the controller. Turn K1 back on last.';

// K1 Rev. 3 torso_link_mat_17, ai_sapiens@4e5a39a0. The clips use the 14 LED
// values in k1-led-100fps.csv, sampled at 50 fps or 100 fps for 90 ms changes.
// cyclo_firmware@e13a6e2b, products/k1_hat_c5/app/App/Src/services/led_service.c
const patterns = [
  {
    id: 'normal', color: 'Cyan', rhythm: '2 pulses every 2 s', title: 'Normal',
    detail: 'The first pulse is brighter than the second. The light stays dim for 1.3 seconds before the next pair.',
  },
  {
    id: 'waiting', color: 'Orange', rhythm: 'Moves in one direction', title: 'Waiting',
    detail: 'K1 is waiting for a control request. The default timeout is 1 second.',
  },
  {
    id: 'estop', color: 'Red', rhythm: 'Moves in one direction', title: 'Emergency stop',
    detail: 'A physical stop on K1, a controller stop on channel 12 (CH12), or both are active.',
    recommendation: 'Keep K1 and the controller on. Secure K1 to the gantry. With E-STOP active, inspect the shoulders, arms, pelvis, hips, thighs, knees and calves from the front. If you see damage, twisting or misalignment, leave E-STOP active and do not move K1 or restart the services. Actuator power can return immediately when the last stop clears.',
  },
  {
    id: 'dxl', color: 'Blue', rhythm: '3 flashes per second', title: 'DXL link error',
    detail: 'Three DYNAMIXEL (DXL) communication errors occurred within 1 second without recovery.',
  },
  {
    id: 'battery', color: 'Green', rhythm: '0.7 s bright, 0.3 s dim', title: 'Battery fault',
    detail: 'Overcurrent must last 1 second before the LED changes. Other battery faults appear immediately.',
    recommendation: 'If the battery is safe to use, we recommend turning K1 off and back on.',
  },
  {
    id: 'bms', color: 'Green', rhythm: '2 flashes per second', title: 'BMS link error',
    detail: 'K1 cannot reliably read data from the battery management system (BMS).',
    recommendation: 'We recommend turning K1 off and back on.',
  },
  {
    id: 'no_signal', color: 'Magenta', rhythm: '1 flash per second', title: 'No signal',
    detail: 'K1 has waited at least 100 ms for the first signal from the controller.',
    recommendation: restartBoth,
  },
  {
    id: 'lost', color: 'Magenta', rhythm: '2 flashes per second', title: 'Signal lost',
    detail: 'K1 received a signal from the controller earlier. The signal has stopped or become invalid.',
    recommendation: restartBoth,
  },
];

function PatternDetail({detail, recommendation}: {detail: string; recommendation?: string}) {
  return (
    <>
      {detail}
      {recommendation && <span className={styles.recommendation}>{recommendation}</span>}
    </>
  );
}

export default function ChestLED() {
  const [active, setActive] = useState(patterns[0]);
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const pausedByUser = useRef(false);
  const src = useBaseUrl('/videos/systems/aisapiens/k1_led_' + active.id + '.mp4');

  useEffect(() => {
    const clip = video.current;
    if (!clip) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pause = () => clip.pause();
    motion.addEventListener('change', pause);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) clip.pause();
      else if (!pausedByUser.current && !motion.matches) void clip.play().catch(() => {});
    });
    observer.observe(clip);
    return () => {
      motion.removeEventListener('change', pause);
      observer.disconnect();
    };
  }, [src]);

  function toggle() {
    const clip = video.current;
    if (!clip) return;
    pausedByUser.current = !clip.paused;
    if (clip.paused) void clip.play().catch(() => setPlaying(false));
    else clip.pause();
  }

  return (
    <div className={styles.indicator} data-chest-led="">
      <div className={styles.layout}>
        <figure className={styles.preview}>
          <div className={styles.screen}>
            <video ref={video} src={src} width="1440" height="960" muted loop playsInline
              preload="metadata" aria-label={`Simulated K1 chest LED. ${active.color}. ${active.rhythm}.`}
              onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
              onEmptied={() => setPlaying(false)}
              onClick={toggle} />
            <button type="button" onClick={toggle} aria-label={playing ? 'Pause LED preview' : 'Play LED preview'}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d={playing ? 'M3 2h4v12H3zm6 0h4v12H9z' : 'M4 2v12l10-6z'} />
              </svg>
            </button>
          </div>
          <figcaption aria-live="polite" aria-atomic="true">
            {/* Overlap the captions so a different line count never moves the choices. */}
            {patterns.map(pattern => (
              <div key={pattern.id} aria-hidden={pattern !== active}>
                <strong>{pattern.title}</strong>
                <PatternDetail {...pattern} />
              </div>
            ))}
          </figcaption>
        </figure>
        <div className={styles.patterns} role="radiogroup" aria-label="Chest LED patterns">
          {patterns.map(pattern => (
            <label key={pattern.id}>
              <input type="radio" name="chest-led" value={pattern.id} checked={active === pattern}
                onChange={() => setActive(pattern)} />
              <span className={styles.color} data-color={pattern.color}>{pattern.color}</span>
              <span className={styles.rhythm}>{pattern.rhythm}</span>
              <strong>{pattern.title}</strong>
              <span className={styles.detail}><PatternDetail {...pattern} /></span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
