import { HotelBrassusBackground } from './HotelBrassusBackground';
import { RestaurantBackground } from './RestaurantBackground';
import { DayPhotoLayer } from './DayPhotoLayer';
import { DAY_PHOTOS } from './dayPhoto';
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BackgroundVideo } from "./BackgroundVideo";
import { LuxuryBackground } from "../ftv-luxury/LuxuryBackground";
import { LUXURY_MODELS } from "../ftv-luxury/modelProjects";
import { createVillaEntry } from '../utils/villaEntry';

import { VenueBackground } from '../venues/VenueBackground';
import { VENUE_PROJECTS } from '../venues/state';

// A deployment changes the module URL, including its dependent assets.
const PLAN3D_VERSION = "2026-12-25-shades-5";

// Fond de page 3D (Three.js) à la place de la vidéo, pour les projets qui ont un plan 3D
// (public/plan3d/<id>.json). Le GUI tourne dans son iframe et n'est pas modifié : le module
// public/plan3d/plan3d.js lit ses feedbacks à travers la fenêtre de l'iframe (même origine).
export const PLAN3D_PROJECTS = {
  "villa-gemini-frequencetv": "/plan3d/villa-crans.json",
  "appartement-crans": "/plan3d/appartement-crans.json",
};

// Quand la 3D remplace la vidéo : une règle par cas (support affiché + largeur de fenêtre).
// Ailleurs, la vidéo de fond reste. Cas validés par Donatien au fil des tests (16/9/2026) :
// portable 14" -> smartphone seulement. Ajouter une ligne par cas ; bornes en px, optionnelles.
// A10 uses stable room slugs; the existing architectural model uses numeric IDs.
const A10_PLAN_ROOMS = {
  salon: 1, dining: 2, kitchen: 3, entrance: 4, "guest-wc": 5, laundry: 6,
  "master-bedroom": 7, "master-bath": 8, "tv-room": 10, "tv-bath": 11,
  landing: 12, "twin-bedroom": 13, "twin-bath": 14, "vip-bedroom": 15, "vip-bath": 16,
  terraces: 17,
};

export const PLAN3D_RULES = [
  { device: "phone" },                       // smartphone : toujours
];
export const plan3dEnabled = (projectId, device, windowW) =>
  !!(projectId === 'hotel-brassus' || projectId === 'sushi-bar-kyoto' || PLAN3D_PROJECTS[projectId] || LUXURY_MODELS[projectId] || VENUE_PROJECTS[projectId]) &&
  PLAN3D_RULES.some((r) => (!r.device || r.device === device) &&
    (r.minWidth === undefined || windowW >= r.minWidth) && (r.maxWidth === undefined || windowW <= r.maxWidth));

export const Plan3DBackground = (props) => props.projectId === 'hotel-brassus' ? <HotelBrassusBackground {...props} /> : props.projectId === 'sushi-bar-kyoto' ? <RestaurantBackground {...props} /> : VENUE_PROJECTS[props.projectId]
  ? <VenueBackground {...props} />
  : LUXURY_MODELS[props.projectId]
  ? <LuxuryBackground {...props} />
  : <VillaPlan3DBackground {...props} />;

// Measure the same free-space viewport for startup and subsequent navigation.
const villaViewport = (canvas, frame, stage) => {
  if (!canvas || !frame) return null;
  const c = canvas.getBoundingClientRect(), s = (frame.closest('.phone-device-frame') || frame).getBoundingClientRect();
  if (c.width < 40 || c.height < 40 || s.width < 20 || s.height < 20) return null;
  const side = stage?.querySelector('.workspace-device-sidebar');
  const limitR = side ? side.getBoundingClientRect().left - 24 : c.right - 16;
  const topEdge = Math.max(70, s.top - c.top + 8);
  const right = { x: s.right - c.left + 24, y: topEdge, w: limitR - s.right - 24, h: Math.min(c.height - topEdge - 24, s.height - 16) };
  const top = { x: 0, y: 70, w: Math.min(c.width, limitR - c.left), h: s.top - c.top - 86 };
  const zone = right.w >= 260 ? right : (top.h >= 220 ? top : null);
  const rect = zone && zone.w > 40 && zone.h > 40 ? zone : null;
  return { rect, signature: [c.width, c.height, ...(rect ? Object.values(rect) : [0, 0, 0, 0])].map(v => v.toFixed(1)).join(':') };
};

