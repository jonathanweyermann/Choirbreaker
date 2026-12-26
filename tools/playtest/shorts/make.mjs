// Records, assembles and checks one level, and notes it when it passes, so a run that is cut short carries on where it stopped.
//   node make.mjs 6 | 6c   (c: only assemble, from the shots already filmed)       sh pool.sh 2 make.mjs "6 4c 5c"
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import os from 'node:os';
import { here, work } from './stage.mjs';
os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); // whatever it starts runs behind the user's own programs
const level = String(parseInt(process.argv[2])), id = level.padStart(2, '0'), only = process.argv[2].endsWith('c'), done = join(work, 'done'); mkdirSync(done, { recursive: true });
const run = (cmd, ...args) => { const p = spawnSync(cmd, args, { cwd: here, encoding: 'utf8' }); if (p.status) { console.log(`${id} FAILED in ${args[0]}: ${(p.stderr || p.stdout).slice(-300)}`); process.exit(1); } return p.stdout.trim(); };
if (!existsSync(join(done, id))) {
  if (!only && !existsSync(join(done, `${id}-filmed`))) { run('node', 'film.mjs', level); writeFileSync(join(done, `${id}-filmed`), ''); }
  run('node', 'compose.mjs', level); const said = run('python', 'check.py', id); if (said.endsWith('OK')) writeFileSync(join(done, id), said); console.log(said);
}
