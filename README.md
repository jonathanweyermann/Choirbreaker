# Choirbreaker: Humanity's Last Stand

A tiny dependency-free 3D space-flight prototype drawn with terminal characters.

## Run in a browser

Open `play/index.html` in a browser that supports WebGL 2. No installation or web server is needed. The game opens on a short story page (the menu theme starts once you tap or press a key), then a menu where you can continue, start a new game, pick a difficulty, choose any sector you have reached, and see the arsenal tier list. Starting a sector, from the menu or through a warp gate, first shows a mission briefing: a map of the episode's part of the Nadir system (the outer worlds, the crown worlds round Omega, or the hidden worlds inside the Void) with the route from the last target to the next and the targets cleared so far this episode, and a few sentences on what the last sector achieved and what this one has to. Press LAUNCH or Enter to fly. The full story is in [STORY.md](STORY.md). Click the game to capture the mouse; Esc releases it and opens the menu, which pauses the game.

**Phones and tablets:** play it at https://jonathanweyermann.github.io/Choirbreaker/play/ with the device held sideways. On touch screens the game shows on-screen controls and a smaller cockpit. Touch anywhere on the left half of the screen and drag to steer; the stick appears under your thumb and reads the direction from where you first touched. Push up to climb, and the nose eases back to level when you let go. The PITCH button in the menu flips this to the mouse's inverted style. Hold THRUST or BRAKE to change speed, which stays where you leave it. Hold FIRE to shoot, and tap MSL to launch a missile. MAP, MENU, WAY and VIEW sit at the top right, and the menu has a FULL SCREEN button. Strafing is keyboard only. Switching apps pauses the game. Add `?touch` to the address to force the touch controls on, `?desktop` to turn them off, or `?debugtouch` to show the raw touch coordinates on screen.

**Graphics:** the menu has HIGH, MEDIUM and LOW settings and shows your frame rate in flight. HIGH renders at up to twice the screen's pixel density with 16 dynamic lights; MEDIUM at the screen's own resolution with 8. Both draw the scene into a high-range buffer and finish it with one tone curve, a light bloom and a vignette, and out in the open both draw shadows cast by the sun (sharper on HIGH); HIGH adds light shafts where the sun comes past walls and towers. LOW runs at 60% resolution with 4 lights, flat lighting without bump mapping or highlights, no clouds and fewer glows, which is about three to four times faster on weak graphics chips. Destroyed craft break into tumbling, burning wreckage at every setting, with fewer pieces on MEDIUM and LOW. LOW also turns off antialiasing once the page is reloaded. If the frame rate stays under 24 after a few seconds of flight, the game suggests LOW.

**Options:** the OPTIONS button in the menu has music and effects volume, mouse and gamepad speed, screen shake (at zero it also turns off the split-second freeze on big kills), the view (nose, cockpit or chase), mouse and gamepad pitch (normal or inverted) and every key. Click an action and press its new key; a key taken from another action is named so you can give that one another. Esc and the mouse buttons are fixed. Options are kept in the save, so a save code carries them too. New pilots start with normal mouse pitch; a save from before this option existed keeps the inverted pitch it had.

**Gamepad:** a standard pad (Xbox or PlayStation layout) works as soon as you press a button on it. The right stick steers and the left stick strafes. RT fires, LT launches missiles, RB accelerates, LB brakes (double-tap to flip), and holding A gives full thrust. L3 and R3 roll, Y shows the map and START opens the menu. A tap of BACK shows the way, and holding it changes the view. B dashes the way the left stick points, the D-pad fires aegis (up), EMP (right), overdrive (down) and turncoat (left), and X switches weapons (hold it for the singularity). In menus the D-pad moves and A presses; after a crash A restarts from the checkpoint and X from the sector's start.

**Difficulty:** Easy spawns about two thirds as many enemies, lets 60% of incoming damage through, and enemies aim where you are. Normal enemies have 25% more health than on Easy and aim partly ahead of a moving ship. Hard gives them 50% more health than Easy, spawns 30% more enemies than Normal, deals 35% more damage, and enemies lead their shots almost fully. Realistic is Hard with twice the health on every enemy, bosses included, and a third of the shield on your ship. Changing it mid-flight changes damage, aim, enemy health and your shield at once, and enemy numbers from the next sector you start.

