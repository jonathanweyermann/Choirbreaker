# itch.io page setup

Build the uploads with `node tools/itch/build.mjs`; everything lands in `dist/itch/`.

## Create new project

| Field | Value |
|---|---|
| Title | Choirbreaker: Humanity's Last Stand |
| Project URL | choirbreaker |
| Short description | Fly the one human ship that wears the swarm's signature. A 3D space shooter in your browser. |
| Classification | Games |
| Kind of project | HTML |
| Release status | Released |
| Pricing | Paid, $7.99. Tick "Allow people to pay more" if you like. |

## Uploads

1. `choirbreaker-demo.zip`: tick **This file will be played in the browser**. Leave "Paid" unticked: the browser demo is free to everyone.
2. `choirbreaker-full.zip`: set to **Windows / macOS / Linux** (it is a web page, so it runs on all three), and leave it as a paid download. Name it "Choirbreaker full game (all 36 sectors)".

## Embed options

- Viewport: 1280 x 720, tick **Mobile friendly** (landscape) and **Fullscreen button**.
- Tick **Automatically start on page load**: off (players click to start, so the sound can play).

## Description

> **Nine days after a red star sang to Earth, its swarm burned the planet in forty hours.**
>
> Forty thousand survivors are left on frozen outposts. From the wreck of one of the swarm's fighters they built the *Dissonance*: a human ship that wears the enemy's signature. You fly it into the system that sent them.
>
> **Play the first four sectors free, right here in your browser.**
>
> - Full 3D flight: turn, roll, strafe and dive in any direction through stations, gorges, flooded docks and spinning drum worlds
> - 36 sectors across three episodes, each with its own objectives, music, sky and secrets
> - A swarm of plated, clawed, many-legged alien craft, and seven boss fights
> - Missions that use your disguise: slip past the swarm unseen, run down couriers, guard the last human cruiser, outrun a dying station
> - Medals for every sector
> - The endless arena: a new daily run for everyone, with a boss every fifth wave (full game)
> - Seven cannon tiers, salvo launchers, seeker missiles and an upgrade bay between sectors
> - Mouse and keyboard, gamepad, or a phone held sideways
>
> **The full game ($7.99)** is a download that plays in any browser, offline: all 36 sectors, every boss, the endless arena, no ads.
>
> **Keep your progress:** in the demo, press Esc and COPY SAVE CODE, then paste it into the full game's menu.

## Metadata

- Genre: Shooter
- Tags: 6dof, space, shooter, descent, retro, first-person, sci-fi, singleplayer, 3d, browser
- AI generation disclosure: **Yes**. Code, and generated graphics and sound (the game draws and synthesizes them in code).
- Inputs: Keyboard, Mouse, Gamepad, Touchscreen
- Accessibility: Configurable controls (key rebinding, pitch invert, sensitivity), adjustable difficulty
- Average session: About a half-hour
- Languages: English

## Media

- Cover image: `cover.png` (630 x 500)
- Screenshots: the six `screenshot-*.jpg` files (1920 x 1080), in number order. To change them or the cover, replace the files in `tools/itch/art`.
- Gameplay video: a YouTube link, once the first video is up

## Revenue share

Edit the project > **Revenue sharing**: set itch.io's share (default 10%).
