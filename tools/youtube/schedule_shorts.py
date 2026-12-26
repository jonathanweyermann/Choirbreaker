"""Uploads the Choirbreaker Shorts to the @ChoirbreakerGame channel on a fixed schedule: three a day at 9, 10 and
11 AM Alberta time. The first two batches began on 2026-11-17, the third (one per level) on 2026-12-26. YouTube's API
quota allows about six uploads a day, so each run uploads at most MAX_PER_RUN clips, scheduled (private + publishAt)
for their slots, and records them in state.json. A Windows scheduled task runs this nightly until every clip is up.

    python tools/youtube/schedule_shorts.py            upload the next batch
    python tools/youtube/schedule_shorts.py --dry-run  show the plan (--all for every remaining slot)
"""
import json, sys, datetime as dt
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CLIPS = ROOT / 'tools' / 'playtest' / 'out' / 'shorts-sound'
STATE = Path(__file__).with_name('state.json')
TOKEN = Path.home() / '.youtube-mcp-science' / 'token.json'
CHANNEL = 'UC7154OUev44JJAZIxN4ygjA'  # Choirbreaker
LINK = 'https://jonathanweyermann.itch.io/choirbreaker'
TZ = dt.timezone(dt.timedelta(hours=-6))  # Alberta
FIRST_DAY = dt.date(2026, 11, 17)
HOURS = [9, 10, 11]
MAX_PER_RUN = 3  # one day's worth; the project's quota is shared with other channels' uploads
TAGS = ['Choirbreaker', 'indie game', 'space shooter', 'Descent', '6DOF', 'browser game', 'gamedev', 'retro shooter']

# file stem -> (title, one-line hook)
SHORTS = {
    '03-launch-silos': ("Diving into alien launch silos to kill their fighters", "Kill the fuel pumps, then go down the silos after the fighters racked at the bottom."),
    '04-cryo-vaults': ("Smashing alien cryo pods before the swarm wakes up", "Thousands of fighters sleep in the cold. Not for long."),
    '05-glacier-moon': ("Flying through ice caves on an alien glacier moon", "Crystal spires, frozen lakes and caves under the glacier."),
    '06-magma-works': ("Wrecking the alien foundry that builds the swarm", "Smelter cores, casting moulds and rivers of molten slag."),
    '07-magma-gorge': ("Diving into a 100m gorge of lava in my space shooter", "Smelter valves on the rims, pumps standing in the lava."),
    '08-signal-spire': ("BOSS: the Spire Overseer", "The spire runs every defense on the forge moon. Its Overseer holds the summit."),
    '09-storm-reef': ("Dogfighting in an alien storm", "Lightning, rain and swarm fighters over a storm sea."),
    '10-drowned-docks': ("Flying through flooded alien docks", "The docks went under. The guns didn't."),
    '11-tide-drum': ("A spinning drum world with its own tide", "Inside a rotating drum, where down is always outward."),
    '12-hive-warrens': ("BOSS: into the Hive Queen's nest", "The end of Episode I: down the warrens to the Hive Queen."),
    '13-brood-ark': ("BOSS: the Brood Ark", "Episode II begins on a ship full of things that should not hatch."),
    '14-tether-anchor': ("Cutting an alien space elevator", "A tether to orbit, and the anchor that holds it."),
    '15-orbital-garden': ("An alien garden in orbit, and we're burning it", "Their food grows in orbit. Not anymore."),
    '16-orbital-yards': ("Raiding the yards where the swarm is built", "Shipyards in orbit, full of half-built fighters."),
    '17-dune-wells': ("Dune wells on a desert world", "Wells sunk through the dunes, and what guards them."),
    '18-refinery-terraces': ("Fighting up refinery terraces cut into a cliff", "Terraces round a spur of rock, a refinery on every level."),
    '19-shepherd-moon': ("The shepherd moon that herds a planet's rings", "Their moon keeps the rings in line. Time to break it."),
    '20-ore-belt': ("Mining the alien ore belt, with cannons", "Asteroids, conveyors and the refinery at the heart of the belt."),
    '21-high-station': ("Boarding the alien high station", "A station high above the crown worlds."),
    '22-rift-lands': ("Flying a canyon through alien rift lands", "The ground split open, and they built inside it."),
    '23-crown-city': ("Attacking the alien capital: Crown City", "The city at the centre of the crown worlds."),
    '24-core-breach': ("BOSS: core breach", "The end of Episode II, at the core of the crown."),
    '25-dust-veil': ("Into the dust veil hiding their home system", "Episode III: Into the Void. Behind the dust, something is waiting."),
    '26-abyss-shaft': ("Diving down an endless alien shaft", "Straight down, as far as it goes."),
    '27-sunless-sea': ("A sunless sea on a world with no light", "Black water, and things moving under it."),
    '28-crystal-canyon': ("BOSS: the crystal canyon", "A canyon of crystal, and the guardian that lives there."),
    '29-suncatcher': ("Destroying the machine that catches a sun", "They wrapped a star to power the swarm."),
    '30-drift-foundry': ("A foundry drifting in deep space", "Where the void-ships are cast."),
    '31-reactor-spine': ("Flying the spine of an alien reactor", "Follow the spine to the reactor, then break it."),
    '32-trophy-field': ("The alien trophy field, and what's in it", "They keep trophies from every world they burned."),
    '33-mirror-archive': ("Inside the alien mirror archive", "An archive of everything they heard, and everyone they silenced."),
    '34-ash-mesas': ("Low flying over the ash mesas", "Mesas of ash, and the guns on top of them."),
    '35-choir-spires': ("The spires where the Choir sings", "The chord that called them to Earth comes from here."),
    '36-heart-of-the-void': ("FINAL BOSS: the heart of the Void", "The last sector. The voice that called the swarm to Earth."),
}