**Progress** is saved in the browser (localStorage) as you enter each sector: the last sector you flew, your difficulty, the launcher and missiles you last entered each sector with, and the best weapons you have ever reached (shown in the menu's tier list). Your level, weapons and skills belong to the campaign and are saved at every kill. Picking a sector from the menu starts it with all of that and a full hull. Move the mouse to steer. Hold the left mouse button to fire the cannon, and press C to launch seeker missiles. Hold the right mouse button for full thrust; when you let go the ship drops back to the speed it had before. The weapons make short synthesized sounds.

The keyboard controls, all of which can be changed in OPTIONS, are W/A/S/D to strafe up, left, down, and right, Up to pitch down, Down to pitch up, Left/Right to turn, Q/E to roll, X to accelerate, Z to brake, F/J to fire, C to launch a missile, Tab to toggle the map, G to show the way, V to change the view, T or the mouse wheel to switch weapons, P to pause, and M to toggle music. Steering and strafing follow the ship's own tilt: with the ship rolled on its side, pitching up moves the nose the way the top of the ship points. The ship keeps whatever tilt you give it and does not level itself, except on touch, which has no roll buttons. Keys 1 to 5 fire any active powers you have bought (see Upgrades). Space also accelerates. Shoot hostile ships and the explosive barrels on the floor; barrel blasts also damage nearby enemies. The sky is visible, but a flight boundary prevents escape above the walls. Solid walls block your view and shots. The cockpit shows radar, shield, hull, speed, heading, altitude, sector, cannon tier, missile count (with the salvo size once the launcher is upgraded), target counts, and the name of the current area. A blue shield soaks up the first few hits before the hull takes damage; it holds about a third of a full hull, starts recharging four seconds after the last hit at 7% a second, and stops at half (see Shield fragments). Every hit shakes the view, harder for bigger hits. Hits that only reach the shield flash the screen edge blue with a crackling force-field sound; hits that reach the hull land with a heavy metal crunch, shake the view harder and wash the screen red. An arc round the reticle shows which way to turn to face whoever hit you, blue if the shield took it and red if the hull did, with a second arc outside it when they are behind you and a thin ring when they are dead ahead. Your own shots mark the reticle too: short pale ticks and a tick of sound for a hit, flat blue bars for a shot a shield stopped, and a red burst with a two-note chime for a kill. If the hull reaches zero you are destroyed. Opening any gate or destroying a boss saves a checkpoint, so press R (or tap FIRE on a touch screen) to restart from the last one: the enemies you destroyed stay destroyed, used barrels and pickups stay gone, opened gates stay open, and you get back the launcher and missiles you had then with at least 60% hull. Shift+R restarts the sector from its start with those you entered it with. Levels earned before the crash are kept either way.

### Sectors

There are thirty-six sectors in three episodes of twelve, and each episode ends on a boss. Each sector ends at a green warp gate; fly through it to move on to the next sector. The radar always shows the gate's bearing as a blinking green dot, pinned to the rim when the gate is out of range. Each warp repairs 25% of the hull and refills the shield, and your weapons and missiles carry over. Each sector has its own music, look and sky, with its own banded planet hanging over it, some open with a short objective, and enemies get a little tougher in every later sector, up to about two and a third times as tough in the last. Each warp opens a results screen with the hostiles you destroyed, the secrets you found (hidden panels and reinforced walls), the hull you lost and your time, and a medal for each; the menu keeps your best time and medals for each sector. After the thirty-sixth sector the game shows your run: the sector you started from, the total flight time and the hostiles destroyed. Press R to fly again from the start.

#### Episode I: Landfall

Delta-9, Epsilon-5 and the surface of Tau-3, ending on the Hive Queen.

1. **DELTA-9 Relay Station**: tight corridors between tall rooms, each lit in its own colour. From the entry hangar, under a long skylight, a chained gate opens into the control hub: a drum sunk well below its doors, with the relay control on a pillar in the middle, two turning rings above it and its signal running up as a beam of light through the open crown. Routes then run east across a round cooling pond on a narrow walkway and through a computer annex, a canyon of server stacks joined by catwalks, or west through a yard stacked with cargo containers and a hidden armory. Both lead to the coolant hall and to a long gallery with skylights you can fly out of, over the station's roof, and back in through. Shutting down the relay control leaves the station on its backup reactor, with the lamps dimmed and red alarms pulsing. Destroying that reactor, on its stand in the coolant hall, puts the lamps out and blows out a wall, opening a trench across the roof to the uplink court. The court can also be reached by the exit approach, behind a chained gate and a slow laser grid. From there a covered stair climbs to the antenna field, an open plain around a glowing mast with raised platforms, girders at two heights and a reinforced wall hiding a relay vault. Another way to the field runs from the coolant hall through a chained coolant tunnel with a laser grid and a transformer yard with an updraft vent. A chained stair at the far end rises to the uplink dish and the warp gate. Its objectives: shut down the relay control, destroy the backup reactor, destroy the three mast relays standing on the antenna field and its platforms, shoot the locks on the dish stair, destroy the uplink emitter, a horn at the bottom of the dish, then reach the gate on the dish. The relays and the emitter send up beams that show where they are.
2. **DELTA-9 Launch Silos**: an open plain under a sulphur-yellow sky, with mountains on the horizon and ridges to the east and west, with sludge pools in its hollows. A pipeline lies in splayed cradles, running north from the refinery past three pump pads, each fed by a branch pipe, a farm of pressure spheres stands beside it, and four silos are sunk seventy units into the ground, each ringed by open blast petals with a gantry tower beside it and an updraft vent in its floor to lift you back out. Its objectives: hover over the tank farm in disguise and read the launch schedule, destroy the three fuel pumps, dive into each silo and destroy the fighter racked nose up in its cradle at the bottom beside the launch rails, shoot the locks off the launch bunker, destroy the launch control console among the console banks inside, then reach the launch gate under its gantry. A reinforced wall seals an ammunition shed.
3. **DELTA-9 Toxin Refinery**: a rusted refinery of round tanks and pools joined by ducts. Walkways cross a round settling basin, and chained gates lead east to a filter room and a tank farm of domed storage tanks, and north, through a duct with a laser grid, to the barrel-roofed refinery hall with its sludge vats. A lancer snipes from the tank yard to the west, which has its own chained gate into the hall. Two secret panels hide supply caches, and a final gate opens onto the outflow pool and its warp gate. Pipes rise and run along the filter room's walls. Its objectives: burn the two fuel vats, tanks standing in the rimmed sludge pools of the refinery hall that keep burning once hit, destroy the two scrubber drums on the shelves by the scrubber towers, where intake fans turn round the stacks, then ride the flare stack, ribbed with rusted hoops and glowing at its lip, up to the gate.
4. **EPSILON-5B Glacier Moon**: a frozen moon twice the usual size, curving away to a close horizon. Crystal spire fields stand among frozen lakes, craters and ice boulders, a high glacier ridge has ice caves carved under it, reached by cuttings in its flanks, arches and great blades of ice rise from the plain, and a walled research base stands to the west. Its objectives: shatter four cryo pylons held up on twisted stands, enter the ice caves and destroy three coolant pumps, break into the research base, destroy its three core samples, each in a rack beside an instrument console, kill the Cold Keeper that wakes by the launch gate, then leave through it.
5. **EPSILON-5 Cryo Vaults**: frozen, mostly roofed vaults with ice walls and floors. A chained corridor opens into a barrel-vaulted hall of glowing crystal pillars, with stairs climbing to an upper gallery over a round cold well that drops far below the rest of the station. Another chained gate leads into a chamber of cryo pods guarded by an aegis. A side route runs through a west cold store with a secret frost cache, and the exit vault holds the twin-seeker launcher. Racks of inert fighters line both sides of the vault hall, and banks of cryo pods ring the cryo chamber. Its objectives: destroy the four sleeping fighters waking in the vault hall's racks, shoot the locks on the cryo chamber, smash its three occupied cryo pods, then climb the cryo spire to the gate.
6. **EPSILON-5 Magma Works**: an open-air foundry of basalt over molten slag. Causeways cross a lava field with a wandering shore, deep below them, with updraft vents in the pit that lift a falling ship back out. Three chained flues, round bores through the rock, lead into a smelter yard with a great crucible sunk in it, where a miner lays mines. A secret panel in the east flue hides a cache, and a chained duct off it leads to a cooling tower whose updraft lifts you to a high run, past a laser grid, that rejoins the upper works and skips the smelter yard. Stairs climb to the upper works, and a chained vent shaft leads up to the exit deck. Its objectives: destroy the two smelter crucibles in the smelter yard, which burn once broken, smash the three casting moulds in the casting pit, then reach the gate on the crown forge.
7. **EPSILON-5 Magma Gorge**: a slag plateau twice the usual size cut by a winding gorge more than a hundred units deep, with smooth basalt walls and a river of lava along its floor that burns if you fly low over it. Furnace houses, smokestacks, gun pads and molten vats stand on the rims, and trussed bridges cross the gorge. Its objectives: destroy four smelter valves on the rims, dive into the gorge, destroy three magma pumps standing in the lava, catch a courier fleeing down the gorge, silence four foundry guns, then reach the gate down in the gorge.
8. **EPSILON-5 Signal Spire**: a night-time climb in clean white tech panels under a far taller sky. The spire stands in an open plaza watched by lancers, a tapering stack of lit stages with turning collars that climbs out of sight. A dish array and a domed observatory lie to the east. Stairs rise to terraces split by a coolant moat, then to an upper terrace with an aegis. A chained tower bore with a laser grid and a chained west bore lead into the summit hall, where the Spire Overseer bars the long stair to the raised summit deck. Its objectives: destroy the two turret relay masts, then the Spire Overseer, then climb to the gate on the antenna crown, where two lit antenna masts stand on the crown beam.
9. **TAU-3 Storm Reef**: open sea twice the usual size under low storm cloud, broken by islands with terraced cliffs, sea stacks and two natural arches, with barrier reefs to the north and a storm radar dome on the outer reef. Its objectives: destroy the four listening masts on the big islands' summits, sink the three picket ships riding the lagoon (gunboats that list and go under when hit hard enough), cover the Requiem as it crosses the reef, then reach the storm gate on its raft. A reinforced wall in the central islet hides the reef cache.
10. **TAU-3 Drowned Docks**: an overcast harbor of cargo containers. Piers cross a deep basin of real water where miners drift mines, with a chained hangar to the west and a chained fuel depot of domed tanks to the east, where a secret panel hides a cache. A chained channel leads to a dry dock of container stacks around a raised hull, and stairs climb to the crane deck and a last chained bore to the launch pad. A side route runs through a submarine pen under an arched roof, and the storm seawall curves across the outer harbour to the lighthouse. Its objectives: scuttle the carrier hull on the stocks in the dry dock by destroying its three keel charges, two strapped against the hull and one on its spine, destroy the hoists of the three loading cranes on the crane deck, each hanging from its boom, then reach the gate by the lighthouse.
11. **TAU-3 Tide Drum**: a cylinder of sea twice the garden's size, its wooded islands, pilot roosts, piers, cranes and lighthouses curving up round you to meet overhead. A sea wall rings the whole drum with one chained gate, and a desalination plant stands on the far shore, across the axis. Its objectives: destroy the hoists of four harbour cranes, blow the sea gate with a power cell, cross to the far shore, destroy three desalination cores, each between two filter drums, then reach the end-cap gate.
12. **TAU-3 Hive Warrens**: a warren that was grown, not built: rounded chambers under resin domes, joined by tubes that wander as they run. Broods hatch mites in the brood chamber and the egg vault. Both routes from the brood chamber end at chained gates into the nest, a great domed chamber around a resin pillar where the Hive Queen waits, and the stair beyond stays sealed until she dies. The stair climbs to the upper warren, whose secret royal cache holds the swarm pod, and a breach tunnel opens to the sky and the warp gate. Its objectives: burst the four egg sacs in the nest, kill the Hive Queen, then break out up the tunnel behind her and through the crown nest within eighty seconds, before the warrens come down.

#### Episode II: The Crown

Tau-3's orbit, Sigma-4 and Omega, ending on the OMEGA Sentinel.

13. **TAU-3 Brood Ark**: a living ship in green gas under a sour yellow sun: a horned, plated beast with a ring of teeth round its maw, glowing sacs between its ribs, ragged wings and two tails, grown round a hold, with two smaller pods and ribbed eggs drifting round it. You enter through the maw into a ribbed gullet that narrows through a valve to a throat, and on into the hold, a great domed stomach, with egg rooms and birthing halls off it. Its objectives: destroy four spore turrets on the hide, shoot the locks off the maw, burst four egg sacs, kill the brood mother (a Hive Queen, shielded by the eggs until they burst), then reach the gate beyond the ark.
14. **TAU-3 Tether Anchor**: a bright climb to the foot of a space elevator. The anchor ring circles a flooded pit, with a chained maintenance bay and secret cache to the east. Two chained climbs reach the anchor well, a huge round pit of sea with the tether rising from its middle, through turning collars and out of sight. The spoke deck curves round its south side, lancers wait there, and the summit deck curves round its north side, with a chained docking bore up to a raised cradle. Its objectives: destroy the four tether clamps round the tether in the anchor well, destroy the two lift car grips in the cradle, cut through the lift access door beyond it, then reach the gate in the lift.
15. **TAU-3 Orbital Garden**: the inside of a spinning garden cylinder. The map's width is the drum's circumference and wraps round at its edges, so meadows, lakes, groves, a river and the chitin-walled roosts where grown pilots wait curve up on both sides and meet overhead, lit by a sun line down the axis, with the end caps closing off each end. There is no flight ceiling short of the axis: climb past it and you come out over the far side, turned over, upside down to the new ground until you roll over (on touch the ship levels itself). Its objectives: count the sleeping pilots in the roosts in disguise, destroy three seed towers spaced round the drum, fly up to the sun line, cross to the far shore and destroy the two irrigation pumps standing in its lake, then reach the end-cap gate. Trees block the ship and shots.
16. **TAU-3 Orbital Yards**: an industrial double cylinder, twice the garden's size. The outer drum's floor is steel plate cut by four canals of molten slag and sludge, crowded with presses, furnaces and container stacks, with gear wheels and molten vats turning among them, furnace vents, and catwalks and crane beams overhead. Above it is the inner cylinder, its underside lit with panels and hung with machinery, held off the floor by pillars. Two bulkheads ring the whole drum, each with one chained door, and gaps in the inner cylinder lead up into its core, where hoops circle the sun line. Nearly a hundred hostiles hold it. Its objectives: destroy four press controllers, blow the first bulkhead with a power cell, destroy three coolant pumps standing in the canals, shoot the second bulkhead's locks, climb into the inner cylinder, destroy the four spindle dynamos spaced round it, then reach the end-cap gate.
17. **SIGMA-4 Dune Wells**: rolling dunes under an amber sky, with wind-cut arches and pillars and the bones of something huge, graded flat along a pipeline road. Four derricks stand on pads over their wellheads, each with a pressure sphere beside it, feeding a pipeline that runs north to a roofed pump station. Its objectives: cap the four wellheads, raid the convoy hauling the last load round the dunes, a sand crawler pulling two gun cars, a fuel car and a cargo car, force the pump station door, destroy its two pump cores, then follow the pipeline to the gate. A reinforced wall in a sandstone butte hides a cache with a launcher upgrade.
18. **SIGMA-4 Refinery Terraces**: a refinery cut into a sandstone hill. A winding gorge, with a natural bridge across it, opens onto curved terraces that run round a spur of rock like contour lines, past a sunken slag pool, round stacks and domed tanks. Skimmers, lancers and a miner hold the terraces, a climbing pipe tunnel bores through the spur to the upper terrace, and stairs climb to a round summit. Its objectives: blow the three cracking columns on top of the terrace tanks, blow the flare stack door with a power cell, put out its two flare burners, then reach the gate on the stack.
19. **SIGMA-4B Shepherd Moon**: an open sector wrapped around a small moon about two kilometres across, so the grey ground curves away to a close horizon under a black, starry sky with Sigma-4 hanging overhead. There are no walls at its edge: amber marker lights show where the operations area ends, and flying past them stops the ship without damage. The flight ceiling is more than twice as high as usual. Craters, ridges with a rock arch between them, boulders, a wrecked warship in a crater, a rocky mesa with a great dish and four masts, roofed bunkers, a mass driver and a great ribbed dome fill the plain, and you can fly over the buildings' roofs as well as through their doors. Its five objectives are taken in order: investigate a downed tanker in a crater, destroy four turrets on the comms mesa, cut through the dome's blast door, destroy the three power generators inside, then reach the extraction gate, which stays locked until the rest are done.
20. **SIGMA-4 Ore Belt**: open space crowded with nearly a hundred asteroids, some tumbling, under a ringed giant, the biggest bored by drill rigs beneath tall derricks, one cracked open in the grip of a six-clawed rock breaker, with conveyor trusses and ore crates among them, a refinery of smokestacks, cooling towers and an ore hopper around a domed smelter hall, and a survey pod with masts and solar sails. Its objectives: destroy four drill rigs, make their siege gun break the refinery door, destroy its three smelter cores, destroy the ore tug and the rack of armour plate it is hauling, then reach the belt gate.
21. **OMEGA High Station**: a station hanging in open space over the crown world, with stars on every side and the planet below. The operations area is a box about four hundred units each way; lights mark its edges, top and bottom, and reaching them stops the ship without harm. The sun stands low behind it over a bank of red gas, and Omega's cities burn on the planet's night side. The hub is a rounded, domed hull that the Choir is building into a cathedral: buttresses and half its armour round the drum, flying ribs up to a great organ, a broken halo of pipes, a rose window over the port, docking arms, wings of long blades, caged pods on trusses either side, and three claws closing round the reactor below. All of it is solid. You approach from outside and fly in through the docking port to a whole deck inside: a domed docking bay, a concourse, a barrel-vaulted hydroponics hall and an armory lying along the curve of the hull, crew quarters, engineering, a round core hall and a command bridge with a curved console, joined by crossways that bow with the hull. A maintenance shaft in engineering drops out of the hull's underside to the reactor. Its objectives: destroy five turrets on the hulls, cut through the docking port, shut down three life-support cores, destroy the three control cores in the core hall, take the command bridge, dive under the station to destroy the three reactor stabilizers, then reach the departure gate within eighty seconds.
22. **OMEGA Rift Lands**: a flat desert plateau split by a winding rift a hundred units deep, with side canyons, terraced sandstone walls, a thin river along the bottom, a natural bridge across it, and arches, buttes and balanced rocks standing above the plain, which runs on past the operations area. Its objectives: destroy three beacons on the rims, dive into the rift, destroy the two generators in the bunker on its floor, catch the crown courier before it gets away, destroy the guns on the east mesa, then reach the gate down the rift.
23. **OMEGA Crown City**: a city of window-lit towers either side of a boulevard, with a monorail down its middle and skybridges overhead. Three shield emitters stand on round towers in their own plazas under turning halos. The citadel across the north end is a concrete keep with a domed hall inside it, and behind it a round shaft drops toward the core. Its objectives: break the three emitters, make their siege gun break the citadel gate, kill the two core locks in the hall, then take the shaft down to the gate at its bottom. A secret panel at the foot of one tower opens a vault.
24. **OMEGA Core Breach**: a covered drop chamber leads to a round open arena, with a walkway round its rim and the reactor core standing in the middle of its pit, guarded by aegis, lancers and skimmers. Two bores at different heights lead to the vast crown hall, where the OMEGA Sentinel waits. The staircase to the escape deck stays sealed until it is destroyed. Its objectives: destroy the four core feeders round the reactor core, the four shield pylons, then the OMEGA Sentinel; its fall does not end the song, which comes from inside the Void; then reach the escape gate past the throne room.

#### Episode III: Into the Void

The hidden worlds inside the shroud, ending on the Void Herald.

25. **THE SHROUD Dust Veil**: open space twice the usual size at the edge of the Void, so thick with dust that the fog closes in fast, strewn with rocks, some of them tumbling. A dead world stands across the sun, and tuning forks the size of towers, one of them snapped, line the way the Requiem will come. Its objectives: destroy five veil buoys, each held between four thorned claws under a fork of its own, kill the three minelayers seeding the passage, guard the Requiem as it comes through, then follow it. A reinforced door seals a waystation ringed with leaning spires, with supplies inside.
26. **VOID-1 Abyss Shaft**: you start on a ledge high above a round bored shaft nearly two hundred units deep. Ledges left in its walls, a central island, girders and tall crystals fill the shaft, with a secret gallery and a chained vault off its walls. At the bottom, a chained tunnel crossed by three timed laser grids leads to a vent chimney whose updraft carries you back up to a landing, a chained walk and the exit hall. A glowing signal line runs down the middle of the shaft, and drill heads left by the miners stick out of its walls. Its objectives: follow the signal down, destroying four signal relays on the ledges and the central island, shoot the locks on the deep tunnel, ride the updraft to the landing, then reach the gate above the skywell.
27. **VOID-1B Sunless Sea**: a cavern twice the usual size under the Void's crust, its rock roof hung with stalactites over a black underground sea, with glowing crystal stalagmites and floating crystals on the shores and a drowned shrine on an island in the middle. Its objectives: douse the two void lanterns on the near shore's tallest crystals, cross the sea, douse the two on the far shore, open the shrine, silence its three echo cores, then reach the gate on the far shore.
28. **VOID-2 Crystal Canyon**: a winding gorge cut down through a glacier under a bright sky, its banded walls running up past the top of the sector. It opens into the Needles, a bowl of leaning crystal shards with a secret ice cave, then a frozen stair, a chained gate in a ribbed dam of Void plating, a high pass crossed by laser grids you can either time or fly over, and the carrier berth, a covered hangar where the Void Carrier waits. Its objectives: blow the dam door with a power cell, destroy the Void Carrier, then reach the gate past the berth.
29. **VOID-2B Suncatcher**: a small dark moon, its near face graded flat and tiled with mirror dishes of ice turned to Nadir. Four focus lenses stand on pylons among them in clusters of crystal, a round beam tower in a crown of blades stands at the north end, and a flower of mirrors as wide as the tower is tall rises over the horizon behind it. Its objectives: shoot the four lenses round until the stolen beam falls on its own tower and cuts it open, destroy the beam emitter in the chamber at its foot, then reach the gate beyond. A reinforced door seals the lens store.
30. **VOID-3 Drift Foundry**: a molten slot canyon leads into the atrium, a tall foundry shaft over lava with catwalk tiers at three heights, smelting columns, girders at every level and updraft vents that carry you up. A chained press gallery with laser grids runs from the top tier to the crucible, a round pit with a molten vat standing in it, lower stores to the east and a secret high store to the west. A chained casting line climbs to the exit gantry, and a last chained door opens on the mega forge, a great round pool of lava with a walkway round its rim. Its objectives: wreck the three smelting cores on the atrium's tiers, destroy the two crucible cores on the crucible's lip, find the empty berth over the anvil, flying between launch rails that run out over the pool to nothing, then pick up the trail at the launch cradle.
31. **THE ARK Reactor Spine**: inside the Choir's ark, a ship kilometres long, sealed under a hull ceiling. A docking bay of stacked cargo leads through chained docking clamps and a laser-crossed spine corridor into the cargo void, a chamber seventy units deep with blocks hanging in the air at every height, a catwalk across it, updraft vents at the bottom and a slowly tumbling cube. Beyond it the spin section is a true cylinder round the habitat drum, a huge ring lined with lit windows that turns for gravity between two counter-rotating end rings; you can fly straight through it. Then comes the reactor hall, a deep round well around a crackling reactor column caged by turning containment rings and two tilted hoops, and finally the bridge. A west crawlway with a store room and a secret armory, and a low east conduit trench with laser grids, give other routes. Its objectives: shoot the docking clamp locks, destroy the three gravity governors around the drum, destroy the three reactor regulators, then reach the bridge gate between the bridge's stations within forty seconds. The rings, column and cube block the ship and shots.
32. **VOID-4 Trophy Field**: open space twice the usual size, where a mismatched armada lies dead: thirteen derelicts from other worlds, many of them dwarfing the husks. Warships snapped behind the bridge, gutted winged beasts with bare bones, container freighters shedding their loads, a cruiser broken in two, sail ships with torn light-sails and a spider-legged hulk drift round a great wreck run through with the Choir's harpoons, its prow split, its ribs bare astern and a domed hold inside it. A few emergency lights still flicker. Its objectives: listen in disguise for a recorder calling among the wrecks, destroy the ward beacons standing on top of four husks (each with a deck you can enter), gripped in talons under hanging lanterns, cut into the dock on the great wreck, search its hold, then fly on to the archive gate.
33. **VOID-4 Mirror Archive**: a three-level maze of narrow data corridors around a round central well. The archive's exit stays sealed until you destroy three data cores: one in a low east vault, one in a mid-level room to the west and one in a high vault to the east. Chained gates, laser grids at the junctions, stairs between the levels, curved landings around the well at four heights and a secret cache off its west landing tie the levels together. Past a domed atrium and the vault hall, the Oracle sits in a round chamber under a true dome. Its objectives: destroy the three data cores that seal it (the low east, west and high east seals), then read the archive in the Oracle, where bands of lit worlds turn under the dome and one light hangs apart from them: Earth, the latest, entry 312. Then take the gate on the Oracle's dais.
34. **VOID-5 Ash Mesas**: a dead plain running on to the horizon under a red sky, with stepped basalt mesas at a dozen heights, two winding lava rivers, a lava gorge down its east side and updraft vents. The hangar dug into the northern mesa stays sealed until three data cores are destroyed: one on top of the tallest mesa, one in a bunker reached through a reinforced wall in a western mesa, and one on a low mesa ringed by guards. You can take them in any order. Listening dishes stand beside the cores, and the broken towers of the world that died here stand half buried in the ash, with the Choir's horns planted among them. Its objectives: destroy the three tuning cores, then reach the gate in the hangar.
35. **VOID-6 Choir Spires**: a basalt plain under a violet sky with pools of void, where eleven spires of bundled pipes stand in a ring round a stepped amphitheatre, growing taller from south to north, with listening horns on the plain and two of the Choir's forks on the horizon. Its objectives: silence the eleven choir tones on the spire tops, then follow the silence to the gate. A reinforced wall in a block of rock hides the cantor's vault.
36. **VOID-6 Heart of the Void**: nothing runs straight here. A wandering laser gauntlet leads into the shattered ring, a broken circular deck round a drop, with floating platforms and an updraft at its centre and wings on either side, one behind a secret panel. A second laser corridor opens into the heart chamber, a vast dome with crystal growing up its walls, and the final fight with the Void Herald. Its objectives: destroy the Herald's three nodes, silence the Void Herald, then take the last gate home.

**Chained gates** block some routes. **Core gates** stay shut until every data core in the sector (glowing teal crystals) is destroyed. Objective targets that are machines (fuel vats and pumps, relay masts, consoles, emitters, scrubbers, racked and sleeping fighters, cryo pods, core samples, crucibles, moulds, valves, keel charges, crane hoists and desalination drums) look like what they are, with their working parts glowing; fuel vats and pumps keep burning after they are destroyed. Each gate has two glowing padlocks chained across its face, and shooting both apart sinks the gate into the floor. On the radar, closed gates show as orange outlines. **Secret panels** look almost like the surrounding wall apart from a faint glowing seam; shoot one a few times and it slides away to reveal a hidden room with supplies. **Reinforced walls** are panels split by glowing orange cracks; cannon bolts bounce off them, but missiles, plasma bursts and the lance rail break them open. Many hide bonus caches of missiles and repairs, among them the ammunition shed (sector 3), off the cryo chamber (sector 4), the reef cache (sector 9), off the crane deck (sector 10), the spoke deck (sector 14), the butte cache (sector 17), the upper terrace (sector 18) and the cantor's vault (sector 35). **Toxic sludge** and **molten slag** damage the ship if you fly within a few units of the surface; slag burns harder. **Water** is harmless. **Updraft vents** are glowing fans in the floor whose rising streaks push the ship upward. **Laser grids** are stacks of red beams across a passage that switch on and off on a timer and flicker just before they switch on; flying into a live beam damages the ship.

Set dressing (crate stacks, consoles, pipe clusters rising to the ceiling, storage tanks and lamp posts) stands along the walls of the bigger rooms in every sector, and blocks the ship like a wall. The levels are built on a grid of 5-unit cells. Each cell has its own floor height, and covered cells have a ceiling with tunnel lights, so the ship must fit between floor and ceiling. Each sector sets its own sky height, so the tall ones stack ledges, shafts and pits far above and below each other. Raised floors can be dressed as container stacks, ice shelves or void platforms. A cell can also have a roof: covered up to its ceiling, solid to its roof and open above it, which makes buildings you can fly over and blocks that hang in mid-air. Some sectors add spinning rings, reactor columns and tumbling cubes that block the ship as they turn. In open space a cell can also have open space below its floor, so whole modules float with room all round them. Steel girders cross many routes at different heights, so you have to fly over, under or between them. Hazard-striped posts with amber beacons mark doorways and pillar corners, and the radar draws the walls around you.

### Missions

Some sectors ask for more than shooting:

- **Disguise** (sectors 2, 15 and 32): the *Dissonance* wears the swarm's signature. Until you open fire or crowd one of them, the enemies let you pass, and you fly into a marked ring and hold there to listen in.
- **Chase** (sectors 7 and 22): a courier runs with word of you. Shoot it down before it gets away.
- **Escort** (sectors 9 and 25): the Requiem crosses the sector, slow and blind, while raiders come for it. Keep its hull up until it reaches the gate. Its own guns help a little.
- **Escape** (sectors 12, 21 and 31): the last target brings the place down, and a clock runs while you fly for the gate.
- **Chain reaction** (sectors 2, 6, 14, 24, 27 and 34): the first machine you destroy starts a clock. Destroy the rest before it runs out or they all start up again, with five more seconds on the clock for the next try.
- **Power cells** (sectors 11, 16, 18 and 28): the door has no locks, so blow it open. Fly into an amber light to pick up a power cell, carry it to the door and press the missile key to throw it. You can shoot while you carry it, but the fourth hit you take sets it off. There are two, and a spent one is replaced after a few seconds.
- **Cutting charge** (sectors 14, 19, 21 and 32): fly up to the door to plant a charge, then hold off three waves while it burns through. It burns three times as fast while you stay close.
- **Siege gun** (sectors 20 and 23): only their own gun can break the door. Put the door behind you, wait for the red beam to settle on you, and dodge. Three shells bring it down.
- **Convoy** (sector 17): a train goes round the dunes. Its cars shoot and throw cargo, and the fuel car takes its neighbours with it when it blows. The engine is armoured until every car is gone, and the train speeds up as it gets shorter.
- **Sleepers** (sector 5): once you are among the cryo pods you have eighteen seconds. Whatever is still in its pod by then gets up and fights.
- **The stolen beam** (sector 29): shoot each focus lens round until the light goes on to the next, and bring it down on the beam tower. The beam burns any fighter it sweeps across, and you too if you fly into it.

Most of the machines you are sent to destroy defend themselves, some of them in two ways at once:

- **Shield ring**: a wall of light turns round the machine with a gap in it. Shoot through the gap as it comes round, fly round to it, or fire down from above. An EMP burst drops it.
- **Sealed**: the machine is armoured shut except while it vents, a few seconds at a time.
- **Defence gun**: a red beam follows you for a moment before it fires. Keep moving.
- **Thrower**: cranes, pumps and rigs throw cargo and fire at where you are heading. Shoot it out of the air or change course.

### Side jobs

Once in most sectors from the second on, something turns up that is worth a detour, marked in blue in the view and on the radar. It is different each time you fly the sector, and nothing depends on it.

- **Ace squadron**: a named ace and two wingmates come for you. Beat them for missiles, hull and experience.
- **Distress call**: a pilot is down nearby and the swarm has heard the call too. Hold by the pod for three seconds to bring them aboard.
- **Slipstream**: fly the blue rings one after another before they fade, for a full shield and missiles.
- **Supply hauler**: shoot it down before it gets away and pick up its cargo.

### Views

Press V (or VIEW on a touch screen, or hold the gamepad's Back button) to change where the ship is flown from; the choice is kept.

- **Nose** is the open view, with the guns at the edges of the screen.
- **Cockpit** puts the canopy frame and the dashboard round you. The readouts move onto its three screens: cannon, heat and stores on the left, radar in the middle, shield, hull, thrust, heading and altitude on the right.
- **Chase** flies from behind the ship, which banks into its turns and shows its engines burning. The camera comes in when a wall, floor or ceiling is in the way, and in the tightest spots it goes back to the nose. The reticle marks where the shots will land, so it sits a little off the middle.

Aim, damage and rate of fire are the same in all three.

### Showing the way

Press G (or WAY on a touch screen, or the gamepad's Back button) for a trail of light that leads to the current objective, also drawn on the map. If a closed gate is in the way, the trail goes to it and the game says what opens it.

### Endless arena

In the full game the menu also has the arena: waves that never stop, with a boss every fifth wave and repairs and a random upgrade after each, a better cannon every other wave and the Longshot from the third. The DAILY arena is the same for everyone that day; RANDOM is different every time. Your best wave is kept, and your campaign is not touched.

### Bosses

Seven sectors have a boss: sectors 4, 8, 12, 13, 24, 28 and 36. A health bar appears at the top of the screen once it sees you, the boss theme takes over the music, and the gate onward stays sealed until it is destroyed in a chain of explosions.

Bosses **blink** to dodge fire. Once its shield is down and a boss is hit, it shrugs off that shot, vanishes in a violet flash and reappears somewhere else in its arena, at least 18 units away and clear of your ship. For a moment after, it is out of phase and shots pass through it. Its blink then needs seven seconds to recharge, four and a half once it is below 40% hull; on Easy it waits longer, and on Hard it blinks sooner. The first blink comes three seconds after it first takes damage. Hull points, before a sector's own toughness is added: the Cold Keeper has 80, the Overseer 176, the Hive Queen and the brood mother 160, the Sentinel 420, the Carrier 340 and the Herald 600.

- **Cold Keeper** (sector 4): a six-legged beetle with ice on its back, frozen by the launch gate until you destroy the core samples. Shots do little while its back is shut. After every third attack it opens its wing cases to cool the furnace inside, and for those seconds it takes double damage. It does not blink.
- **Spire Overseer** (sector 8): a broad hull that holds the summit hall, shielded by two turret relays that fire bursts at you. It fires five-bolt spreads and, every third volley, a charged beam that trails your ship; below 40% it fires faster and calls in drones.
- **Hive Queen** (sectors 12 and 13, where the Brood Ark's brood mother is one too): a great insect with a swollen, banded egg-laying abdomen, eggs glowing along her flanks, on six jointed legs at the heart of the nest, shielded by four egg sacs that hatch mites while you are near. She sprays fans of slow green acid and lays mites; below 40% she lays broods as well.
- **OMEGA Sentinel** (sector 24): a huge domed crown inside a turning ring of eyes. While any of its four blue shield pylons stand, shots bounce off it. It fires fans of seven bolts and launches homing missiles, two at a time once its shield is down; below 40% it fires faster and calls in hunters.
- **Void Carrier** (sector 28): a long hull, scarred from the crossing to Earth (one wing sheared short, a gash with its ribs bare), that breaks from its mooring cradle and sweeps across its hangar, firing bolt fans and missile pairs and launching skimmers from its bays every other volley. Below 40% it launches mites instead and fires faster. It can't be sniped from the pass: hit it from more than 75 units away, hang back in its view or slip out of its sight, and it warps out of the berth and comes after you.
- **Void Herald** (sector 36): a hooded head in a halo of organ pipes, shielded by three nodes that circle it and shoot back. It alternates spinning rings of bolts with a charged beam that trails your ship before it fires. With its nodes gone it rises and adds homing missiles, and below a third of its hull it fires faster and calls skimmers.

### Map

Press Tab to show or hide the map of the current sector. Rooms appear as they come into view; walls you have not seen stay hidden. Brighter floors are higher, sludge is green, slag is orange, water is dark blue and vents are amber. Areas you have entered are labelled, closed gates are outlined in orange, data cores you have seen show as teal diamonds (with a count of those left), the exit blinks green (a grey ring while it is locked), and the white arrow is your ship. In a sector with objectives, a yellow arrow bobs over the current one, its remaining targets show as yellow diamonds, the radar points to it in yellow, a yellow light column marks it in the world, and the objective, its progress and its distance show under the area name. The game keeps running while the map is open.

### Enemies

The swarm's craft are models built with [Forma](https://github.com/wrong-nebula/forma), packed into the page: see `tools/models`.

- **Drones** (red, with a pair of grasping claws) hover until they see you, then hold a middle distance and strafe from side to side, bobbing up and down, while firing single bolts.
- **Hunters** (amber, scythe-winged) are fragile, but once they see you they weave in and ram.
- **Wardens** (violet, large, plated, with a gun cluster on each shoulder) take eight hits, grind forward swaying from side to side and fire three-bolt spreads.
- **Strikers** (steel and teal, wide-winged, with missile pods) hang back and strafe across your view, launching slow homing missiles. A blinking MISSILE WARNING shows when one is close, and you can shoot incoming missiles down.
- **Sentries** (yellow) are four-legged turrets perched on striped pylons that fire three-shot bursts.
- **Lancers** (crimson, a long coil gun between two prongs) perch high and paint you with a red aiming beam that trails your ship for about a second, then fire a fast, heavy bolt down it. Keep moving.
- **Aegis** (violet domes behind three curved shields) link to up to three allies with blue beams; linked enemies glow blue and take no damage until the aegis dies, except from the Lance.
- **Broods** (amber, six-legged, eggs glowing under the belly) hatch mites while they see you and burst into four more when destroyed. **Mites** are tiny, fast rammers.
- **Skimmers** (green, twin-hulled) circle you at speed and fire quick pairs of bolts.
- **Phantoms** (violet mantas with trailing tails) are the Void's own hunters, met only inside the shroud. They stay cloaked as a crawling violet static, fading in and out rather than popping, invisible on radar and impossible to lock on to, until they fire a three-shot burst, get hit or come within close range.
- **Shield bearers** are wardens, sentries, strikers, lancers and drones that carry a one-way shield: a glowing honeycomb disc held in front of them. It stops your bolts and missiles from the front (only the Lance and a rank VII Longshot go through), and their own fire passes out through it. They set it down facing you and it stays where it was set, with the ones that fly keeping in cover straight behind it. It holds for 6 to 9 seconds and flickers just before it drops. They also drop it early if you get more than about 65 degrees round its edge or out of sight. Once it drops, for whatever reason, it takes about 30 seconds to recharge before they can set down another, so fly round the side or wait it out. They start appearing in sector 2 and are common from sector 5 on.
- **Miners** (orange, a drill between two great drums) patrol back and forth laying mines. **Mines** drift toward a nearby ship, arm after a second and blow up when you get close; shooting one sets it off, which can catch other enemies.

Drones, hunters, wardens, strikers, skimmers and phantoms jink sideways when you line one up and fire, or when you hit it, kicking out across your view and mostly away from the reticle; they jink less often on Easy and more often on Hard. The first time you meet each of the tougher types, a one-line tip appears; types you have met are remembered in your save. A hostile that spots you wakes the others close to it. The open-world sectors (the moons, cylinders, canyons, open space and the Sunless Sea) put three times as many hostiles in their open-air areas, since there is room there to outfly them; the rooms and buildings inside those sectors keep their usual numbers. From sector 8 on, some wardens fly with two escort drones that hold formation either side of them, on the side facing you, until the warden dies. Big enemies sometimes leave a repair or missile crystal behind. From sector 6 on, some enemies are **elites**: gold-eyed and gold-tinted, with nearly twice the hull, and they fire a quarter faster. They grow more common in later sectors.

### Arsenal

The ship carries its guns where you can see them, and each cannon tier fits different ones: a pulse gun, a rotary, twin pulse guns, a rotary with heavy cannon, the same with scatter guns at the wing tips, plasma cannon, and the rail lance. Shots leave their own barrels with a flash and recoil, the barrels glow as they heat up (heat is only for show), and hits leave sparks, smoke and a scorch that cools. The kick of the guns follows the screen shake option.

Pick up a green crystal to repair 35% of the hull. A pink crystal adds six seeker missiles (up to 24).

An amber crystal is worth 200 experience (see Levels); the cannon itself improves as you level up. The menu lists every tier you have found. On the curved sectors, the moons and the cylinders, bolts and the rail fly straight as you see them, so they go where the reticle points instead of following the ground's curve.

| Tier | Name | What it fires |
| --- | --- | --- |
| MK I | Pulse | a single bolt |
| MK II | Rapid | a faster single bolt |
| MK III | Twin | two barrels crossing at the reticle |
| MK IV | Trident | three heavy bolts |
| MK V | Scatter | the trident plus two bolts fanned outward for swarms |
| MK VI | Plasma | two plasma bolts that pass through up to three enemies and burst on impact, plus a heavy centre bolt |
| MK VII | Lance | a heavier plasma volley plus, every third volley, an instant rail beam for 20 damage that hits everything in line out to the first wall; all of it goes straight through carried shields and an aegis' cover |

A violet crystal upgrades the missile launcher (and adds four missiles):

| Tier | Name | Salvo |
| --- | --- | --- |
| 1 | Seeker | one missile per shot |
| 2 | Twin Seeker | two missiles per shot; the second picks another target |
| 3 | Swarm Pod | four missiles per shot at up to four targets |

Each shot uses one missile, however many the salvo holds. Keep an enemy near the reticle and an amber LOCKING square closes in on it, turning into a red LOCKED square once the lock is held. Missiles fired then home on that enemy (and any extra salvo missiles on others ahead of you), and a green TRACKING square follows each target until the missile hits. Missiles hit hard, damage nearby enemies, and set off barrels; with nothing ahead, they fly straight.

Main routes and secret rooms carry violet crystals, and secret rooms carry extra amber ones, so thorough pilots grow faster.

The second weapon, the **Longshot**, comes with level 3. Hold fire to charge it until the ring round the reticle closes, then let go: an instant beam goes through everything in line out to the first wall. It cannot fire while it reloads, and the cannon is silent while it is out. Two shots break a reinforced wall. It wakes whatever it hits and everything near that.

| Rank | Damage | Charge | Reload | Also |
| --- | --- | --- | --- | --- |
| I | 15 | 0.9 s | 1.6 s | |
| II | 20 | 0.8 s | 1.4 s | |
| III | 25 | 0.8 s | 1.3 s | a 2x scope while it charges |
| IV | 33 | 0.7 s | 1.2 s | |
| V | 40 | 0.7 s | 1.1 s | a 4x scope |
| VI | 50 | 0.6 s | 1 s | |
| VII | 65 | 0.5 s | 0.9 s | goes through carried shields |

### Shield fragments

Left alone, the shield recharges to half and no further. The rest has to be won: a hostile destroyed within 45 units bursts into blue fragments that fly to the ship and fill the shield: 12% for a small one, 24% for a tougher one (strikers, lancers, sentries, wardens and the like) and half for a boss. On Realistic the shield is a third the size, so the same fragments fill three times the share. The kill message says how much is on its way. Nothing comes from kills further off, or from mites, mines and anything hatched or called in during the fight (in the arena, where everything is called in, they all count). A warp still refills the shield.

### Levels

Kills earn experience, which the campaign keeps from sector to sector, through crashes and restarts and when the game is closed. The first level takes 900 points, about fifty kills, and each one after it 45 more than the last: around a hundred kills in the middle of the campaign.

| Hostile | Experience |
| --- | --- |
| Drone, hunter | 10 |
| Skimmer, sentry | 15 |
| Phantom, striker, lancer, miner | 20 |
| Aegis | 25 |
| Warden, brood | 30 |
| Courier | 60 |
| Bosses | 150 to 400 |

Elites are worth double, and an amber crystal 200. Mites, mines and anything hatched or called in are worth nothing.

A level-up pauses the flight and opens its screen. What it brings goes round in turn: a skill point, the Longshot (new at first, a rank better after that), another skill point, and the next cannon tier. Once a weapon is at its best, its turn is a skill point instead. A pilot who destroys about three quarters of what they meet reaches the top cannon in the last third of the campaign.

Picking a sector you have not reached from the menu raises you to about the level a pilot would have by then. New Game starts the level over, and asks first. Saves from before levels existed are given a level to match the sector they had reached, and keep the skills they had bought.

### Upgrades

Every other level-up earns a skill point (see Levels). Spend it on a rank in a power or keep it for later; points spent during a flight are fixed. A full campaign earns about half of the 30 ranks on offer, so a build is a choice. Picking a sector from the menu opens the same screen with every point you have earned, to assign again as you like. The bar above the cockpit shows what you own and what is ready, and on a touch screen each power gets its own button.

A power opens once the one above it in its branch is at rank 2, and the singularity charge once any two tier 3 powers are.

| Branch | Power | Use | Rank 1 | Rank 2 | Rank 3 |
| --- | --- | --- | --- | --- | --- |
| Flight | Reverse thrusters | Hold brake | Reverse at 40% speed | 70%, and double-tap brake to flip 180 degrees while sliding on | Full speed, and fire 25% faster in reverse |
| Flight | Blink dash | Double-tap W/A/S/D | 12 units, 1 charge, 8 s recharge; untouchable mid-dash | 2 charges, 6 s recharge | 18 units, and homing missiles lose their lock |
| Flight | Overdrive | Key 3 | World at 50% speed for 3 s, 40 s cooldown | 40% for 4 s, 35 s cooldown | 35% for 5 s, and each kill adds 0.5 s |
| Defense | Aegis pulse | Key 1 | Blocks all damage for 2 s, 45 s cooldown | 3 s, 40 s cooldown | 4 s, and ramming destroys enemies |
| Defense | Deflector plating | Passive | 15% of enemy bolts glance off | 25% | 35%, and they fly back at the shooter |
| Defense | Phoenix protocol | Passive | Once per sector, a killing hit leaves 1% hull and 3 s of immunity | Also refills the shield and blasts enemies within 15 units | Recharges at every checkpoint and leaves 40% hull |
| Support | Side gun | Passive | A small turret on the hull fires at the nearest hostile that is after you, every 0.9 s within 50 units. Knocked out below 35% hull until the hull is repaired to 100% | Every 0.6 s, 65 units | Every 0.4 s, 80 units, and shows cloaked phantoms on the radar |
| Support | EMP burst | Key 2 | Within 30 units drops enemy shields and stuns for 1.5 s, 35 s cooldown | 45 units, 2.5 s stun, sets off mines and enemy missiles | 60 units, shields stay down 60 s, stunned enemies take 50% more damage |
| Support | Turncoat hack | Key 4 | A drone or hunter near the reticle fights for you for 10 s, 60 s cooldown | Any non-boss, 15 s | Two at once, 20 s, and they blow up when it ends |
| Capstone | Singularity charge | Key 5 | Pulls enemies within 30 units together for 3 s, then implodes for 6, 60 s cooldown | 40 units, 10 damage | 50 units, swallows enemy bolts and missiles, 45 s cooldown |

### Curved rooms

A sector's rooms can be ovals, rings and winding tubes as well as rectangles, with domed ceilings and floors that climb. The grid underneath is still square, but the walls are drawn on the true curve and collisions follow it too, so the ship stops at the wall you can see. Small pillars are drawn round the same way, with their walls split into more sides than the grid would give them, and a sector can stand a sheet of rock or ice higher than its top and cut its route down through it.

A cave can run under natural ground with the hill unbroken above it, opening to the sky as a cutting where the hillside falls away, and a dome can have an outer shell, so it reads as a dome from outside as well as in. The same curves work in open space: the hulls of ships and stations have smooth surfaces and a true rim, with curved rooms inside them.

### Textures

All surfaces are made at load time, with no image files. Nearly every one is sculpted: its plates, bolts, pipes, rock and wax are solid shapes written in [Forma](https://github.com/wrong-nebula/forma) (see `tools/textures`), and the game draws those shapes from above into a color layer, a height layer that becomes a normal map, and a glow layer for lights, then weathers them. There are no painted signs or stripes. The commonest surfaces come in several builds, of which each sector uses one or two, changing from one stretch of rooms to the next. Rock and ground come in two or three builds as well, such as columns, broken crags or pillow lava for basalt, and each sector is all one build. Their outlines are bent and their faces roughened with noise, so they don't look cut from plate.

The ground gathers cover that suits the world: grass on the reef, in the drum and in the orbital garden, dry scrub in the rift, rubble on the moons, cinders round the lava, frost and snow in the cold sectors, sand drifted over the decks of the dune sectors, vines in the refinery and the docks, roots in the hive and tendrils in the void. It lies in patches and is blended in by height, so it fills the cracks and low places first, and where it is thickest real tufts, stones, ice splinters and roots stand up out of it. It also gathers at the foot of walls, and icicles, vines and roots hang from the ceilings of the sectors that have them. None of it stops the ship or a shot. On LOW graphics the patches are worked out at the corners of the ground instead of at every pixel.

Web workers paint the surfaces ahead of time: those of the first sector behind the opening menu, and those of the next sector while the results of the last one are read. Anything not ready when a sector starts is painted on the spot.
 Wall panels come in many variants, including consoles, vents, sealed doors, pipes, windows, signs, rust, frosted ice, hive resin, basalt with magma cracks, cargo containers, clean tech panels and void crystal. Floors include tread plate, glowing grates, landing pads, cracked foundry plates, sludge, slag, ice, resin, water, vents and void tiles. The WebGL renderer adds perspective-correct mapping, mipmaps, a low sun, sky light, the ship's headlight, and colored light from shots and explosions. Dirt and color drift are laid over every level in world space, painted lights and hot cracks come and go in broad patches (whole banks of them are dark in a sector on reserve power), lava carries a drifting crust, and each material has its own highlight sharpness. On HIGH and MEDIUM the frame goes through a half-float buffer and one tone curve that keeps the hue of bright light, so explosions and glows stay colored instead of clipping to white. Some sectors have weather (rain and lightning, spores, ash, dust that veils the stars), standing fires, and beams of power from objective targets to what they feed, each going out as its target dies; destroyed machines are left as smoking husks. Floors give off fumes where there is air to hold them: smoke and embers over lava, green vapour over sludge, mist lying on water and along ice caves, and steam from the vents. Fires, burning wrecks and explosions throw real smoke that covers what is behind it. Each frame draws only the parts of a level that are in view, nearest first, and works out the sky only where it shows.

### Sound effects

The guns, missiles and explosions are worked out sample by sample when the sound starts (`SOUNDS` in `play/index.html`). Each cannon tier has its own shot, built from a crack, a driven body, a low thump, an electric note and the clack of the action, with a few takes of each so that no two sound quite alike. Blasts and impacts are quieter and duller with distance and come from their own side, everything echoes more indoors than out, and a limiter keeps a busy fight from distorting.

### Music

Every sector has two original tracks, synthesized in JavaScript, that take turns: when one has played through, about a minute and a half in, the other takes over. There is also a boss theme that takes over during boss fights and an upbeat two-minute theme for the menus, with a verse, chorus, bridge, solo and a key change at the end. Music starts after your first click or key press. Each track has its own tempo, key, chord loop, lead melody and drum kit:

| Track | Sectors | Style |
| --- | --- | --- |
| Press | 1, 6, 16 | heavy industrial with hydraulic pistons, ringing anvils and a distorted stomping bass, E Phrygian, 128 BPM |
| Anvil | 14, 17, 18, 31 | EBM stomp with a driven eighth-note bass, C minor, 140 BPM |
| Rivet | 3, 7, 22, 30 | hard techno with a rumbling kick and bass, F minor, 146 BPM |
| Furnace | 10, 24, 26, 34 | slow doom industrial, D Phrygian, 84 BPM |
| Ascent | 5, 8, 19, 29 | uplifting trance with a supersaw lead, a gated pad and a pumping mix, A minor, 138 BPM |
| Horizon | 11, 15, 21, 28 | progressive trance, D major, 132 BPM |
| Nadir | 4, 20, 25, 27, 33 | dark trance, G minor, 136 BPM |
| Hivemind | 12, 13, 36 | psytrance with a rolling acid bass, F# Phrygian, 145 BPM |
| Acidbath | 2, 3 | acid techno with a squelching resonant bassline, E minor, 134 BPM |
| Relay | 1 | industrial, D minor, 122 BPM |
| Toxin | 2 | half-time grind, E Phrygian, 98 BPM |
| Cryo | 4 | ambient bells, F# minor, 88 BPM |
| Glacier | 5 | ambient bells, D# minor, 92 BPM |
| Magma | 6 | foundry drive with toms, C minor, 136 BPM |
| Gorge | 7 | foundry drive with a saw lead, F minor, 140 BPM |
| Spire | 8, 23, 35 | synthwave, A minor, 126 BPM |
| Docks | 9, 10 | dub with off-beat stabs and echo, G minor, 112 BPM |
| Tide | 9, 11 | swung dub, D major, 104 BPM |
| Hive | 12 | tribal toms and shakers, B minor, 116 BPM |
| Brood | 13 | tribal half-time, B-flat minor, 112 BPM |
| Tether | 14 | bright synthwave, C# minor, 120 BPM |
| Garden | 15 | bright synthwave with bells, G major, 96 BPM |
| Yards | 16 | foundry drive, E minor, 126 BPM |
| Terraces | 18 | synthwave, D Dorian, 118 BPM |
| Belt | 20, 32 | synthwave with a square arpeggio, A minor, 118 BPM |
| Station | 21 | synthwave with a saw lead, F# minor, 120 BPM |
| Rift | 22 | swung half-time, D minor, 108 BPM |
| Omega | 23, 24 | foundry drive, G minor, 138 BPM |
| Abyss | 26 | dark ambient, B-flat minor, 84 BPM |
| Sunless | 27 | slow dark ambient with bells, A minor, 80 BPM |
| Canyon | 28, 29 | synthwave, E minor, 124 BPM |
| Drift | 25, 30 | foundry drive, A minor, 130 BPM |
| Ark | 31 | uneasy half-time with a saw lead, C# minor, 104 BPM |
| Archive | 32, 33 | glassy synthwave with bells, C minor, 108 BPM |
| Mesa | 17, 19, 34 | swung half-time, E Phrygian dominant, 100 BPM |
| Void | 35, 36 | industrial, F minor, 144 BPM |
| Boss | boss fights | foundry drive, D minor, 150 BPM |
| Menu | the menus | synth anthem, D minor with a last chorus in E minor, 126 BPM |

Tracks cycle through intro, drive, assault and breakdown sections; on later passes the lead is doubled an octave down and tom fills join the drums. The instruments include kick, snare, clap, rimshot, toms, shaker, hi-hats, metallic hits, a filtered or sub bass, pads, chord stabs, an arpeggio, bells and a lead, with reverb and echo. When hostiles are near, the music adds extra hi-hats and an arpeggio, and the bass gets brighter.

## Run in a terminal

```sh
node radix.js
```

Use an interactive terminal at least 60 columns wide. Hold **W/S** or the up/down arrows to pitch, **A/D** or the left/right arrows to turn, **Q/E** to roll, **Space** to accelerate, and **X** to brake. **P** pauses; **Esc** or **Ctrl+C** quits. The browser version uses different keys: **W/A/S/D** strafe, **Up** pitches down, **Down** pitches up, and **X** accelerates.

The ship, stars, and rotating wireframe beacons are projected from 3D coordinates into the terminal. This is a starting point for a larger game.

## Ship and enemy models

The player's gunship, its guns and cockpit, the swarm's craft, the bosses and the Requiem are written as Forma programs in `tools/models/craft.py`. `build.py` there runs [Forma](https://github.com/wrong-nebula/forma) on each part, bakes soft shadow into the corners, and packs them into about 1.6 MB of text, along with the great structures of the five open-space sectors (13, 20, 21, 25 and 32) from `structures.py` and the landmarks of the twelve outdoor ones from `landmarks.py`, each with boxes that make it solid to the ship, which `--inject` puts into `play/index.html`:

```sh
cd tools/models
python build.py            # writes forma/<name>.forma and craft.b64
python build.py --inject   # and puts the models into the game
```

It needs `forma` on the PATH, Python and numpy. A craft that hasn't changed is taken from the cache.

## Surfaces

The surfaces are sculpted in `tools/textures/reliefs.py`, with the basic shapes in `kit.py`. Each is a tile made of pieces, such as a plate, a bolt or a boulder, every one put down in many places. `build.py` runs Forma on each piece and packs the meshes and their places into about 500 KB of text, which `--inject` puts into `play/index.html`. Colors are given in the game, so one tile can serve several materials.

```sh
cd tools/textures
python build.py            # writes forma/<tile>.forma and reliefs.b64
python build.py --inject   # and puts the surfaces into the game
```

It needs `forma` on the PATH and Python.

## Autopilot playtest

`tools/playtest` flies sectors automatically in headless Chromium and saves what it sees. It plans a route through each sector's open space, flies it with the game's own controls, shoots the locks on chained gates in its way and the objective targets, and takes a screenshot at every new area, target, completed objective and the exit. In `god` mode the ship takes no damage, which checks that every objective can be reached and finished by flying. In `combat` mode damage is on and the ship fights back, which gives a rough sense of where a sector is hard. The bot aims perfectly but dodges poorly and ignores laser grids, so read its deaths as places to look at, not proof.

```sh
cd tools/playtest
npm install
node playtest.mjs --sectors 1-3 --modes god,combat
node playtest.mjs --sectors 1-36 --modes god --every 5   # also a picture every 5 seconds of flight
```

Results go to `tools/playtest/out/`: a folder of screenshots and a `report.json` per sector and mode, and a `report.md` with the time and damage for each objective. It needs Node and a Chromium installed by Playwright (or set `CHROME` to a Chrome executable). The game exposes what the autopilot needs on `window.radix` only when the page is opened with `?debug`.
