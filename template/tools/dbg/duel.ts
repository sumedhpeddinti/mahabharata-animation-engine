import { FX_DUEL_WIDE } from '../../src/mb/tests/fixtures';
import { resolveCamKey, shotLoc } from '../../src/mb/scene/Shot';
import { solveCamera, project } from '../../src/mb/world/camera';
const s = resolveCamKey(FX_DUEL_WIDE, shotLoc(FX_DUEL_WIDE), FX_DUEL_WIDE.cam[0], 1);
console.log(JSON.stringify(s));
const c = solveCamera(s);
console.log(project(c, -55, 0, 20), project(c, 55, 0, 20));