# Second batch: smoother, human-like flying (tools/playtest/out/shorts-smooth), one clip per sector from a random point
# mid-level. Uploaded after the first batch, continuing the same three-a-day slots. State keys are 'v2/<stem>'.
CLIPS2 = ROOT / 'tools' / 'playtest' / 'out' / 'shorts-smooth'
NAMES = {stem: stem.split('-', 1)[1].replace('-', ' ').title() for stem in SHORTS}
NAMES.update({'01-relay-station': 'Relay Station', '02-launch-silos': 'Launch Silos', '03-toxin-refinery': 'Toxin Refinery',
              '04-glacier-moon': 'Glacier Moon', '05-cryo-vaults': 'Cryo Vaults', '36-heart-of-the-void': 'Heart of the Void'})
HOOKS2 = {stem: hook for stem, (_, hook) in SHORTS.items()}
HOOKS2.update({'01-relay-station': "Sector 1. The swarm took the relay station, and it's the first thing we take back.",
               '02-launch-silos': 'Kill the fuel pumps, then go down the silos after the fighters racked at the bottom.',
               '03-toxin-refinery': 'A refinery full of toxic sludge, and the guns that guard it.',
               '04-glacier-moon': 'Crystal spires, frozen lakes and caves under the glacier.',
               '05-cryo-vaults': 'Thousands of fighters sleep in the cold. Not for long.'})
SHORTS2 = {f'v2/{p.stem[:-2]}': (f'Sector {int(p.stem[:2])}: {NAMES.get(p.stem[:-2], p.stem[3:-2].replace("-", " ").title())}, mid-run',
                                 HOOKS2.get(p.stem[:-2], 'Choirbreaker gameplay.'))
           for p in sorted(CLIPS2.glob('[0-9][0-9]-*-1.mp4'))}
ALL = {**{s: (SHORTS[s], CLIPS / f'{s}-1.mp4') for s in sorted(SHORTS)}, **{s: (SHORTS2[s], CLIPS2 / f'{s[3:]}-1.mp4') for s in sorted(SHORTS2)}}

