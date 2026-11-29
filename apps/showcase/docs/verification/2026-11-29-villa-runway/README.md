# Villa FTV — local candidate 2.3.63

Three silent looping Runway videos integrated into the shared television player:
- F1, 10 s: 77738ea6-095c-41d3-a5d1-ae0d8c407860
- Adventure, 10 s: bf9e187f-7bdc-4bdb-9470-a4b4f8aad265
- Tennis, 5 s: f0146474-ee55-46d4-971f-56987aed5045

1280x720, H.264 yuv420p, fast-start MP4, CRF23. Originals generated with Seedance 2.5 through Runway. Single generation request per clip; provider retried adventure internally. Approximately 750 Runway credits for the batch.

One shared video texture per requested programme; inactive clips paused. Procedural fallback remains if loading fails. F1 prewarming is paused. Audio halo removed from photorealistic shader and speaker rings hidden. Foliage displacement reduced to slow coherent gusts, existing architecture/trunk masks preserved.

Local GUI verification on 2026-11-29:
- Bar & Lounge: IPTV tennis visible, playback advances and loops; pause and resume operate through GUI.
- Bar & Lounge: SKY Q F1 visible and playing.
- Home Cinema: APPLE TV adventure visible and playing.
- Tennis 3s sample: 59.99 fps, p95 frame 16.8ms, max17ms.
- Adventure 3s sample: 60.22 fps, p95 frame16.8ms, max17.1ms.
- No page errors in these samples. These are local short samples, not a guarantee on all devices.
- Build and lint pass (existing lint warnings).

Local preview only; no commit, push or deployment for this batch.

## 2.3.64 — two tennis views
New Runway task a43c3553-c372-445b-ad91-64e129a32cbd, 5s, 150 credits. Requested sideline profile; generated camera is low courtside, looking from behind a baseline rather than strictly lateral. Kept as a complementary ground-level view, not an exact profile.
Combined original overhead 0–5s and new court-level 5–10s into tennis-two-angles.mp4 (881991 bytes,1280x720,24fps,H264 faststart). Shared programme mapping replaces tennis everywhere using TVStage. Browser verified both views on Bar & Lounge and Salon, playback crossing10s back to0, no reported errors. 3s sample:59.98fps,p9517.2ms,max17.7ms. Build passed. Local only.

## 2.3.66 local candidate
Football source preserved, 10s original plus 10s Runway continuation (415a0cc2-7d78-4678-b52e-0245e227b34a). Visual frames confirm matching stadium, kits and starting ball position; two reds enter the passing triangle and apply pressure. 20s silent H264 faststart, 2489366 bytes. Source mapping Swisscom football restored; IPTV remains tennis. Local GUI reports duration20, ready4, playing, no errors. No new publication.
