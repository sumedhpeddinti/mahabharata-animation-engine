import { FILM_GITA } from '../../src/mb/episodes/gita/film';
import { evalActor } from '../../src/mb/scene/actor';
import { shotCamera } from '../../src/mb/scene/Shot';
for (const fs of FILM_GITA.shots) {
  const t = fs.offset + fs.dur * 0.6;
  const cam = shotCamera(fs.shot, t);
  const out = (fs.shot.actors ?? []).filter((a) => a.id === 'arjuna' || a.id === 'krishna').map((a) => { const s = evalActor(fs.shot, a, t); return `${a.id} yaw ${s.yaw.toFixed(0)} pos ${s.x.toFixed(1)},${s.z.toFixed(1)}`; });
  console.log(fs.shot.id, 't', t.toFixed(1), 'camYaw', (cam.spec.yaw ?? 0).toFixed(0), out.join(' | '));
}