# Third batch: one Short per level, cut from its best moments with its own voices and music, and the itch link on screen
# (tools/playtest/shorts). compose.mjs writes their titles to uploads.json. State keys are 'v3/<stem>'.
CLIPS3 = ROOT / 'tools' / 'playtest' / 'out' / 'shorts-levels'
UPLOADS3 = CLIPS3 / 'uploads.json'
FIRST_DAY3 = dt.date(2026, 12, 26)
SHORTS3 = {f'v3/{stem}': (title, HOOKS2.get(stem, 'Choirbreaker gameplay.')) for stem, title in (json.loads(UPLOADS3.read_text(encoding='utf-8')) if UPLOADS3.exists() else {}).items()}
OLD = len(ALL)
ALL.update({s: (SHORTS3[s], CLIPS3 / 'final' / f'{s[3:]}.mp4') for s in sorted(SHORTS3)})

def slot(i):
    first, i = (FIRST_DAY, i) if i < OLD else (FIRST_DAY3, i - OLD)
    day = first + dt.timedelta(days=i // len(HOURS))
    return dt.datetime(day.year, day.month, day.day, HOURS[i % len(HOURS)], tzinfo=TZ)

def description(hook, stem=''):
    if stem.startswith('v3/'):
        return (f"Play the free demo in your browser: {LINK}\n\n{hook}\n\n"
                f"Level {int(stem[3:5])} of 36 in Choirbreaker: Humanity's Last Stand, a full 3D space shooter. The first 4 levels are free.\n"
                "The voice lines use AI-generated voices.\n\n#indiegame #spaceshooter #descent #6dof #gamedev")
    return (f"{hook}\n\nChoirbreaker: Humanity's Last Stand. A full 3D space shooter that runs in your browser.\n"
            f"Free demo (first 4 sectors): link on the channel page, or search Choirbreaker on itch.io.\n{LINK}\n\n"
            "#indiegame #spaceshooter #descent #6dof #gamedev")

def main():
    dry = '--dry-run' in sys.argv
    state = json.loads(STATE.read_text()) if STATE.exists() else {}
    stems = list(ALL)  # first batch, then the smooth batch
    todo = [(i, s) for i, s in enumerate(stems) if s not in state][:MAX_PER_RUN]
    if not todo:
        print('All shorts uploaded.')
        if not dry:  # done: remove the nightly Windows task that runs this
            import subprocess
            subprocess.run(['schtasks', '/Delete', '/TN', 'Choirbreaker Shorts', '/F'], capture_output=True)
        return
    if dry:
        left = [(i, s) for i, s in enumerate(stems) if s not in state]
        for i, s in (left if '--all' in sys.argv else todo): print(slot(i).isoformat(), s, '|', ALL[s][0][0], '|', ALL[s][1].exists())
        return
    from google.oauth2.credentials import Credentials
    from google.auth.transport.requests import Request
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload
    creds = Credentials.from_authorized_user_file(str(TOKEN))
    if not creds.valid:
        creds.refresh(Request()); TOKEN.write_text(creds.to_json())
    yt = build('youtube', 'v3', credentials=creds)
    assert yt.channels().list(part='id', mine=True).execute()['items'][0]['id'] == CHANNEL, 'token is not for the Choirbreaker channel'
    now = dt.datetime.now(TZ)
    for i, stem in todo:
        when = slot(i)
        (title, hook), clip = ALL[stem]
        status = {'selfDeclaredMadeForKids': False}
        if when > now + dt.timedelta(minutes=20):
            status.update(privacyStatus='private', publishAt=when.astimezone(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'))
        else:
            status['privacyStatus'] = 'public'  # its slot has already passed: publish now
        body = {'snippet': {'title': f'{title} #shorts', 'description': description(hook, stem), 'tags': TAGS, 'categoryId': '20'}, 'status': status}
        req = yt.videos().insert(part='snippet,status', body=body,
                                 media_body=MediaFileUpload(str(clip), chunksize=8 * 1024 * 1024, resumable=True))
        try:
            res = None
            while res is None:
                _, res = req.next_chunk()
        except Exception as e:
            print('stopped:', e); break  # most likely the daily quota; the next run carries on
        state[stem] = {'id': res['id'], 'publishAt': when.isoformat()}
        STATE.write_text(json.dumps(state, indent=2))
        print('scheduled', stem, 'for', when.isoformat(), '-> https://youtube.com/shorts/' + res['id'], flush=True)

if __name__ == '__main__':
    main()
