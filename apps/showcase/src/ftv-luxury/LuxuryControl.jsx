import React, { useEffect, useRef } from 'react';
import { useGui3dTab } from '../hooks/useGui3dTab';

/** Shared, isolated GUI; keeps the showcase's existing device frame and routes. */
export function LuxuryControl({ projectId, deviceType = 'wallpanel', background3D = false, onControl }) {
  const frame = useRef(null);
  const { gui3dTab } = useGui3dTab();
  useEffect(() => {
    const handle = event => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const msg = event.data;
      if (msg?.channel !== 'ftv-luxury/v1' || msg.project !== projectId || msg.type !== 'control') return;
      const detail = { projectId, name: msg.control, value: msg.value, scope: msg.scope };
      onControl?.(detail);
      window.dispatchEvent(new CustomEvent('ftv:control', { detail }));
    };
    window.addEventListener('message', handle);
    return () => window.removeEventListener('message', handle);
  }, [projectId, onControl]);
  return React.createElement('iframe', {
    ref: frame,
    src: `/ftv-luxury/gui.html?project=${encodeURIComponent(projectId)}&device=${encodeURIComponent(deviceType)}${background3D ? '&background=1' : ''}${gui3dTab ? '&tab3d=1' : ''}`,
    title: `${projectId === 'yacht-monaco' ? 'Asteria' : 'Boutique Auralis'} — ${deviceType.startsWith('wallpanel') ? 'espaces et commandes' : projectId === 'yacht-monaco' ? 'commandes et vues photo' : 'commandes et visite 3D'}`,
    className: `ftv-luxury-interface ${deviceType}`,
    allow: 'fullscreen',
    style: { display: 'block', width: '100%', height: '100%', border: 0, background: '#0d201d' }
  });
}

