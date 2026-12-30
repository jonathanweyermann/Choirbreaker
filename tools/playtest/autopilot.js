// Radix autopilot. Injected by playtest.mjs into index.html?debug, it flies the ship objective to objective with the
// game's own controls (the touch stick, thrust, brake and fire), shooting objective targets and the padlocks on chain
// gates in its way. In 'god' mode the ship takes no damage and only fights what the route needs, which checks that a
// sector can be finished by flying it. In 'combat' mode damage is on and it fights whatever shoots at it, which gives a
// rough feel for where a sector is hard.
//
// Routes are planned on a 3D grid over the sector's open space: one node per map cell across, one every 2.5 units up.
// A node is open when the ship fits there with room to spare. The planner runs Dijkstra from the ship to the nearest
// node that satisfies the goal (in range of a target with a clear shot, inside a reach radius, or at the exit), then
// the pilot flies the path, cutting corners wherever the straight line is clear.
(() => {
  const R = window.radix;
  // In a cylinder the map wraps round east to west, so differences in x are taken the short way round; on a moon that can be
  // flown all the way round (`roam`) it wraps north to south as well.
  let AROUND = 0, ROAMS = false;
  const sub = (a, b) => {
    const d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    if (AROUND) d[0] -= AROUND * Math.round(d[0] / AROUND);
    if (ROAMS) d[2] -= AROUND * Math.round(d[2] / AROUND);
    return d;
  };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dist = (a, b) => Math.hypot(...sub(a, b));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const DT = 1 / 60, BOLT_SPEED = 140;

  // ---- The planning grid --------------------------------------------------------------------------------------------
  let G = null;
  function buildGrid() {
    const g = R.grid, W = g.w, D = g.d, { open, floorY } = R.cells;
    let lo = Infinity;
    for (let gz = 0; gz < D; gz++) for (let gx = 0; gx < W; gx++) {
      const i = gz * W + gx;
      if (open[i] && Number.isFinite(floorY[i])) lo = Math.min(lo, floorY[i]);
    }
    if (Number.isFinite(g.spaceFloor)) lo = Math.min(lo, g.spaceFloor);
    // A whole moon is planned over nodes twice as far apart, or the grid would not fit in memory.
    ROAMS = !!R.roams;
    const wide = ROAMS ? 2 : 1, y0 = lo + 2, dy = 2.5 * wide, H = Math.max(1, Math.ceil((g.top - 2 - y0) / dy) + 1), NW = W / wide, ND = D / wide, N = NW * ND * H;
    AROUND = R.level.cylinder || ROAMS ? W * g.cell : 0;
    G = { W: NW, D: ND, H, N, y0, dy, x0: g.x0, z0: g.z0, cell: g.cell * wide, state: new Uint8Array(N), cost: new Float32Array(N), from: new Int32Array(N), closed: new Uint8Array(N) };
  }
  const nodePos = (n) => {
    const gx = n % G.W, gz = Math.floor(n / G.W) % G.D, k = Math.floor(n / (G.W * G.D));
    return [G.x0 + (gx + 0.5) * G.cell, G.y0 + k * G.dy, G.z0 + (gz + 0.5) * G.cell];
  };
  // Room to spare: the ship fits a little wider than it needs, and a little above and below.
  const roomy = (p) => R.shipFits(p, 1.6) && !R.insideGirder(p, 1.8) && R.cells.freeAt(p[0], p[1] + 1.3, p[2], 1) && R.cells.freeAt(p[0], p[1] - 1.3, p[2], 1);
  const flyable = (p) => R.shipFits(p, 1.0) && !R.insideGirder(p, 1.2);
  // Over a whole moon's hills and mountains the ship flies with some air below it wherever it can.
  const airy = (p) => !ROAMS || R.cells.freeAt(p[0], p[1] - 6, p[2]);
  // Only just room: what the planner falls back to when no roomy route exists (a squeeze a player would scrape through).
  const tightFit = (p) => R.shipFits(p, 0.9) && !R.insideGirder(p, 1.0);
  function nodeFree(n) {
    const s = G.state[n];
    if (s) return s === 1;
    const ok = G.tight ? tightFit(nodePos(n)) : roomy(nodePos(n));
    G.state[n] = ok ? 1 : 2;
    return ok;
  }
  function nodeNear(p) {
    const wrapX = (x) => AROUND ? ((x % G.W) + G.W) % G.W : x, wrapZ = (z) => ROAMS ? ((z % G.D) + G.D) % G.D : z;
    const gx = wrapX(Math.floor((p[0] - G.x0) / G.cell)), gz = Math.floor((p[2] - G.z0) / G.cell), k = Math.round((p[1] - G.y0) / G.dy);
    let best = -1, bestGap = Infinity;
    for (let r = 0; r <= 3 && best < 0; r++)
      for (let dk = -r * 2; dk <= r * 2; dk++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        const x = wrapX(gx + dx), z = wrapZ(gz + dz), kk = k + dk;
        if (x < 0 || z < 0 || kk < 0 || x >= G.W || z >= G.D || kk >= G.H) continue;
        const n = (kk * G.D + z) * G.W + x;
        if (!nodeFree(n)) continue;
        const gap = dist(nodePos(n), p);
        if (gap < bestGap) { bestGap = gap; best = n; }
      }
    return best;
  }
  // Ten neighbours: the eight around in the same layer, and straight up and down.
  const STEPS = [];
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) STEPS.push([dx, dz, 0]);
  STEPS.push([0, 0, 1], [0, 0, -1]);
  // A*: `toward` estimates the distance left to the goal, which keeps the search from flooding the open sky.
  function plan(fromPos, isGoal, toward = () => 0, limit = 2500000) {
    const start = nodeNear(fromPos);
    if (start < 0) return null;
    const { cost, from, closed } = G;
    cost.fill(Infinity); from.fill(-1); closed.fill(0);
    // The heap is kept in flat arrays: a search of a whole open sector holds millions of entries, too many for objects.
    const heap = G.heap ||= { size: 0, rank: new Float32Array(1 << 16), node: new Int32Array(1 << 16), cost: new Float32Array(1 << 16) };
    heap.size = 0;
    const swap = (i, j) => { for (const list of [heap.rank, heap.node, heap.cost]) { const v = list[i]; list[i] = list[j]; list[j] = v; } };
    const push = (n, c) => {
      if (heap.size === heap.rank.length) for (const [key, Kind] of [['rank', Float32Array], ['node', Int32Array], ['cost', Float32Array]]) { const more = new Kind(heap.size * 2); more.set(heap[key]); heap[key] = more; }
      let i = heap.size++;
      heap.rank[i] = c + 2 * toward(nodePos(n)); heap.node[i] = n; heap.cost[i] = c;
      while (i > 0) { const p = (i - 1) >> 1; if (heap.rank[p] <= heap.rank[i]) break; swap(p, i); i = p; }
    }, pop = () => {
      const top = [heap.node[0], heap.cost[0]]; heap.size--;
      if (heap.size) {
        swap(0, heap.size);
        for (let i = 0; ;) {
          const l = i * 2 + 1, r = l + 1; let m = i;
          if (l < heap.size && heap.rank[l] < heap.rank[m]) m = l;
          if (r < heap.size && heap.rank[r] < heap.rank[m]) m = r;
          if (m === i) break; swap(m, i); i = m;
        }
      }
      return top;
    };
    cost[start] = 0; push(start, 0);
    let seen = 0;
    while (heap.size && seen < limit) {
      const [n, c] = pop();
      if (closed[n] || c > cost[n]) continue;
      closed[n] = 1; seen++;
      const p = nodePos(n);
      if (isGoal(p)) {
        const path = [];
        for (let m = n; m >= 0; m = from[m]) path.push(nodePos(m));
        return { path: path.reverse(), seen };
      }
      const gx = n % G.W, gz = Math.floor(n / G.W) % G.D, k = Math.floor(n / (G.W * G.D));
      for (const [dx, dz, dk] of STEPS) {
        const x = AROUND ? (gx + dx + G.W) % G.W : gx + dx, z = ROAMS ? (gz + dz + G.D) % G.D : gz + dz, kk = k + dk;
        if (x < 0 || z < 0 || kk < 0 || x >= G.W || z >= G.D || kk >= G.H) continue;
        const m = (kk * G.D + z) * G.W + x;
        if (!nodeFree(m)) continue;
        // A diagonal step needs both of the side cells open too, so the path never clips a corner.
        if (dx && dz && (!nodeFree((k * G.D + gz) * G.W + x) || !nodeFree((k * G.D + z) * G.W + gx))) continue;
        // With the nodes further apart something can stand between two of them.
        if (ROAMS && !(G.tight ? tightFit : roomy)([p[0] + dx * G.cell / 2, p[1] + dk * G.dy / 2, p[2] + dz * G.cell / 2])) continue;
        // Updraft columns push the ship up: going down one is slow, so the planner keeps out of them unless there is no other way.
        const q = nodePos(m), lift = R.cells.ventAt(q[0], q[2], q[1]) && dk <= 0 ? G.cell * 6 : 0;
        const step = (dk ? G.dy : (dx && dz ? G.cell * Math.SQRT2 : G.cell)) * (airy(q) ? 1 : 3) + lift, next = c + step;
        if (!closed[m] && next < cost[m]) { cost[m] = next; from[m] = n; push(m, next); }
      }
    }
    return { path: null, seen };
  }
  // A fine search for squeezes the planning grid is too coarse to see: 1.25-unit steps, testing the ship's true size.
  function finePlan(fromPos, isGoal, toward, limit = 500000) {
    const h = 1.25, fit = (p) => R.shipFits(p) && !R.insideGirder(p, 0.8);
    const at = (i, j, k) => [fromPos[0] + i * h, fromPos[1] + j * h, fromPos[2] + k * h];
    const cost = new Map(), from = new Map(), heap = [];
    const push = (key, c, p) => {
      heap.push([c + 2 * toward(p), key, c]);
      for (let i = heap.length - 1; i > 0;) { const q = (i - 1) >> 1; if (heap[q][0] <= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; }
    };
    const pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) { heap[0] = last; for (let i = 0; ;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } }
      return top;
    };
    cost.set('0,0,0', 0); push('0,0,0', 0, fromPos);
    const closed = new Set();
    while (heap.length && closed.size < limit) {
      const [, key, c] = pop();
      if (closed.has(key)) continue;
      closed.add(key);
      const [i, j, k] = key.split(',').map(Number), p = at(i, j, k);
      if (isGoal(p)) {
        const path = [];
        for (let m = key; m; m = from.get(m)) { const [a, b, d] = m.split(',').map(Number); path.push(at(a, b, d)); }
        // Keep every fourth point: the pilot cuts corners between them where it can.
        return path.reverse().filter((q, n, all) => n % 4 === 0 || n === all.length - 1);
      }
      for (const [di, dj, dk] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const nk = `${i + di},${j + dj},${k + dk}`;
        if (closed.has(nk)) continue;
        const q = at(i + di, j + dj, k + dk);
        if (!fit(q)) { closed.add(nk); continue; }
        // Squeezing along a wall costs more, so the path keeps clear of them wherever there is room.
        const next = c + (flyable(q) ? h : h * 4);
        if (next < (cost.get(nk) ?? Infinity)) { cost.set(nk, next); from.set(nk, key); push(nk, next, q); }
      }
    }
    return null;
  }
  // Line of sight, taken the short way round in a cylinder.
  const los = (point, from) => {
    const d = sub(point, from), len = Math.hypot(...d);
    return len < 3 || R.lineOfSight(add(from, mul(d, (len - 2.5) / len)), from);
  };
  // The ship can't pitch past about 77 degrees, so a firing spot must not look too steeply up or down at the target.
  const shallow = (p, at) => { const d = sub(at, p); return Math.abs(d[1]) < Math.hypot(d[0], d[2]) * 2.5; };
  const segmentClear = (a, b, high = false) => {
    const steps = Math.ceil(dist(a, b) / 1.5);
    if (high) for (let i = 4; i <= steps; i++) if (!airy(add(a, mul(sub(b, a), i / steps)))) return false;
    for (let i = 1; i <= steps; i++) if (!flyable(add(a, mul(sub(b, a), i / steps)))) return false;
    return true;
  };

  // ---- State ---------------------------------------------------------------------------------------------------------
  let S = null;
  const ship = () => R.ship;
  const live = (e) => e && e.hp > 0;
  const zoneAt = (p) => R.zoneAt(p[0], p[2], p[1]);
  const gateOf = (lock) => R.gates.find(g => g.locks.includes(lock));
  function hull() { return Math.round(R.health); }
  function event(type, detail = {}) {
    const pos = ship().position.map(v => Math.round(v));
    const entry = { type, t: +S.t.toFixed(1), objective: R.objective, goal: R.objectives[R.objective]?.text || null, zone: zoneAt(ship().position)?.name || null,
      health: hull(), shield: Math.round(R.shield), pos, ...detail };
    S.log.push(entry);
    return entry;
  }

  function begin(index, mode = 'god', opts = {}) {
    R.debugFlags.hold = true; R.debugFlags.god = mode === 'god';
    R.startSector(index); R.fly();
    Object.assign(R.touch, { steerX: 0, steerY: 0, thrust: false, brake: false, fire: false }); R.keys.clear(); R.firing = false;
    buildGrid();
    // One step, so the HUD shows this sector's area and objective before the first picture.
    R.step(DT);
    S = { index, mode, t: 0, log: [], path: null, wp: 0, task: null, replans: 0, stalled: 0, progressAt: 0, bestLeft: Infinity, zones: new Set(),
      lastShot: -99, legStart: { t: 0, health: 100, shield: R.shield }, legs: [], ignore: new Map(), lastObjective: R.objective, aimedAt: new Set(),
      sealedSum: sealedCount(), done: null, fightStart: 0, fightFoe: null, firedAt: 0, foeHp: 0,
      smooth: !!opts.smooth, sx: 0, sy: 0 };
    const goals = R.objectives.map(g => g.text);
    return { title: R.level.title, name: R.level.name, index, mode, objectives: goals, start: event('start') };
  }
  // What stands in the way: sealed cells, and fans that have not torn themselves apart.
  function sealedCount() { let n = 0; for (const v of R.sealed) n += v; return n + (R.spinners || []).filter(s => s.kind === 'fan' && !s.gone).length; }

  // ---- Choosing what to do next --------------------------------------------------------------------------------------
  // The current goal as a task: a thing to shoot (with where it is), a place to reach, or the exit.
  function goalTask() {
    const goal = R.objectives[R.objective];
    if (!goal || goal.kind === 'exit') return { kind: 'reach', at: R.exitCenter(), radius: 4, label: 'EXIT' };
    if (goal.kind === 'reach') return { kind: 'reach', at: goal.at, radius: goal.radius * 0.7, label: goal.text };
    if (goal.kind === 'scan') return { kind: 'reach', at: goal.at, radius: goal.radius * 0.6, hold: true, label: goal.text };
    // Guarding the Requiem: keep station above it; whoever goes for it is dealt with by threat().
    if (goal.kind === 'defend') return R.requiem ? { kind: 'reach', at: add(R.requiem.at, [0, 22, 12]), radius: 12, hold: true, follow: S.t + 3, label: goal.text } : { kind: 'wait', label: goal.text };
    if (goal.kind === 'gate') {
      const gate = R.gates[goal.gate], lock = gate.locks.find(live);
      // Doors without locks: fetch a power cell and throw it (the missile key), or stand before the door while a charge burns
      // or a siege gun shoots at the ship.
      if (goal.how === 'cell' && !gate.opening) {
        if (R.heldCell()) return { kind: 'shoot', target: { position: R.doorFace(gate).find(p => R.shipFits(add(p, gate.normal.map(v => v * 16)), 2)) || R.doorFront(gate, 1), get hp() { return gate.opening || !R.heldCell() ? 0 : 1; } }, lock: true, crack: true, label: goal.text };
        const cell = (goal.cells || []).filter(c => c.state === 'rest').sort((a, b) => dist(a.at, ship().position) - dist(b.at, ship().position))[0];
        return cell ? { kind: 'reach', at: cell.at, radius: 5, label: 'POWER CELL' } : { kind: 'wait', label: goal.text };
      }
      if (goal.how && !gate.opening) return { kind: 'reach', at: R.doorFront(gate, 9), radius: 4, hold: true, label: goal.text };
      return lock ? { kind: 'shoot', target: lock, lock: true, label: goal.text } : { kind: 'wait', label: goal.text };
    }
    // The Suncatcher's beam: shoot the lens the light has reached until it is set, then wait for the tower to give.
    if (goal.kind === 'beam') { const lens = goal.enemies.find(e => e.turns > 0); return lens ? { kind: 'shoot', target: lens, label: goal.text } : { kind: 'wait', label: goal.text }; }
    // Destroy: the nearest target left that has not just been set aside, or the aegis shielding it.
    const left = goal.enemies.filter(e => live(e) && !e.plated).sort((a, b) => dist(a.position, ship().position) - dist(b.position, ship().position));
    if (!left.length) return { kind: 'wait', label: goal.text };
    const target = left.find(e => !(S.ignore.get(e) > S.t)) || left[0];
    if (live(target.shieldedBy)) return { kind: 'shoot', target: target.shieldedBy, label: 'AEGIS SHIELDING ' + (target.title || target.type) };
    return { kind: 'shoot', target, label: target.title || target.type.toUpperCase() };
  }
  // Not too close either: the side barrels' bolts cross about 60 units out, so up close they pass either side of a small target.
  const shootRange = (task) => task.lock ? 26 : task.close ? 22 : 34;
  const towardTask = (task) => task.kind === 'reach'
    ? (p) => Math.max(0, dist(p, task.at) - task.radius)
    : (p) => Math.max(0, dist(p, task.target.position) - shootRange(task));
  // The long bosses are solid from end to end: keep clear of the ends of their hulls.
  const HULL_REACH = { keeper: 16, overseer: 16, queen: 24, carrier: 27 };
  const goalTest = (task) => task.kind === 'reach'
    ? (p) => dist(p, task.at) < task.radius
    : (p) => { const at = task.target.position; return dist(p, at) < shootRange(task) && dist(p, at) > (HULL_REACH[task.target.type] || 12) && shallow(p, at) && los(at, p); };

  // When the goal can't be reached, the way is probably shut by a chain gate. Try the closed gates nearest the goal first
  // (the one nearest the ship may be a side door whose locks face the other way), and break the first one the ship can
  // get a shot at.
  function lockTask(goalAt) {
    const center = (g) => [(g.x0 + g.x1) / 2, (g.door.y0 + g.door.y1) / 2, (g.z0 + g.z1) / 2];
    const gates = R.gates.filter(g => g.kind === 'chain' && !g.opening && g.locks.some(live) && !(S.ignore.get(g) > S.t))
      .sort((a, b) => goalAt ? dist(center(a), goalAt) - dist(center(b), goalAt) : 0);
    for (const gate of goalAt ? gates : [null]) {
      const locks = (gate ? [gate] : gates).flatMap(g => g.locks.filter(live));
      if (!locks.length) continue;
      const near = (p) => locks.some(l => dist(p, l.position) < 26 && los(l.position, p));
      const toward = (p) => Math.max(0, Math.min(...locks.map(l => dist(p, l.position))) - 26);
      // Past a squeeze the coarse grid can't see: search finely for the locks instead.
      const path = plan(ship().position, near, toward, 600000)?.path || finePlan(ship().position, near, toward, 250000);
      if (!path) continue;
      const end = path[path.length - 1];
      const lock = locks.filter(l => dist(end, l.position) < 26 && los(l.position, end)).sort((a, b) => dist(end, a.position) - dist(end, b.position))[0];
      return { kind: 'shoot', target: lock, lock: true, gate, label: 'CHAIN GATE LOCK', path, detour: true };
    }
    return null;
  }

  // A reinforced wall gives way only to missiles: go to a spot facing one and fire missiles at it.
  function crackTask() {
    if (!R.missileAmmo) return null;
    const walls = R.gates.filter(g => g.kind === 'cracked' && !g.opening).map(g => ({ gate: g, position: [(g.door.x0 + g.door.x1) / 2, (g.door.y0 + g.door.y1) / 2, (g.door.z0 + g.door.z1) / 2] }));
    if (!walls.length) return null;
    const near = (p, w) => dist(p, w.position) < 24 && dist(p, w.position) > 8 && shallow(p, w.position) && los(w.position, p);
    const toward = (p) => Math.max(0, Math.min(...walls.map(w => dist(p, w.position))) - 24);
    let path = plan(ship().position, (p) => walls.some(w => near(p, w)), toward, 600000)?.path;
    if (!path) path = finePlan(ship().position, (p) => walls.some(w => near(p, w)), toward, 400000);
    if (!path) return null;
    const end = path[path.length - 1], wall = walls.filter(w => near(end, w)).sort((a, b) => dist(end, a.position) - dist(end, b.position))[0];
    const target = { position: wall.position, get hp() { return wall.gate.opening ? 0 : 1; } };
    return { kind: 'shoot', target, crack: true, label: 'REINFORCED WALL', path };
  }
  function replan(why) {
    const task = goalTask();
    S.task = task; S.path = null; S.wp = 0; S.bestLeft = Infinity; S.progressAt = S.t; S.firedAt = 0; S.planAt = task.target ? task.target.position.slice() : null;
    if (task.kind === 'wait') return true;
    // A gate is still sliding open: wait for it, rather than search a whole open sector for a way round.
    if (R.gates.some(g => g.opening && g.open < 1)) { S.task = { kind: 'wait', label: 'GATE OPENING' }; return true; }
    if ((R.spinners || []).some(s => s.kind === 'fan' && !s.gone && !R.enemies.some(e => e.title === s.motor && live(e)))) { S.task = { kind: 'wait', label: 'FAN BREAKING UP' }; return true; }
    // Already in place?
    if (goalTest(task)(ship().position)) { S.path = [ship().position.slice()]; return true; }
    // A quick search first: A* finds a reachable goal fast. If it fails, look for a chain gate to break, and only then
    // search everything the ship can reach.
    const quick = plan(ship().position, goalTest(task), towardTask(task), 300000);
    if (quick?.path) { S.noRouteAt = 0; S.path = quick.path; return true; }
    const detour = lockTask(task.at || task.target?.position);
    if (detour) { S.noRouteAt = 0; S.task = detour; S.path = detour.path; event('detour', { why: why || 'goal not reachable', toward: task.label }); return true; }
    const full = plan(ship().position, goalTest(task), towardTask(task));
    if (full?.path) { S.noRouteAt = 0; S.path = full.path; return true; }
    // No roomy route: try again with only the room the ship really needs, and note the squeeze.
    G.tight = true; G.state.fill(0);
    const squeeze = plan(ship().position, goalTest(task), towardTask(task));
    G.tight = false; G.state.fill(0);
    if (squeeze?.path) { S.noRouteAt = 0; S.path = squeeze.path; event('squeeze', { toward: task.label }); return true; }
    const fine = finePlan(ship().position, goalTest(task), towardTask(task));
    if (fine) { S.noRouteAt = 0; S.path = fine; event('squeeze', { toward: task.label, fine: true }); return true; }
    const crack = crackTask();
    if (crack) { S.noRouteAt = 0; S.task = crack; S.path = crack.path; event('detour', { why: 'reinforced wall', toward: task.label }); return true; }
    // A gate still swinging open may be the way through: wait for it.
    if (R.gates.some(g => g.opening && g.open < 1)) { S.task = { kind: 'wait', label: 'GATE OPENING' }; return true; }
    // Nothing yet: a boss's gate can open a moment after it dies. Wait a little, planning again, before giving up.
    if (!S.noRouteAt) S.noRouteAt = S.t;
    if (S.t - S.noRouteAt < 12) { S.task = { kind: 'wait', label: 'NO ROUTE YET' }; return true; }
    return false;
  }

  // ---- Flying ----------------------------------------------------------------------------------------------------------
  function steer(point, speed) {
    const s = ship(), d = sub(point, s.position);
    const yawTo = Math.atan2(d[0], d[2]), pitchTo = clamp(Math.atan2(d[1], Math.hypot(d[0], d[2])), -1.3, 1.3);
    const ey = wrap(yawTo - s.yaw), ep = pitchTo - s.pitch;
    R.touch.steerX = clamp(ey * 2.5, -1, 1);
    R.touch.steerY = clamp(-ep * 2.5, -1, 1);
    const want = Math.abs(ey) + Math.abs(ep) > 0.6 ? Math.min(speed, 4) : speed;
    R.touch.thrust = s.speed < want - 1; R.touch.brake = s.speed > want + 1;
    return Math.abs(ey) + Math.abs(ep);
  }
  function followPath() {
    const s = ship(), path = S.path;
    // Cut ahead to the farthest point on the path in a clear straight line, a few times a second.
    if (Math.round(S.t * 60) % 6 === 0) {
      S.recover = null;
      let found = false;
      for (let j = Math.min(path.length - 1, S.wp + 14); j >= S.wp; j--) if (segmentClear(s.position, path[j], j > S.wp + 1)) { S.wp = j; found = true; break; }
      // Knocked off the path onto a corner: head for the nearest path point in clear view, or else the middle of this cell.
      if (!found) {
        const seen = path.map((q, j) => [j, dist(q, s.position)]).filter(([j, d]) => d < 25 && segmentClear(s.position, path[j])).sort((a, b) => a[1] - b[1])[0];
        if (seen) S.wp = seen[0];
        else { const n = nodeNear(s.position); if (n >= 0) S.recover = nodePos(n); }
      }
    }
    if (S.wp < path.length - 1 && dist(s.position, path[S.wp]) < 3) S.wp++;
    if (S.recover) { steer(S.recover, 4); if (dist(s.position, S.recover) < 1.5) S.recover = null; return false; }
    const aim = path[S.wp];
    let left = dist(s.position, aim);
    for (let k = S.wp; k + 1 < path.length; k++) left += dist(path[k], path[k + 1]);
    // Slow down for the last stretch and in tight places.
    const tight = !R.cells.freeAt(s.position[0], s.position[1], s.position[2], 4);
    // Inside an updraft only real speed gets the ship down through it.
    const inLift = R.cells.ventAt(s.position[0], s.position[2], s.position[1]);
    const speed = inLift ? 34 : clamp(left * 0.8, 6, tight ? 14 : S.mode === 'god' ? 34 : 26);
    steer(aim, speed);
    if (left < S.bestLeft - 2) { S.bestLeft = left; S.progressAt = S.t; }
    return S.wp >= path.length - 1 && dist(s.position, aim) < 3.5;
  }
  const seen = (p) => (R.level.moon || R.level.cylinder) && R.bend ? R.bend(add(ship().position, sub(p, ship().position)), ship().position) : p;
  function leadPoint(enemy) {
    const s = ship(), t = dist(enemy.position, s.position) / BOLT_SPEED, v = enemy.velocity || [0, 0, 0];
    return add(enemy.position, mul(v, t));
  }
  // Point at the target, hold still and fire when the nose is on it.
  function attack(target) {
    const flank = flankPoint(target);
    if (flank) { R.firing = false; steer(flank, 8); return false; }
    // Bolts fly straight in the bent view of a moon or cylinder, so aim at where the target appears, not where it is on the map.
    const s = ship(), aimAt = seen(target.velocity ? leadPoint(target) : target.position), d = sub(aimAt, s.position);
    const yawTo = Math.atan2(d[0], d[2]), pitchTo = Math.atan2(d[1], Math.hypot(d[0], d[2]));
    if (Math.abs(pitchTo) > 1.15) {
      // Straight above or below it: slide out to a shallower angle first.
      const flat = Math.hypot(d[0], d[2]) || 1, away = flat > 0.5 ? [-d[0] / flat, 0, -d[2] / flat] : [1, 0, 0];
      R.firing = false; steer(add(target.position, add(mul(away, 16), [0, -Math.sign(d[1]) * 6, 0])), 6);
      return false;
    }
    const ey = wrap(yawTo - s.yaw), ep = pitchTo - s.pitch;
    R.touch.steerX = clamp(ey * 3, -1, 1); R.touch.steerY = clamp(-ep * 3, -1, 1);
    const gap = dist(target.position, s.position), want = gap > 30 ? 6 : gap < 10 ? 0 : 2;
    R.touch.thrust = s.speed < want - 0.5; R.touch.brake = s.speed > want + 0.5;
    // Too close: back off by sliding up and away while keeping the nose on it.
    R.keys.delete('s'); if (gap < 10) R.keys.add('s');
    const onTarget = Math.abs(ey) < Math.max(0.03, 1.2 / gap) && Math.abs(ep) < Math.max(0.03, 1.2 / gap) && los(target.position, s.position);
    R.firing = onTarget;
    return onTarget;
  }
  // A dogfight: keep sliding sideways and up and down in a slow box while firing, so return fire has to track the ship.
  const DODGE = ['a', 'd', 'w', 's'];
  function dodge(on) {
    for (const key of DODGE) R.keys.delete(key);
    if (!on || S.smooth) return; // smooth mode is for video, with damage off: no jinking needed
    // Only slide toward open space: walls cost hull.
    const s = ship(), right = [Math.cos(s.yaw), 0, -Math.sin(s.yaw)], dirs = { a: mul(right, -1), d: right, w: [0, 1, 0], s: [0, -1, 0] };
    const roomFor = (key) => [2.5, 5, 7].every(r => flyable(add(s.position, mul(dirs[key], r))));
    const order = ['a', 'w', 'd', 's'], start = Math.floor(S.t / (S.smooth ? 3.5 : 1.1)) % 4;
    for (let i = 0; i < 4; i++) { const key = order[(start + i) % 4]; if (roomFor(key)) { R.keys.add(key); return; } }
  }
  // A shield bearer's barrier is a disc fixed in place facing where the ship was when it went up; bolts from in front stop
  // on it. Smooth mode (video) swings round to the side instead, which drops the shield (more than ~65 degrees round).
  function flankPoint(foe) {
    if (foe.guard) S.guardSeen = Math.max(S.guardSeen || 0, foe.guardUp || 0);
    if (!S.smooth || !foe.guard || !(foe.guardUp > 0.3) || !foe.guardDir) return null;
    const p = ship().position, from = sub(p, foe.guardCenter), n = foe.guardDir;
    const along = from[0] * n[0] + from[1] * n[1] + from[2] * n[2];
    if (along < Math.hypot(...from) * 0.3) return null; // already round the edge
    const flat = Math.hypot(n[0], n[2]) || 1, side = [-n[2] / flat, 0, n[0] / flat], r = clamp(dist(p, foe.position), 14, 24);
    // Keep circling the way we started, unless that side is a wall.
    const order = S.flankSide ? [S.flankSide, -S.flankSide] : [1, -1];
    S.flankTries = (S.flankTries || 0) + 1;
    // Round either side, nearer in if the room is tight, or over the top.
    const spots = [];
    for (const f of [1, 0.6]) for (const k of order) spots.push([k, add(foe.position, add(mul(side, k * r * f), mul(n, r * f * 0.25)))]);
    spots.push([order[0], add(foe.position, add([0, r * 0.7, 0], mul(n, r * 0.2)))]);
    for (const [k, at] of spots) {
      if (flyable(at) && segmentClear(p, at)) { if (!S.flankSide) S.flanks = (S.flanks || 0) + 1; S.flankSide = k; return at; }
    }
    return null;
  }
  function fight(foe) {
    const flank = flankPoint(foe);
    if (flank) { R.firing = false; R.keys.delete('c'); steer(flank, 10); return; }
    S.flankSide = 0;
    const s = ship(), aimAt = seen(leadPoint(foe)), d = sub(aimAt, s.position);
    const ey = wrap(Math.atan2(d[0], d[2]) - s.yaw), ep = Math.atan2(d[1], Math.hypot(d[0], d[2])) - s.pitch;
    R.touch.steerX = clamp(ey * 3, -1, 1); R.touch.steerY = clamp(-ep * 3, -1, 1);
    const gap = dist(foe.position, s.position), want = gap > 35 ? 10 : gap < 15 ? 0 : 4;
    R.touch.thrust = s.speed < want - 0.5; R.touch.brake = s.speed > want + 0.5;
    dodge(true);
    R.firing = Math.abs(ey) < Math.max(0.06, 2.5 / gap) && Math.abs(ep) < Math.max(0.06, 2.5 / gap) && los(foe.position, s.position);
    // Smooth mode (video): now and then, with the nose on a foe at a fair range, send a missile for some variety.
    R.keys.delete('c');
    if (S.smooth && R.firing && R.missileAmmo > 0 && gap > 14 && S.t - (S.missileAt || 0) > 7) { R.keys.add('c'); S.missileAt = S.t; }
    // Chasing a foe that won't line up: after a couple of seconds without a shot, send a missile after it; after a few
    // more, give up on it and get on with the sector rather than circling.
    if (S.smooth) {
      if (R.firing || S.fightFoe !== foe) S.lastFiredAt = S.t;
      const idle = S.t - (S.lastFiredAt ?? S.t);
      if (idle > 2.5 && R.missileAmmo > 0 && S.t - (S.missileAt || 0) > 3 && los(foe.position, s.position)) { R.keys.add('c'); S.missileAt = S.t; }
      if (idle > 6) { S.ignore.set(foe, S.t + 20); S.lastFiredAt = S.t; }
    }
  }

  // In combat mode, anything shooting at the ship nearby is dealt with first.
  function threat() {
    const goalNow = R.objectives[R.objective];
    if (goalNow?.kind === 'defend') {
      const raiders = R.enemies.filter(e => live(e) && e.prey && !(S.ignore.get(e) > S.t) && dist(e.position, ship().position) < 110 && los(e.position, ship().position));
      if (raiders.length) return raiders.sort((a, b) => dist(a.position, ship().position) - dist(b.position, ship().position))[0];
    }
    if (S.mode !== 'combat' || S.task?.hold) return null;
    const s = ship();
    // In smooth mode, stay on the current foe while it is alive and in view rather than swinging to whichever is nearest.
    const cur = S.fightFoe;
    if (S.smooth && cur && live(cur) && !cur.cloaked && !((S.ignore.get(cur) || 0) > S.t) && dist(cur.position, s.position) < 70 && los(cur.position, s.position)) return cur;
    let best = null, bestGap = 55;
    for (const e of R.enemies) {
      if (!live(e) || e.hacked || e.cloaked || e.target || ['pylon', 'egg', 'mine', 'mite', 'relay', 'node', 'core'].includes(e.type)) continue;
      if ((S.ignore.get(e) || 0) > S.t) continue;
      const gap = dist(e.position, s.position);
      if (gap < bestGap && los(e.position, s.position)) { bestGap = gap; best = e; }
    }
    return best;
  }

  // Runs down a courier in sight: nose on it, flat out, firing.
  function pursue(foe) {
    const s = ship(), d = sub(leadPoint(foe), s.position), ey = wrap(Math.atan2(d[0], d[2]) - s.yaw), ep = Math.atan2(d[1], Math.hypot(d[0], d[2])) - s.pitch, gap = dist(foe.position, s.position);
    R.touch.steerX = clamp(ey * 3, -1, 1); R.touch.steerY = clamp(-ep * 3, -1, 1);
    R.touch.thrust = gap > 25; R.touch.brake = gap < 15;
    R.firing = Math.abs(ey) < Math.max(0.05, 2 / gap) && Math.abs(ep) < Math.max(0.05, 2 / gap);
  }

  // ---- The main loop -------------------------------------------------------------------------------------------------
  // Runs the game until something worth a screenshot happens, the time runs out, or about four seconds of real time pass.
  function run(maxSeconds = 30, limitSeconds = 900, every = 30) {
    if (S.done) return { done: S.done, ...S.log[S.log.length - 1] };
    const wallStart = performance.now(), until = S.t + maxSeconds;
    if (!S.task) if (!replan()) return finish('stuck', { why: 'no route to the first goal' });
    while (S.t < until && performance.now() - wallStart < 4000) {
      // Finished, dead, or out of time?
      if (R.warping) return finish('exit', { time: Math.round(R.sectorTime), kills: R.kills });
      if (R.destroyed) return finish('died', { lastLeg: S.task?.label, foe: S.fightFoe?.type || null });
      if (!S.lowHull && hull() < 35) { S.lowHull = true; S.lastShot = S.t; return { shot: true, ...event('low-hull', { foe: S.fightFoe?.type || null }) }; }
      if (S.t > limitSeconds) return finish('timeout', { why: `still on objective ${R.objective + 1} after ${limitSeconds}s` });
      // An objective done: note the leg and move on.
      if (R.objective !== S.lastObjective) {
        const leg = { objective: S.lastObjective, goal: R.objectives[S.lastObjective]?.text, seconds: +(S.t - S.legStart.t).toFixed(1),
          hullLost: S.legStart.health - hull(), shieldLost: Math.max(0, Math.round(S.legStart.shield - R.shield)) };
        S.legs.push(leg); S.legStart = { t: S.t, health: hull(), shield: R.shield }; S.lastObjective = R.objective;
        R.firing = false;
        if (!replan()) return finish('stuck', { why: `no route to ${goalTask().label}` });
        S.lastShot = S.t;
        return { shot: true, ...event('objective', { completed: leg.goal, seconds: leg.seconds }) };
      }
      // A gate opened somewhere: the open space changed, so forget what was learned about it.
      const sealedNow = sealedCount();
      if (sealedNow !== S.sealedSum) { S.sealedSum = sealedNow; G.state.fill(0); replan('gate opened'); }
      // Wearing down the foe it is fighting is progress too, however long that takes.
      const foeNow = S.fightFoe && live(S.fightFoe) ? S.fightFoe.hp : 0;
      if (foeNow < S.wornHp && S.fightFoe === S.wornFoe) { S.progressAt = S.t; S.stalled = 0; }
      S.wornFoe = S.fightFoe; S.wornHp = foeNow;
      // A new named area.
      const zone = zoneAt(ship().position);
      if (zone && !S.zones.has(zone.name)) { S.zones.add(zone.name); S.lastShot = S.t; return { shot: true, ...event('zone', { name: zone.name }) }; }

      if (S.unstick && S.t < S.unstick.until) {
        R.keys.add(S.unstick.key);
        if (live(S.unstick.foe)) attack(S.unstick.foe); else { R.firing = false; R.touch.thrust = false; R.touch.brake = true; }
        step();
        continue;
      }
      if (S.unstick) { R.keys.delete(S.unstick.key); S.unstick = null; R.firing = false; }
      const foe = threat(), runner = ['chase', 'convoy'].includes(R.objectives[R.objective]?.kind) ? R.objectives[R.objective].enemies.filter(e => live(e) && !e.plated)
        .sort((a, b) => dist(a.position, ship().position) - dist(b.position, ship().position))[0] : null;
      if (runner && dist(runner.position, ship().position) < 130 && segmentClear(ship().position, add(ship().position, mul(sub(runner.position, ship().position), Math.min(1, 40 / dist(runner.position, ship().position)))))) {
        pursue(runner); S.progressAt = S.t; S.chased = true;
      } else if (foe) {
        if (S.fightFoe !== foe) { S.fightFoe = foe; S.fightStart = S.t; }
        fight(foe);
        if (S.t - S.fightStart > (S.smooth ? 10 : 15)) { S.ignore.set(foe, S.t + 20); S.fightFoe = null; }
      } else {
        if (S.fightFoe) dodge(false);
        S.fightFoe = null;
        const task = S.task;
        if (S.chased || (task.follow && S.t > task.follow)) { S.chased = false; R.firing = false; replan('it moved'); step(); continue; }
        if (runner && S.planAt && dist(runner.position, S.planAt) > 60) { replan('it moved'); step(); continue; }
        if (task.kind === 'wait') {
          R.firing = false; R.touch.thrust = false; R.touch.brake = true; R.touch.steerX = 0; R.touch.steerY = 0;
          if (S.t - S.progressAt > 4) replan();
        } else if (task.kind === 'shoot' && !live(task.target)) {
          R.firing = false; replan();
        } else {
          const arrived = S.path && (S.wp >= S.path.length - 1) && dist(ship().position, S.path[S.path.length - 1]) < 3.5;
          const inPlace = task.kind === 'shoot' && goalTest(task)(ship().position);
          if (task.kind === 'shoot' && arrived && !inPlace && !(S.firedAt && los(task.target.position, ship().position))) {
            // At the end of the path but the shot is blocked (drifted onto a corner, or the target moved): settle onto the
            // planned spot, and plan again if that doesn't do it.
            R.firing = false;
            const end = S.path[S.path.length - 1];
            if (dist(ship().position, end) > 1.2) steer(end, 3);
            else if (S.t - S.progressAt > 2) {
              // Blocked twice running: leave this one for a while and go for another.
              if (S.blocked === task.target) S.ignore.set(task.target, S.t + 20);
              S.blocked = task.target;
              replan('no clear shot');
            }
          } else if (task.kind === 'shoot' && (inPlace || arrived)) {
            const onTarget = attack(task.target);
            R.keys.delete('c');
            if (onTarget && task.crack && Math.round(S.t * 60) % 45 === 0) R.keys.add('c');
            if (onTarget) {
              if (!S.firedAt) { S.firedAt = S.t; S.foeHp = task.target.hp; }
              if (!S.aimedAt.has(task.target)) {
                S.aimedAt.add(task.target); S.lastShot = S.t;
                return { shot: true, ...event('target', { name: task.label, gap: Math.round(dist(task.target.position, ship().position)) }) };
              }
            }
            // Firing for a while with no effect: get closer, or it was out of reach after all. A shield ring takes a while to turn.
            if (S.firedAt && S.t - S.firedAt > (task.target.ward ? 14 : 6)) {
              if (task.target.hp < S.foeHp) { S.firedAt = S.t; S.foeHp = task.target.hp; }
              else { S.firedAt = 0; task.close = true; event('no-damage', { name: task.label }); const r = plan(ship().position, goalTest(task), towardTask(task)); S.path = r?.path || S.path; S.wp = 0; }
            }
            if (!inPlace && S.planAt && dist(task.target.position, S.planAt) > 8) replan('target moved');
          } else if (task.kind === 'reach' && dist(ship().position, task.at) < task.radius) {
            R.firing = false; steer(task.at, 4);
            if (task.hold) S.progressAt = S.t;
          } else if (S.path) {
            R.firing = false; S.firedAt = 0;
            followPath();
          }
        }
        // No progress for a while: plan again from here, and give up after enough tries.
        if (S.task.kind !== 'wait' && !S.firedAt && S.t - S.progressAt > 6) {
          S.stalled++;
          // Note what is next to the ship: an enemy hovering in the way is the usual culprit.
          const blocker = R.enemies.filter(e => live(e) && dist(e.position, ship().position) < 14).sort((a, b) => dist(a.position, ship().position) - dist(b.position, ship().position))[0];
          event('stalled', { tries: S.stalled, toward: S.task.label, blocker: blocker ? blocker.type : null });
          if (S.stalled >= 6) return finish('stuck', { why: `no progress toward ${S.task.label}` });
          // A gate whose locks it still can't get at after shaking loose is set aside for a while, so the next plan tries another.
          if (S.task.detour && S.task.gate && (S.balked === S.task.gate || !S.task.gate.locks.some(live))) S.ignore.set(S.task.gate, S.t + 60);
          S.balked = S.task.gate || null;
          // Shake loose: shoot whatever is in the way and slide sideways or up for a moment.
          S.unstick = { until: S.t + 2.5, key: ['a', 'd', 'w'][S.stalled % 3], foe: blocker || null };
          if (!replan('stalled')) return finish('stuck', { why: `no route to ${goalTask().label}` });
        }
        if (S.t - S.progressAt < 1 && S.stalled && S.bestLeft < 10) S.stalled = 0;
      }
      step();
      if (S.t - S.lastShot > every) { S.lastShot = S.t; return { shot: true, ...event('flight') }; }
    }
    return { tick: true, t: +S.t.toFixed(1) };
  }
  // Smooth mode, for video: the stick eases toward where the pilot wants it, the way a thumb does, instead of slamming
  // from stop to stop. Turns are gentler and never full lock, so the camera sweeps rather than snaps.
  function step() {
    if (S.smooth) {
      // Near a wall the pilot reacts quickly and turns hard, so the easing never carries it into the wall.
      const p = ship().position, tight = !R.cells.freeAt(p[0], p[1], p[2], 5);
      const k = 1 - Math.exp(-DT / (tight ? 0.06 : 0.22)), cap = tight ? 1 : 0.7;
      S.sx += (clamp(R.touch.steerX, -cap, cap) - S.sx) * k; S.sy += (clamp(R.touch.steerY, -cap, cap) - S.sy) * k;
      R.touch.steerX = S.sx; R.touch.steerY = S.sy;
      // Keep off the walls: when one side is close and the other is open, slide away from it, as a player would.
      if (S.pushKey) { R.keys.delete(S.pushKey); S.pushKey = null; }
      if (!S.unstick) {
        const s = ship(), right = [Math.cos(s.yaw), 0, -Math.sin(s.yaw)];
        const near = (d) => [1.5, 3, 4.5].some(r => !flyable(add(s.position, mul(d, r))));
        const pairs = [[right, 'a'], [mul(right, -1), 'd'], [[0, -1, 0], 'w'], [[0, 1, 0], 's']];
        for (const [d, key] of pairs) if (near(d) && !near(mul(d, -1))) { R.keys.add(key); S.pushKey = key; break; }
      }
    }
    R.step(DT); S.t += DT;
  }
  function finish(type, detail) {
    R.firing = false; Object.assign(R.touch, { steerX: 0, steerY: 0, thrust: false, brake: false });
    const leg = { objective: R.objective, goal: R.objectives[R.objective]?.text || 'EXIT', seconds: +(S.t - S.legStart.t).toFixed(1), hullLost: S.legStart.health - hull(),
      shieldLost: Math.max(0, Math.round(S.legStart.shield - R.shield)), ended: type };
    S.legs.push(leg);
    const entry = event(type, detail);
    S.done = type;
    return { shot: true, done: type, ...entry };
  }
  function report() { return { title: R.level.title, mode: S.mode, result: S.done, seconds: +S.t.toFixed(1), legs: S.legs, log: S.log }; }

  window.autopilot = { begin, run, report, plan, finePlan, grid: () => G, state: () => S, roomy, flyable, segmentClear };
})();