const VillaPlan3DBackground = ({ projectId, stageRef, guiFrameRef, tourSessionRef }) => {
  const canvasRef = useRef(null);
  const apiRef = useRef(null);
  const entryRef = useRef(null);
  const restartRef = useRef(null);
  const entrySessionRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [generation, setGeneration] = useState(0);   // incrémenté par le chien de garde pour reconstruire la scène
  const rebuildsRef = useRef(0);
  const session = tourSessionRef?.current;

  // Clicking Residential again creates a new tour session without unmounting
  // this model. Re-arm the presentation before paint, but do not rebuild 3D.
  useLayoutEffect(() => {
    if (session?.overview && entrySessionRef.current !== session) restartRef.current?.();
  }, [session]);

  // 1. Scène : chargée une fois par projet, disposée depuis le JSON
  useEffect(() => {
    let alive = true;
    setReady(false);
    const url = PLAN3D_PROJECTS[projectId];
    if (!url || !canvasRef.current) return undefined;
    (async () => {
      try {
        const [config, mod] = await Promise.all([
          fetch(`${url}?v=${PLAN3D_VERSION}`).then((r) => { if (!r.ok) throw new Error(`Plan ${r.status}`); return r.json(); }),
          import(/* @vite-ignore */ `/plan3d/plan3d.js?v=${PLAN3D_VERSION}`),
        ]);
        if (!alive) return;
        const api = mod.createPlan3D({ canvas: canvasRef.current, config, startOverview: tourSessionRef?.current.overview !== false, environmentTime: () => tourSessionRef?.current.seconds() });
        apiRef.current = api;
        const startEntry = () => {
          if (!alive || apiRef.current !== api) return;
          entryRef.current?.dispose();
          entrySessionRef.current = tourSessionRef?.current;
          if (window.__plan3d === api) delete window.__plan3d;
          if (canvasRef.current) canvasRef.current.style.opacity = '0';
          setReady(false);
          const overview = tourSessionRef?.current.overview !== false;
          api.holdOverview(overview);
          if (overview) { api.overview(); api.jump(); }
          // Jamais d'écran noir : si la présentation cadrée n'est pas prête en 4 s (photo lente, GUI qui tarde),
          // on montre quand même la toile et on consigne l'état pour diagnostic.
          const forceTimer = setTimeout(() => {
            if (!alive || apiRef.current !== api || entryRef.current !== entry || entry.ready) return;
            try { console.warn('[Plan3D] présentation forcée après 4 s', JSON.stringify({ layout: villaViewport(canvasRef.current, guiFrameRef?.current, stageRef?.current), photo: api.metrics()?.villaPhoto, navigation: api.navigation?.() })); } catch { /* diagnostic seulement */ }
            window.__plan3d = api; setReady(true); window.dispatchEvent(new Event('plan3d-ready'));
          }, 4000);
          const entry = createVillaEntry({
            api,
            measure: () => villaViewport(canvasRef.current, guiFrameRef?.current, stageRef?.current),
            isOverview: () => tourSessionRef?.current.overview !== false,
            onReady: () => {
              clearTimeout(forceTimer);
              if (!alive || apiRef.current !== api || entryRef.current !== entry) return;
              // Publish readiness only after the correctly framed image has
              // rendered. The tour cannot consume its overview wait while loading.
              window.__plan3d = api;
              setReady(true);
              window.dispatchEvent(new Event('plan3d-ready'));
            },
          });
          api.entry = entry;
          const originalDispose = entry.dispose.bind(entry);
          entry.dispose = () => { clearTimeout(forceTimer); originalDispose(); };
          entryRef.current = entry;
          entry.start();
        };
        restartRef.current = startEntry;
        startEntry();
      } catch (e) {
        console.warn('[Plan3D] scène indisponible', e);
        if (alive) setFailed(true);
      }
    })();
    return () => {
      alive = false;
      restartRef.current = null; entrySessionRef.current = null;
      entryRef.current?.dispose(); entryRef.current = null;
      if (apiRef.current) { apiRef.current.dispose(); if (window.__plan3d === apiRef.current) delete window.__plan3d; apiRef.current = null; }
    };
  }, [projectId, tourSessionRef, guiFrameRef, stageRef, generation]);

  // 1 bis. Chien de garde : contexte WebGL perdu ou plus aucune image rendue pendant 6 s (onglet visible)
  // -> reconstruction de la scène ; après trois reconstructions, repli sur la vidéo de fond.
  useEffect(() => {
    let lastFrames = -1, stalls = 0;
    const id = setInterval(() => {
      const api = apiRef.current;
      if (!api || document.hidden) { stalls = 0; return; }
      const frames = api.renderedFrames?.();
      const healthy = api.healthy ? api.healthy() : true;
      const stalled = healthy === false || (frames !== undefined && frames === lastFrames);
      lastFrames = frames;
      stalls = stalled ? stalls + 1 : 0;
      if (stalls < 2) return;
      stalls = 0;
      rebuildsRef.current += 1;
      console.warn('[Plan3D] rendu bloqué (' + (healthy === false ? 'contexte WebGL perdu' : 'aucune image') + '), reconstruction n° ' + rebuildsRef.current);
      if (rebuildsRef.current > 3) { setFailed(true); return; }
      setGeneration((g) => g + 1);
    }, 3000);
    return () => clearInterval(id);
  }, [projectId]);

  // 2. Liaison au GUI + cadrage. Only the initial presentation is instantaneous.
  useEffect(() => {
    let previousA10Room,feedbackWindow,feedbackDocument,feedbackRaf=0;
    const onFeedback=()=>{if(!feedbackRaf)feedbackRaf=requestAnimationFrame(()=>{feedbackRaf=0;tick();});};
    const tick = () => {
      const api = apiRef.current;
      if (!api) return;
      if (!tourSessionRef?.current.overview) api.holdOverview(false);
      const frame = guiFrameRef?.current;
      const win = frame && frame.contentWindow;
      if (projectId === "appartement-crans") {
        if(win&&(feedbackWindow!==win||feedbackDocument!==win.document)){
          feedbackWindow?.removeEventListener('a10-feedback',onFeedback);feedbackWindow=win;feedbackDocument=win.document;win.addEventListener('a10-feedback',onFeedback);
        }
        const bench = win?.A10Bench;
        const room = A10_PLAN_ROOMS[bench?.getRoom?.()];
        if (bench?.getState?.()) api.syncA10(bench.getState());
        if (room && room !== previousA10Room) {
          if (previousA10Room !== undefined || room !== A10_PLAN_ROOMS.salon) {
            if (tourSessionRef?.current) tourSessionRef.current.overview = false;
            api.holdOverview(false);
          }
          api.setRoom(room);
          previousA10Room = room;
        }
      } else if (win) api.attach(win);
      if (entryRef.current && !entryRef.current.ready) { entryRef.current.update(); return; }
      const layout = villaViewport(canvasRef.current, frame, stageRef?.current);
      api.setWindow(layout?.rect || null);
    };
    tick();
    const id = setInterval(tick, 100);
    let lastWheel = 0, accumulated = 0, direction = 0;
    const wheel = (e) => {
      if (e.ctrlKey || e.metaKey || !apiRef.current || e.target.closest("iframe,button,a,input,select,textarea,.workspace-device-sidebar,.phone-device-frame,.projects-strip")) return;
      const sign = Math.sign(e.deltaY);
      if (!sign || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (sign !== direction) accumulated = 0;
      direction = sign;
      accumulated += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      e.preventDefault();
      if (Math.abs(accumulated) < 36 || performance.now() - lastWheel < 650) return;
      lastWheel = performance.now(); accumulated = 0;
      if (sign > 0) apiRef.current.overview(); else apiRef.current.focusSelected();
    };
    const stage = stageRef?.current;
    const hoverFrame=document.createElement('div');
    hoverFrame.dataset.villaWindowHover='';
    hoverFrame.style.cssText='position:absolute;pointer-events:none;z-index:3;box-sizing:border-box;border:2px solid #E6CC94;opacity:0;transition:opacity .25s;';
    if(projectId==='villa-gemini-frequencetv')canvasRef.current?.parentElement?.append(hoverFrame);
    const hideHover=()=>{hoverFrame.style.opacity='0';};
    const hover=(e)=>{
      const canvas=canvasRef.current;
      if(!canvas||e.target.closest('iframe,button,a,input,select,textarea,.workspace-device-sidebar,.phone-device-frame,.projects-strip')){hideHover();return;}
      const rect=canvas.getBoundingClientRect(),hit=apiRef.current?.hover?.(e.clientX-rect.left,e.clientY-rect.top);
      if(!hit){hideHover();return;}
      Object.assign(hoverFrame.style,{left:hit.x+'px',top:hit.y+'px',width:hit.w+'px',height:hit.h+'px',opacity:'1'});
      hoverFrame.dataset.room=String(hit.id);
    };
    const click = (e) => {
      hideHover();
      if (e.ctrlKey || e.metaKey || e.button !== 0 || e.target.closest("iframe,button,a,input,select,textarea,.workspace-device-sidebar,.phone-device-frame,.projects-strip")) return;
      const canvas = canvasRef.current;
      if (!canvas || !apiRef.current) return;
      const rect = canvas.getBoundingClientRect();
      apiRef.current.click(e.clientX - rect.left, e.clientY - rect.top);
    };
    stage?.addEventListener('wheel', wheel, { passive: false });
    stage?.addEventListener('click', click);
    stage?.addEventListener('pointermove',hover);stage?.addEventListener('pointerleave',hideHover);
    window.addEventListener('resize', tick);
    window.addEventListener('plan3d-ready', tick);
    return () => { feedbackWindow?.removeEventListener('a10-feedback',onFeedback);cancelAnimationFrame(feedbackRaf);clearInterval(id); window.removeEventListener('resize', tick); window.removeEventListener('plan3d-ready', tick); stage?.removeEventListener('wheel', wheel); stage?.removeEventListener('click', click);stage?.removeEventListener('pointermove',hover);stage?.removeEventListener('pointerleave',hideHover);hoverFrame.remove(); };
  }, [projectId, stageRef, guiFrameRef, tourSessionRef]);

  if (failed) return <BackgroundVideo />;
  return (
    <>{!ready && <BackgroundVideo />}
    <div className="plan3d-bg-container villa-entry-background" data-ready={ready} aria-hidden="true">
      <canvas ref={canvasRef} className="plan3d-bg-canvas" style={{ opacity: ready ? 1 : 0, transition: 'opacity .5s ease' }} />
      {!ready && <span className="luxury-background-loading">Chargement du décor…</span>}
      {ready && DAY_PHOTOS[projectId] && <DayPhotoLayer projectId={projectId} stageRef={stageRef} guiFrameRef={guiFrameRef} tourSessionRef={tourSessionRef} />}
    </div>
    {projectId === 'villa-gemini-frequencetv' && ready && <button type="button" onClick={() => apiRef.current?.overview()} style={{position:'absolute',right:240,top:76,zIndex:4,padding:'8px 14px',borderRadius:20,border:'1px solid #ffffff35',background:'#141c24cc',color:'white',cursor:'pointer'}}>Vue générale</button>}
    </>
  );
};
