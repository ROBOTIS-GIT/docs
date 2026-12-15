import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './styles.module.css';

// OMY network diagram (router or direct LAN cable), with the frame and router of AiWorkerNetworkDiagram.

function Router({className}: {className: string}) {
  return (
    <svg className={className} viewBox="13 15 94 73" fill="none" aria-hidden="true">
      <path d="M27 62V30M93 62V30" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <rect x="15" y="60" width="90" height="26" rx="8" className={styles.routerBody} stroke="currentColor" strokeWidth="2.5" />
      <path d="M72 73h6m6 0h6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <circle cx="30" cy="73" r="3" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <path d="M43 25a25 25 0 0 1 34 0M50 34a15 15 0 0 1 20 0" />
        <circle cx="60" cy="43" r="2" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

function Laptop({className, screen}: {className: string; screen: string}) {
  return (
    <div className={`${styles.laptop} ${className}`}>
      <div className={styles.screen}>
        <img src={screen} alt="" loading="lazy" width="144" height="81" />
      </div>
      <div className={styles.deck} />
    </div>
  );
}

function Cable({className, label, wireless = false}: {className: string; label: string; wireless?: boolean}) {
  return (
    <div className={`${styles.cable} ${wireless ? styles.wireless : ''} ${className}`}>
      <span>{label}</span>
    </div>
  );
}

export default function OmyNetworkDiagram({connection}: {connection: 'router' | 'direct'}) {
  const direct = connection === 'direct';
  const omy = useBaseUrl('/img/systems/omy/quick_start_guide/network/omy.webp');
  const screen = useBaseUrl('/img/systems/omy/quick_start_guide/network/user_pc_screen.webp');
  const description = direct
    ? 'Direct LAN cable: one LAN cable goes from the base of OMY straight to the User PC, which gives OMY an address.'
    : 'Router: a LAN cable goes from the base of OMY to a router. The User PC joins the same router over Wi-Fi or LAN.';

  return (
    <figure className={styles.diagram} role="img" aria-label={description}>
      <div className={`${styles.stage} ${direct ? styles.direct : ''}`} aria-hidden="true">
        <img className={styles.omy} src={omy} alt="" loading="lazy" width="90" height="170" />
        <strong className={styles.omyName}>OMY</strong>
        <Cable className={styles.cable1} label="LAN cable" />
        {!direct && (
          <>
            <Router className={styles.router} />
            <strong className={styles.routerName}>Router</strong>
            <Cable className={styles.cable2} label="Wi-Fi / LAN" wireless />
          </>
        )}
        <Laptop className={styles.pc} screen={screen} />
        <strong className={styles.pcName}>
          User PC
          {direct && <span className={styles.note}>Gives OMY an address</span>}
        </strong>
      </div>
    </figure>
  );
}
