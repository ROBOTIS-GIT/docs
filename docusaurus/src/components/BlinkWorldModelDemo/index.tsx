import React, {useEffect, useRef, useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import MovinCredit from '../MovinCredit';
import styles from './styles.module.css';

const modes = [
  ['off','Policy off','K1 stops following the jump.','Blue shows what the model thinks will happen next.'],
  ['on','Policy on','K1 follows the jump.','The blue figures show its predicted path.'],
  ['slip','Slippery floor','The floor loses grip.','Watch the feet as K1 lands.'],
] as const;

export default function BlinkWorldModelDemo() {
  const base=useBaseUrl('/assets/aisapiens/k1/blink-jump033/');
  const [mode,setMode]=useState(1);
  const range=useRef<HTMLInputElement>(null);
  const readout=useRef<HTMLOutputElement>(null);
  const desired=useRef<number|null>(null);
  const dragging=useRef(false);
  const resume=useRef(false);
  const [playing,setPlaying]=useState(false);
  const [error,setError]=useState(false);
  const stage=useRef<HTMLDivElement>(null);
  const video=useRef<HTMLVideoElement>(null);

  const manualPause=useRef(false);
  const visible=useRef(false);
  useEffect(()=>{
    const v=video.current;
    let raf=0,frameToken=0,presented=0;
    function decoded(_:number,info:{mediaTime:number}){
      presented=info.mediaTime;
      if(v)frameToken=v.requestVideoFrameCallback(decoded);
    }
    if(v && typeof v.requestVideoFrameCallback==='function')frameToken=v.requestVideoFrameCallback(decoded);
    function paint(){
      if(v && range.current && readout.current){
        const requested=desired.current;
        if(requested!==null && !v.seeking){
          desired.current=null;
          v.currentTime=requested;
        }
        const t=dragging.current || desired.current!==null ? Number(range.current.value) : v.currentTime;
        if(!dragging.current && desired.current===null) range.current.value=String(Math.min(t,4.46));
        range.current.parentElement?.style.setProperty('--played', Math.min(100,t/4.46*100)+'%');
        const frame=Math.min(223,Math.round((frameToken?presented:t)*50));
        if(stage.current)stage.current.dataset.phase=frame>=124?'after':'before';
        readout.current.textContent='Frame '+frame+' / 223 · '+t.toFixed(2)+' s';
      }
      raf=requestAnimationFrame(paint);
    }
    raf=requestAnimationFrame(paint);
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    manualPause.current=motion.matches;
    const sync=()=>{
      const v=video.current;
      if(!v)return;
      if(visible.current && !document.hidden && !manualPause.current)void v.play().catch(()=>{});
      else v.pause();
    };
    const observer=new IntersectionObserver(([entry])=>{visible.current=entry.intersectionRatio>=.5;sync();},{threshold:[0,.5]});
    if(stage.current)observer.observe(stage.current);
    document.addEventListener('visibilitychange',sync);
    return ()=>{cancelAnimationFrame(raf);if(frameToken)v?.cancelVideoFrameCallback(frameToken);observer.disconnect();document.removeEventListener('visibilitychange',sync);};
  },[]);
  function select(i:number){
    if(i===mode)return;
    setMode(i);
  }
  function toggle(){
    const v=video.current;
    if(!v)return;
    manualPause.current=!v.paused;
    if(manualPause.current)v.pause();else void v.play().catch(()=>{});
  }
  return <section className={styles.demo} aria-label="Jump 02 world-model forecast">
    <div ref={stage} className={styles.stage}>
      <div className={styles.legend}><span>Simulator · now</span><span>World model · next 0.64 s</span></div>
      <div className={styles.content}>
        <div className={styles.modes} role="group" aria-label="Experiment">{modes.map((m,i)=><button type="button" key={m[0]} aria-pressed={mode===i} onClick={()=>select(i)}><b aria-hidden="true">{mode===i?'×':'+'}</b><span>{m[1]}{mode===i&&<small><strong>{m[2]}</strong> {m[3]}</small>}</span></button>)}</div>
        <div className={styles.viewport} data-mode={modes[mode][0]}>
          <video ref={video} muted playsInline preload="metadata" aria-label={modes[mode][1]+' future rollout'}
            onEnded={e=>{
              if (!visible.current || document.hidden || manualPause.current || dragging.current) return;
              const clip=e.currentTarget;
              clip.currentTime=0;
              void clip.play().catch(()=>setPlaying(false));
            }}
            onLoadedData={e=>{setError(false);if(visible.current&&!document.hidden&&!manualPause.current)void e.currentTarget.play().catch(()=>{});}}
            onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setError(true)}>
            <source media="(max-width: 1024px), (pointer: coarse)" src={base+'clock-phone.mp4'} type="video/mp4" />
            <source src={base+'clock.webm'} type="video/webm" />
          </video>
        </div>
      </div>
      <p className={styles.mobileNote}><strong>{modes[mode][2]}</strong> {modes[mode][3]}</p>
      {error&&<p role="alert">The video could not load. <a href={base+modes[mode][0]+'.webm'}>Open the 4K recording</a>.</p>}
      <div className={styles.transport}><button type="button" onClick={toggle} aria-label={playing?'Pause':'Play'}>{playing?'Ⅱ':'▶'}</button>
        <div><label htmlFor="jump-time">Jump 02 · <output ref={readout}>Frame 0 / 223 · 0.00 s</output></label>
          <div className={styles.timeline} data-event={modes[mode][0]}>
            <div className={styles.cueLane}>
              {mode!==1 && <span className={styles.cue} data-kind={modes[mode][0]}>
                {mode===0?'Policy off':'Friction 0.3'} · 2.48 s
              </span>}
            </div>
            <div className={styles.rail}>
              <div className={styles.track} aria-hidden="true">
                {mode!==1 && <span className={styles.eventMark}/>}
              </div>
              <input ref={range} id="jump-time" type="range" min="0" max="4.46" step="0.001" defaultValue="0"
          onPointerDown={e=>{dragging.current=true;resume.current=!!video.current&&!video.current.paused;video.current?.pause();e.currentTarget.setPointerCapture(e.pointerId);}}
          onLostPointerCapture={()=>{dragging.current=false;if(resume.current)void video.current?.play().catch(()=>{});resume.current=false;}}
          onChange={e=>{desired.current=Math.round(Number(e.target.value)*50)/50;}}
          onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const t=Math.min(4.46,Math.max(0,Number(e.currentTarget.value)+(e.key==='ArrowRight'?.02:-.02)));e.currentTarget.value=String(t);desired.current=Math.round(t*50)/50;}}}/></div></div><div className={styles.ticks}>{[0,1,2,3,4].map(second=><span key={second} style={{left:(second/4.46*100)+'%'}}>{second} s</span>)}</div></div>
      </div>
    </div>
    <MovinCredit />
  </section>;
}
