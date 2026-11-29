import { it } from 'vitest';
import { SimulationEngine } from '../core/SimulationEngine';
import type { WorldState } from '../core/WorldState';
import { ZULRAH_PLAYER_START, ZulrahEncounter } from '../encounters/zulrah/ZulrahEncounter';
import { getZulrahState } from '../npcs/zulrah/zulrah';
import type { Coordinate } from '../types/simulation';
it('ticks', () => {
  const encounter = new ZulrahEncounter(1);
  const engine = new SimulationEngine({ encounter, startPos: [...ZULRAH_PLAYER_START] as Coordinate });
  engine.setMechanicsConfig({ infiniteHealth: true, zulrahRotation: '1' });
  const w = engine['worldState'] as WorldState;
  const out: string[] = [];
  let prevForm = '';
  for (let i = 0; i < 270; i++) {
    engine.advanceTick([24, 62]);
    const z = w.getNpcs().find((n) => n.id === 'zulrah');
    const s = z && getZulrahState(z);
    if (s && s.form + z!.hidden !== prevForm) { out.push(`${w.tick} form=${s.form} hidden=${z!.hidden} pos=${z!.position}`); prevForm = s.form + z!.hidden; }
    for (const ev of engine.getLastTickEvents()) {
      if (ev.type !== 'inferno_visual') continue;
      const e = ev as unknown as { animations?: { actorId: string; clipId: string }[]; projectiles?: { spotAnimId: number }[] };
      const a = e.animations?.find((x) => x.actorId === 'zulrah');
      if (a) out.push(`${w.tick} ${a.clipId} proj=${(e.projectiles ?? []).map((p) => p.spotAnimId).join(',')}`);
    }
  }
  process.stdout.write(`\nTICKS\n${out.join('\n')}\n`);
});
