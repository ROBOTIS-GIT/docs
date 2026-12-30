import React, {Children, isValidElement, useEffect, useRef, useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {useLocation} from '@docusaurus/router';
import useIsBrowser from '@docusaurus/useIsBrowser';
import styles from './styles.module.css';

const images = '/img/systems/aisapiens/quick_start_guide/using_remote_controller/';
const videos = '/videos/systems/aisapiens/';

// Bookmarks from the original Operation Guide now open the matching step or reference.
const legacySections = new Map([
  ['how-to-turn-on-and-off-the-remote-controller', 'power-on'],
  ['turn-on-the-remote-controller', 'power-on'],
  ['turn-off-the-remote-controller', 'power-off'],
  ['how-to-insert-and-remove-the-battery', 'power-on'],
  ['insert-the-battery', 'power-on'],
  ['remove-the-battery', 'power-off'],
  ['how-to-power-on-and-off', 'power-on'],
  ['how-to-switch-modes', 'mode-switching'],
]);

type StepProps = {
  id: string;
  label: string;
  title: string;
  gantry?: 'attached';
  shortcut?: 'damping' | 'emergency';
  children: React.ReactNode;
};

export function Step({id, title, children}: StepProps) {
  return (
    <section id={id} className={styles.step} aria-label={title} tabIndex={-1}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function RemoteGuide({label, children}: {label: string; children: React.ReactNode}) {
  const panels = Children.toArray(children).filter(
    (item): item is React.ReactElement<StepProps> => isValidElement<StepProps>(item) && !!item.props.label,
  );
  const steps = panels.filter(panel => !panel.props.shortcut);
  const shortcuts = panels.filter(panel => panel.props.shortcut);
  const [active, setActive] = useState(0);
  const [shortcutId, setShortcutId] = useState<string>();
  const activeId = shortcutId ?? steps[active]?.props.id;
  const guide = useRef<HTMLDivElement>(null);
  const location = useLocation();

  // Keep the numbered step so the reader can return to it after checking Damping or E-STOP.
  function showPanel(id: string) {
    const index = steps.findIndex(step => step.props.id === id);
    if (index >= 0) setActive(index);
    setShortcutId(index < 0 ? id : undefined);
  }

  // Keep the previous manual's links usable, including links into folded reference sections.
  useEffect(() => {
    const fragment = location.hash.slice(1);
    const anchor = legacySections.get(fragment) ?? fragment;
    if (!anchor) return;
    const isPanel = panels.some(panel => panel.props.id === anchor);
    const target = document.getElementById(anchor);
    if (!target) return;
    guide.current?.querySelectorAll('video').forEach(clip => {
      if (!target.contains(clip)) clip.pause();
    });
    // Only the owning guide should open and scroll to a linked step.
    const owner = target.closest('[data-remote-guide]') ?? document.querySelector('[data-remote-guide]');
    if (owner !== guide.current) return;
    if (isPanel) showPanel(anchor);
    const details = target.closest('details');
    if (details && !details.open) {
      // Docusaurus keeps the content collapsed separately from the native open attribute.
      details.querySelector('summary')?.click();
    }
    const id = requestAnimationFrame(() => {
      (isPanel ? guide.current : target)?.scrollIntoView({block: 'start'});
    });
    return () => cancelAnimationFrame(id);
  }, [location]);

  function select(id: string) {
    const root = guide.current;
    if (!root) return;
    root.querySelectorAll('video').forEach(clip => clip.pause());
    showPanel(id);
    // Docusaurus scrolls to the fragment on every router navigation. Tab changes
    // only need a copyable URL. Explicit links still use the router above.
    window.history.replaceState(window.history.state, '', '#' + id);
    const section = document.getElementById(id);
    const clip = section?.querySelector('video');
    if (clip && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      clip.currentTime = 0;
      void clip.play().catch(() => { /* The visitor can still press Play. */ });
    }
  }

  // A reader using the footer on a short screen may have scrolled past the
  // heading. Bring it back only in that case. Numbered buttons never scroll.
  function fromFooter(index: number) {
    select(steps[index].props.id);
    const root = guide.current;
    if (root && root.getBoundingClientRect().top < 0) {
      root.scrollIntoView({block: 'start', behavior: 'instant'});
    }
  }

  return (
    <div ref={guide} className={styles.guide} data-remote-guide="">
      <noscript><style>{'[data-remote-panel][hidden]{display:block} [data-remote-guide] nav, [data-remote-guide] footer{display:none}'}</style></noscript>
      <nav className={styles.steps} aria-label={label}>
        <ol>
          {steps.map(({props}, index) => (
            <li key={props.id}>
              <button type="button" aria-current={props.id === activeId ? 'step' : undefined}
                aria-controls={props.id} data-gantry={props.gantry} onClick={() => select(props.id)}>
                <span>{index + 1}</span>{props.label}
              </button>
            </li>
          ))}
        </ol>
        {shortcuts.map(({props}) => (
          <button key={props.id} type="button" className={styles.shortcut} data-shortcut={props.shortcut}
            aria-current={activeId === props.id || undefined}
            aria-controls={props.id} onClick={() => select(props.id)}>
            {props.shortcut === 'emergency' && (
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path fillRule="evenodd" d="M8 1h8l7 7v8l-7 7H8l-7-7V8zM8 8v8h8V8z" />
              </svg>
            )}
            {props.label}
          </button>
        ))}
        {/* The other steps that need support show the moving gantry in the video. */}
        <figure className={styles.attached}>
          <img src={useBaseUrl(images + 'pocket_gantry_attached.webp')} width="1024" height="512"
            alt="K1 suspended from the gantry with both feet off the floor." />
          <figcaption>Keep the gantry attached</figcaption>
        </figure>
      </nav>
      <div className={styles.content}>
        <div className={styles.panels} aria-live="polite">
          {panels.map(step => (
            <div key={step.props.id} data-remote-panel="" data-gantry={step.props.gantry} hidden={activeId !== step.props.id}>
              {step}
            </div>
          ))}
        </div>
        <footer className={styles.navigation}>
          {shortcutId ? (
            <button type="button" className="button button--outline button--secondary"
              onClick={() => fromFooter(active)}>
              Back to step {active + 1}
            </button>
          ) : (
            <>
              <button type="button" className="button button--outline button--secondary"
                disabled={active === 0} onClick={() => fromFooter(active - 1)}>
                Back
              </button>
              <span>{active + 1} / {steps.length}</span>
              {active < steps.length - 1 ? (
                <button type="button" className="button button--primary" onClick={() => fromFooter(active + 1)}>
                  Next <span aria-hidden="true">→</span>
                </button>
              ) : (
                <button type="button" className="button button--primary" onClick={() => fromFooter(0)}>Start over</button>
              )}
            </>
          )}
        </footer>
      </div>
    </div>
  );
}

// The Pocket power sequence is modeled on ai_sapiens_rc_on.webm.
// The 128 × 64 Pocket LCD shows the switch request below the selected motion.
// This line follows SC and SB even after K1 returns to Velocity. Readings are examples.
// The five-LED panel and its on/off sequences follow recordings of the sample battery.
// The operation clips sample the K1 HAT C5 chest LED patterns at 50 fps.
// The E-STOP clips simulate the loss of joint torque on the gantry. The Pocket uses a 10 ms hold timer.
// The separate controller E-STOP recordings keep their original timing. The activation clip
// shows Locomotion before the E-STOP overlay appears.
// The physical stop cap and battery body are animated parts of the Rev. 3 torso mesh.
// K1 model and motion data from ROBOTIS-GIT/ai_sapiens@4e5a39a03630d2328d2bfb94a2ccb3821a55e2ce:
// ai_sapiens_description/urdf/k1_rev3/k1.urdf and its visual meshes,
// ai_sapiens_description/mujoco/k1_rev3/scene_gantry.xml, ai_sapiens_sim2real/config/k1_config.yaml,
// and assets/k1/{locomotion/velocity/walk_natural, mimic/squat/params/squat.csv}.
// The wheeled gantry is an illustrative prop. It does not specify attachment hardware.
const inspection = 'Secure K1 to the gantry and clear the area. Keep K1 and the controller on. Set SB and SC to Up and center both sticks. With E-STOP active, inspect the shoulders, arms, pelvis, hips, thighs, knees and calves from the front at a safe distance. If you see damage, twisting or misalignment, or if you are unsure, leave E-STOP active. Actuator power can return immediately when the last stop clears.';
const restart = 'Stop Sim2Real, then Bringup. Check that both services are down. A white light sweeps across the chest while K1 waits for control requests. Start Bringup and wait for it to run before starting Sim2Real. Check for Link OK on the controller and two cyan pulses every 2 seconds.';
const clips = {
  charging: ['k1_battery_charging', 'k1_battery_charging', 'With the battery off and out of K1, insert the hollow metal tip of the charger plug into the round black port above the oval recess. The battery turns on, the LED on the left end of the charger changes from green to red, and the last lit battery LED blinks. After charging, unplug the charger and check that the battery is off before reinstalling it and powering on K1.'],
  power: ['pocket_and_k1_power_on', 'pocket_power_button', 'With SB and SC up, hold POWER until the controller vibrates. Point the battery button toward K1’s chest. Use two fingers to squeeze the top slider down and the bottom slider up. Hold them together as you slide the battery straight in. Release both when it sits flush. Press and release the button once. Check that all five LEDs light together. The chest LED stays off. Press again and hold until all five light up one by one. Release the button. In this example, a white light sweeps across K1’s chest as it waits for a control request.'],
  ready: ['pocket_ready_pose', 'pocket_ready_pose', 'Keep K1 on the gantry and SB up. Check for two cyan pulses every 2 seconds on K1’s chest. The first pulse is brighter. Move SC on the right from up to middle. The display changes from Damping to ReadyPose. Wait for K1 to reach Ready Pose.'],
  velocity: ['pocket_velocity', 'pocket_velocity', 'With both sticks centered, lower K1 onto both feet using the gantry. Keep SB up and move SC from middle to down. The display changes from ReadyPose to Locomotion. Detach the gantry only when K1 balances on its own. Once the gantry is out of the way, the left stick moves forward and K1 walks a few steps. K1 stops when the stick returns to center.'],
  select: ['pocket_select_motion', 'pocket_select_motion', 'The wheel next to MDL doubles as ENTER. Press it once. While EDIT blinks, turn the wheel to select Mimic_squat. Press again to return to a steady VIEW. Locomotion stays below the motion name.'],
  selectGetUp: ['pocket_select_get_up', 'pocket_select_get_up', 'Select MimicGetUp (00) with the wheel while ReadyPose stays on the display.'],
  selectProne: ['pocket_select_prone', 'pocket_select_prone', 'Select MimicLieFaceDown (01) with the wheel while in Locomotion.'],
  selectSupine: ['pocket_select_supine', 'pocket_select_supine', 'Select MimicLieFaceUp (02) with the wheel while in Locomotion.'],
  // Get-up and lie-down previews use the 50 Hz CSVs with a 60 ms Gaussian filter for display at 50 fps.
  floorReady: ['k1_floor_ready', 'k1_floor_ready', 'Keep SB up. Move SC to Middle. K1 moves into Ready Pose on the floor, face down or face up.'],
  floorVelocity: ['k1_floor_velocity', 'k1_floor_velocity', 'Once K1 stands steadily, keep SC down and raise SB to Up. Push the left stick forward to walk, then center it to stop.'],
  getUpProne: ['k1_get_up_prone', 'k1_get_up_prone', 'Lower SB first and then SC. K1 gets up from a face-down position.'],
  getUpSupine: ['k1_get_up_supine', 'k1_get_up_supine', 'Lower SB first and then SC. K1 gets up from a face-up position.'],
  lieProne: ['k1_lie_prone', 'k1_lie_prone', 'Keep SC down and lower SB. K1 lies down on its front.'],
  lieSupine: ['k1_lie_supine', 'k1_lie_supine', 'Keep SC down and lower SB. K1 lies down on its back.'],
  floorShutdown: ['k1_floor_power_off', 'k1_floor_power_off', 'Press and release the battery button, then hold it until the LEDs go out.', [890, 1136]],
  mimic: ['pocket_play_mimic', 'pocket_play_mimic', 'Keep SC down. With SB up, the display reads Locomotion. Move SB from Up to Down in one motion. The display changes to SelectedMode. K1 performs a squat and automatically returns to Velocity. The display still reads SelectedMode.'],
  shutdown: ['pocket_and_k1_power_off', 'pocket_and_k1_power_off', 'Secure K1 to the gantry in Velocity. With SB still down after the squat, move SC from Down to Middle. The display changes from SelectedMode to ReadyPose. Wait for Ready Pose. Lift both feet clear of the floor. Press and release the battery button once, then hold it until the battery LEDs go out. Release the button as the chest LED goes dark. Confirm K1 is off. Use two fingers to squeeze the top slider down and the bottom slider up. Hold them together as you pull the battery straight out. Release both once the battery is clear.'],
  gantryDamping: ['k1_gantry_damping', 'k1_gantry_damping', 'SC moves from Middle to Up. The gantry supports K1 as its arms and legs settle in Damping.'],
  floorDamping: ['k1_floor_damping', 'k1_floor_damping', 'SC moves from Down to Up. K1 enters Damping and falls backward without support.'],
  floorControllerStop: ['k1_floor_controller_stop', 'k1_floor_controller_stop', 'Both controller switches move outward. When E-STOP activates, the chest LEDs pulse red and K1 falls backward.'],
  floorPhysicalStop: ['k1_floor_physical_stop', 'k1_floor_physical_stop', 'The red button on K1’s back latches. The chest LEDs pulse red and K1 falls backward.'],
  emergency: ['pocket_emergency_stop', 'pocket_emergency_stop', `Push both switches beside POWER outward for at least 0.5 seconds. Let go when ACTIVATED appears. Check for two red pulses per second on K1’s chest. The LEDs stay dimly lit between pulses. ${inspection} If safe, hold both switches outward again for at least 3 seconds until DEACTIVATED appears. ${restart}`],
  physicalEmergency: ['k1_physical_emergency_stop', 'k1_physical_emergency_stop', `Press the red button on K1’s back until it latches. Check for two red pulses per second on K1’s chest. The LEDs stay dimly lit between pulses. ${inspection} If safe, twist the red button clockwise until it pops out. ${restart}`],
  activate: ['pocket_estop_activate', 'pocket_estop_activate', 'Push both switches outward together for at least 0.5 seconds.', [800, 450]],
  release: ['pocket_estop_deactivate', 'pocket_estop_deactivate', 'Secure K1 to the gantry and inspect its joints with E-STOP active. If safe, hold both switches outward for at least three seconds.', [800, 450]],
  physicalPress: ['k1_estop_press', 'k1_estop_press', 'Press the red button on K1’s back until it latches and cuts actuator power.', [1600, 900]],
  physicalRelease: ['k1_estop_release', 'k1_estop_release', 'Secure K1 to the gantry and inspect its joints with E-STOP active. If safe, twist the red button clockwise along the RESET arrows until it pops out.', [1600, 900]],
} satisfies Record<string, [file: string, poster: string, label: string, size?: [number, number]]>;

// Start each replay just before the wheel moves.
const wheelActions = [
  {start: 1.52, action: 'Press (ENTER)', result: 'VIEW → EDIT'},
  {start: 4.4, action: 'Turn wheel', result: 'Choose a motion'},
  {start: 7.6, action: 'Press again', result: 'EDIT → VIEW'},
];

function timeLabel(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

const examples = {
  stop: [
    {name: 'emergency', label: 'Controller switches'},
    {name: 'physicalEmergency', label: 'Red button on K1'},
  ],
  floorStop: [
    {name: 'floorControllerStop', label: 'Controller switches'},
    {name: 'floorPhysicalStop', label: 'Red button on K1'},
  ],
  getUp: [
    {name: 'getUpProne', label: 'From face down'},
    {name: 'getUpSupine', label: 'From face up'},
  ],
  selectLieDown: [
    {name: 'selectProne', label: 'Select LieFaceDown'},
    {name: 'selectSupine', label: 'Select LieFaceUp'},
  ],
  lieDown: [
    {name: 'lieProne', label: 'Lie face down'},
    {name: 'lieSupine', label: 'Lie face up'},
  ],
} as const;

// Keep the selected direction when moving between the two lie-down steps.
const LieDownSelection = React.createContext<[number | undefined, (index: number) => void] | null>(null);

export function FloorGuide({children}: {children: React.ReactNode}) {
  const direction = useState<number>();
  return (
    <LieDownSelection.Provider value={direction}>
      <RemoteGuide label="K1 operation without a gantry">{children}</RemoteGuide>
    </LieDownSelection.Provider>
  );
}

export function VideoExamples({group, label}: {group: keyof typeof examples; label: string}) {
  const options = examples[group];
  const local = useState<number>();
  const direction = React.useContext(LieDownSelection);
  const [selection, setSelection] = (group === 'selectLieDown' || group === 'lieDown') && direction
    ? direction
    : local;
  const current = options[selection ?? 0];
  const isBrowser = useIsBrowser();
  return (
    <>
      <div className={styles.examples} role="group" aria-label={label} data-group={group} hidden={!isBrowser}>
        {options.map((example, index) => (
          <button key={example.name} type="button" aria-pressed={example === current}
            onClick={() => setSelection(index)}>
            {example.label}
          </button>
        ))}
      </div>
      <Clip key={current.name} name={current.name} playOnLoad={selection !== undefined} />
    </>
  );
}

// Keep playback controls below the switch positions, even when paused on a phone.
export function Clip({name, playOnLoad = false}: {name: keyof typeof clips; playOnLoad?: boolean}) {
  const [file, poster, label, [width, height] = [1792, 1136]] = clips[name];
  const url = useBaseUrl(videos + file + '.mp4');
  const ref = useRef<HTMLVideoElement>(null);
  const isBrowser = useIsBrowser();
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const finished = duration > 0 && time >= duration;
  const elapsed = timeLabel(finished ? Math.ceil(duration) : time);

  useEffect(() => {
    // A cached MP4 can load its metadata before Docusaurus hydrates the page.
    const video = ref.current;
    if (!video) return;
    const syncDuration = () => setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    syncDuration();
    video.addEventListener('durationchange', syncDuration);

    const details = video.closest('details');
    const pauseWhenClosed = () => {
      if (!details?.open) video.pause();
    };
    details?.addEventListener('toggle', pauseWhenClosed);
    return () => {
      video.removeEventListener('durationchange', syncDuration);
      details?.removeEventListener('toggle', pauseWhenClosed);
    };
  }, [url]);

  useEffect(() => {
    const video = ref.current;
    if (!playOnLoad || !video || video.closest('[hidden]') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    void video.play().catch(() => { /* The visitor can still press Play. */ });
  }, [playOnLoad]);

  function playFrom(position?: number) {
    const video = ref.current;
    if (!video) return;
    if (position !== undefined) {
      video.currentTime = position;
      setTime(position);
    }
    // A quick pause or a step change can interrupt play() before it resolves.
    // Keep the same player and reflect the media element's current state.
    void video.play().catch(() => setPlaying(!video.paused));
  }

  function toggle() {
    const video = ref.current;
    if (!video || video.controls) return;
    if (video.paused) {
      // Seeking to the last frame can finish before the media element fires 'ended'.
      playFrom(finished || video.ended ? 0 : undefined);
    } else {
      video.pause();
    }
  }

  return (
    <>
      <figure className={styles.player} data-portrait={height > width || undefined} data-remote-video="">
        <video ref={ref} className={styles.clip} aria-label={label} src={url}
          poster={useBaseUrl(images + poster + '.webp')} preload="metadata"
          width={width} height={height}
          muted controls={!isBrowser} playsInline
          onPlay={event => setPlaying(!event.currentTarget.paused)}
          onPause={event => setPlaying(!event.currentTarget.paused)}
          onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
          onClick={toggle}>
          <a href={url}>{label}</a>
        </video>
        <div hidden={!isBrowser} className={styles.playbar}>
          <button type="button" onClick={toggle}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d={playing ? 'M3 2h4v12H3zm6 0h4v12H9z' : 'M4 2v12l10-6z'} />
            </svg>
            <span>{playing ? 'Pause' : finished ? 'Replay' : 'Play'}</span>
          </button>
          <input type="range" min={0} step="any" max={duration} value={time}
            aria-label="Video position" aria-valuetext={elapsed} disabled={!duration}
            onChange={event => {
              const position = Number(event.target.value);
              if (ref.current) ref.current.currentTime = position;
              setTime(position);
            }} />
          <time>{elapsed} / {timeLabel(Math.ceil(duration))}</time>
          <a href={url} aria-label="Open full-size video" title="Open full-size video"
            target="_blank" rel="noopener noreferrer" onClick={() => ref.current?.pause()}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M11 2h5v5M16 2l-8 8M7 3H3v12h12v-4" />
            </svg>
          </a>
        </div>
      </figure>
      {name.startsWith('select') && (
        <ol className={styles.wheel} aria-label="Wheel actions">
          {wheelActions.map(({start, action, result}, index) => (
            <li key={action}>
              <button type="button" data-wheel-start={start} disabled={!isBrowser}
                aria-label={`${action}. ${result}. Play from here.`}
                aria-current={time >= start && time < (wheelActions[index + 1]?.start ?? Infinity) ? 'step' : undefined}
                onClick={() => playFrom(start)}>
                <strong>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                    <path d="M2 1v10l9-5Z" />
                  </svg>
                  {action}
                </strong>
                <span>{result}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

// Both views share the same 1254 px coordinates. Leave the LCD off for setup.
function Pocket({powered = false}: {powered?: boolean}) {
  const file = powered ? 'pocket_velocity_panel.webp' : 'pocket_studio.webp';
  return <image href={useBaseUrl(images + file)} width="1254" height="1254" />;
}

function Callout({label, x, y, row, emergency = false}: {
  label: string;
  x: number;
  y: number;
  row: number;
  emergency?: boolean;
}) {
  const left = x < 627;
  const bend = x + (left ? -1 : 1) * Math.abs(y - row);
  return (
    <g>
      <path d={`M${x} ${y} L${bend} ${row} H${left ? -32 : 1286}`} />
      <circle cx={x} cy={y} r="18" fill={emergency ? '#cf242f' : '#155acf'} />
      <text x={left ? -53 : 1307} y={row} textAnchor={left ? 'end' : 'start'}>{label}</text>
    </g>
  );
}

export function ControllerMap({more = false}: {more?: boolean}) {
  const label = more
    ? 'SA and SD, sticks, display, PAGE buttons, SYS, MDL and speaker.'
    : 'Before power-on, push SB on the left and SC on the right up toward the antenna. E-STOP switches flank the power button.';
  const fade = React.useId();
  return (
    <svg className={styles.map} viewBox="-420 0 2094 1254" role="img" aria-label={label}>
      <defs>
        <linearGradient id={fade}>
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".065" stopColor="white" />
          <stop offset=".935" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id={fade + '-mask'}>
          <rect width="1254" height="1254" fill={`url(#${fade})`} />
        </mask>
      </defs>
      <g mask={`url(#${fade}-mask)`}><Pocket /></g>
      {more ? (
        <>
          <Callout label="SA" x={242} y={385} row={246} />
          <Callout label="SD" x={1012} y={385} row={246} />
          <Callout label="LCD" x={727} y={522} row={444} />
          <Callout label="L stick" x={310} y={643} row={580} />
          <Callout label="R stick" x={948} y={643} row={644} />
          <Callout label="PAGE >" x={324} y={910} row={814} />
          <Callout label="PAGE <" x={324} y={968} row={964} />
          <Callout label="SYS" x={457} y={942} row={1114} />
          <Callout label="MDL" x={800} y={945} row={880} />
          <Callout label="Speaker" x={627} y={985} row={1114} />
        </>
      ) : (
        <>
          <Callout label="SB" x={390} y={332} row={176} />
          <Callout label="SC" x={865} y={332} row={176} />
          <text x="-53" y="264" textAnchor="end" className={styles.position}>Up</text>
          <text x="1307" y="264" className={styles.position}>Up</text>
          <Callout label="E-STOP" x={496} y={823} row={755} emergency />
          <Callout label="E-STOP" x={760} y={823} row={755} emergency />
          <path d="M627 824 V1135" />
          <circle cx="627" cy="824" r="18" fill="#155acf" />
          <text x="627" y="1193" textAnchor="middle">POWER</text>
        </>
      )}
    </svg>
  );
}

// One 4x Blender render with three crops. Keep the callouts as live SVG text.
function ButtonPanel() {
  return <image href={useBaseUrl(images + 'pocket_controls.webp')} x="304" y="630" width="840" height="360" />;
}

export function ButtonDetail({wheel = false}: {wheel?: boolean}) {
  return (
    <svg className={styles.closeup} viewBox="304 630 840 360"
      preserveAspectRatio={wheel ? 'xMidYMid meet' : 'xMinYMid slice'}
      role="img" aria-label={wheel
        ? 'Press the wheel next to MDL for ENTER. Turn the same wheel to scroll. RTN is the top button of the left column.'
        : 'The left column has RTN at the top and TELE at the bottom.'}>
      <ButtonPanel />
      <rect x="425" y="732" width="78" height="44" rx="21" />
      <path d="M425 754 H393" />
      <text x="385" y="754" textAnchor="end">RTN</text>
      {wheel ? (
        <>
          <rect x="944" y="725" width="80" height="211" rx="28" />
          <path d="M1024 831 H1037" />
          <text x="1042" y="813">Wheel</text>
          <text x="1042" y="849">ENTER</text>
        </>
      ) : (
        <>
          <rect x="425" y="884" width="78" height="44" rx="21" />
          <path d="M425 906 H393" />
          <text x="385" y="906" textAnchor="end">TELE</text>
        </>
      )}
    </svg>
  );
}

export function StopDetail() {
  return (
    <svg className={styles.stopDetail} viewBox="463 646 522 150" role="img"
      aria-label="Push the trim switches on either side of POWER away from each other.">
      <ButtonPanel />
      <circle cx="608" cy="725" r="43" />
      <circle cx="840" cy="725" r="43" />
      <path d="M550 725 H488 M510 703 L488 725 L510 747 M898 725 H960 M938 703 L960 725 L938 747" />
    </svg>
  );
}

function StickArrow({x, rotation, turn = false}: {x: number; rotation: number; turn?: boolean}) {
  return (
    <path d="M45 -10 H111 V-36 L156 0 L111 36 V10 H45 Z"
      transform={`translate(${x} 643) rotate(${rotation})`}
      stroke="white" strokeWidth="5" strokeLinejoin="round"
      fill={turn ? 'var(--radiomaster-turn-color)' : 'var(--radiomaster-move-color)'} />
  );
}

export function VelocityControls() {
  return (
    <figure
      className="radiomaster-velocity-controls"
      role="img"
      aria-label="With SC down and SB up, the display reads Locomotion. Move with the left stick. Turn with the right stick. Its vertical axis is unused."
    >
      <svg className={styles.sticks} viewBox="0 265 1254 860" aria-hidden="true">
        <Pocket powered />
        <rect x="512" y="538" width="128" height="44" fill="#bfe5fb" />
        <g fill="#213f62" fontFamily="monospace" fontSize="16">
          <text x="516" y="555">Mode 03/09</text>
          <text x="516" y="576">Mimic_squat</text>
        </g>
        {[0, 90, 180, 270].map(angle => <StickArrow key={angle} x={310} rotation={angle} />)}
        <StickArrow x={948} rotation={0} turn />
        <StickArrow x={948} rotation={180} turn />
        <g stroke="var(--radiomaster-unused-color)" strokeWidth="9" strokeLinecap="round">
          <path d="M948 588 V535 M948 698 V751" strokeDasharray="10 15" />
          <path d="M930 484 l36 36 m-36 0 l36 -36 M930 766 l36 36 m-36 0 l36 -36" />
        </g>
      </svg>
      <figcaption className="radiomaster-velocity-controls__legend">
        <span><i className="radiomaster-velocity-controls__key radiomaster-velocity-controls__key--move" />Move</span>
        <span><i className="radiomaster-velocity-controls__key radiomaster-velocity-controls__key--turn" />Turn</span>
        <span><i className="radiomaster-velocity-controls__key radiomaster-velocity-controls__key--unused" />Not used</span>
      </figcaption>
    </figure>
  );
}
