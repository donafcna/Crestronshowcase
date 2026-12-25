import React, { useCallback, useEffect, useRef, useState } from 'react';
import '../ftv-luxury/background.css';
import './restaurant-photo.css';
import { PHOTO_ZONES, createRestaurantPhoto } from './restaurantPhoto';

const channel = 'ftv-restaurant/v1';

// Photo de la zone par-dessus la maquette : chargée au premier affichage, arrêtée quand elle est cachée.
function RestaurantPhoto({ zoneId, active, levels, center, onReady }) {
  const canvasRef = useRef(null), engineRef = useRef(null), inputRef = useRef({ active, levels, center });
  const zone = PHOTO_ZONES[zoneId];

  useEffect(() => {
    let dead = false;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    createRestaurantPhoto(canvasRef.current, zone, { reducedMotion }).then(engine => {
      if (dead) { engine.destroy(); return; }
      engineRef.current = engine;
      engine.setCenter(inputRef.current.center);
      engine.setLevels(inputRef.current.levels);
      engine.setRunning(inputRef.current.active);
      onReady(zoneId);
    }).catch(error => console.warn('Décor photo indisponible, maquette 3D conservée.', error));
    return () => { dead = true; engineRef.current?.destroy(); engineRef.current = null; };
  }, [zone, zoneId, onReady]);

  useEffect(() => {
    inputRef.current = { active, levels, center };
    engineRef.current?.setCenter(center);
    engineRef.current?.setLevels(levels);
    engineRef.current?.setRunning(active);
  }, [active, levels, center]);

  return <canvas ref={canvasRef} className="restaurant-photo" data-zone={zoneId} data-active={active} role="img" aria-label={zone.alt} />;
}

export function RestaurantBackground({ stageRef }) {
  const frameRef = useRef(null);
  const lastStateRef = useRef(null);
  const lastWheelRef = useRef(0);
  const [ready, setReady] = useState(false);
  const [gui, setGui] = useState({ zone: 'exterior', zoneLevels: {} });
  const [opened, setOpened] = useState([]);          // zones photo déjà demandées
  const [loaded, setLoaded] = useState([]);          // zones photo prêtes à l'affichage
  const [center, setCenter] = useState(.5);          // milieu de l'espace libre à droite du téléphone
  const [overview, setOverview] = useState(false);   // molette vers le bas : domaine complet en 3D
  const photoReady = useCallback(id => setLoaded(all => all.includes(id) ? all : [...all, id]), []);
  const photo = !overview && loaded.includes(gui.zone) ? gui.zone : null;

  // Une fois le fondu terminé, la maquette cachée cesse de dessiner.
  const [resting, setResting] = useState(false);
  useEffect(() => {
    if (!photo) { setResting(false); return undefined; }
    const timer = setTimeout(() => setResting(true), 1000);
    return () => clearTimeout(timer);
  }, [photo]);

  useEffect(() => {
    const stage = stageRef.current, frame = frameRef.current;
    if (!stage || !frame) return undefined;
    const origin = location.origin;
    const send = (type, payload = {}) => frame.contentWindow?.postMessage({ channel, type, ...payload }, origin);
    const layout = () => {
      const canvas = frame.parentElement.getBoundingClientRect(); // l'iframe est retirée de l'affichage sous une photo
      const phone = stage.querySelector('.phone-device-frame')?.getBoundingClientRect();
      const side = stage.querySelector('.workspace-device-sidebar')?.getBoundingClientRect();
      if (!canvas.width || !canvas.height || !phone) return;
      const x = phone.right - canvas.left + 12;
      const y = Math.max(86, phone.top - canvas.top + 4);
      const right = side ? side.left - canvas.left - 10 : canvas.width - 18;
      setCenter(Math.round((x + right) / 2 / canvas.width * 200) / 200);
      send('viewport', { viewport: { x, y, w: Math.max(260, right - x), h: Math.max(220, Math.min(phone.height + 20, canvas.height - y - 18)) } });
    };
    const message = event => {
      if (event.origin === origin && event.source === frame.contentWindow && event.data?.channel === channel && event.data.type === 'ready') {
        setReady(true); layout();
        if (lastStateRef.current) send('state', lastStateRef.current);
      }
    };
    const control = event => {
      lastStateRef.current = event.detail || {};
      send('state', lastStateRef.current);
      const { zone, zoneLevels = {} } = lastStateRef.current;
      setGui(previous => { if (previous.zone !== zone) setOverview(false); return { zone, zoneLevels }; });
      if (PHOTO_ZONES[zone]) setOpened(all => all.includes(zone) ? all : [...all, zone]);
    };
    const wheel = event => {
      const now = performance.now();
      if (Math.abs(event.deltaY) < 3 || now - lastWheelRef.current < 550) return;
      lastWheelRef.current = now;
      send('view', { view: event.deltaY > 0 ? 'overview' : 'focus' });
      setOverview(event.deltaY > 0);
    };
    window.addEventListener('message', message);
    window.addEventListener('ftv-restaurant-control', control);
    window.addEventListener('resize', layout);
    stage.addEventListener('wheel', wheel, { passive: true });
    const observer = new ResizeObserver(layout); observer.observe(stage);
    const timer = setInterval(layout, 500);
    frame.addEventListener('load', layout);
    return () => {
      clearInterval(timer); observer.disconnect(); frame.removeEventListener('load', layout);
      window.removeEventListener('message', message); window.removeEventListener('ftv-restaurant-control', control); window.removeEventListener('resize', layout);
      stage.removeEventListener('wheel', wheel);
    };
  }, [stageRef]);

  return <div className="plan3d-bg-container luxury-background restaurant-background" data-ready={ready} data-photo={photo || undefined}>
    <iframe ref={frameRef} className="luxury-background-frame" style={resting ? { display: 'none' } : undefined} src="/restaurant-lumiere/model.html?v=2.2.10" title="Maquette 3D du restaurant Kyoto Gardens" tabIndex={-1} aria-hidden="true" />
    {opened.map(id => <RestaurantPhoto key={id} zoneId={id} active={photo === id} levels={gui.zoneLevels[id]} center={center} onReady={photoReady} />)}
    {!ready && !photo && <span className="luxury-background-loading" role="status">Création du restaurant 3D…</span>}
  </div>;
}
