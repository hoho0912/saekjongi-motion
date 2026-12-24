# saekjongi-motion

**English** · [한국어](README.ko.md)

**A Claude Code skill that turns buildings and streets into cut-and-paste paper animations.**

White paper buildings rise from a card, and colored paper is glued on piece by piece until the street is finished. Name a place, and Claude looks up the building data, builds the scene and renders an MP4.

<img src="docs/hero_home.webp" width="100%" alt="In falling snow, a hanok village becomes an early modern town and then a city, while one hanok stays where it is">

**The one house that stayed.** Snow falls and the neighborhood changes twice, but 우리 집 ("our home"), a *hanok* or traditional Korean house, is still there.<br><sub>Fictional neighborhood · 16 s video (1920×1080) played at 1.6× · 480 frames rendered in 35 s on an Apple M4</sub>

- **No extra API key.** Every frame is drawn with three.js code, not an image or video model.
- **Easy to change.** Edit the color or height of one building and render again.

[What's new](#whats-new) · [Features](#features) · [Comparison](#how-it-compares-december-2026) · [Install](#install) · [Updating](#updating) · [Usage](#usage) · [Automatic checks](#automatic-checks) · [Limitations](#limitations)

## What's new

**[0.24.0](https://github.com/hoho0912/saekjongi-motion/releases/tag/v0.24.0) · Seasons, time of day and round buildings**

- Scenes can follow today's season and time. You can also pick your own: spring blossoms, summer rain, autumn leaves or snow, from morning to night.
- Scenes you already made can be rendered in another season or at another time without editing them.
- Buildings can be round, with a flat, cone or dome roof.
- New small paper pieces, including flowers, street lamps and statues.

**[0.23.0](https://github.com/hoho0912/saekjongi-motion/releases/tag/v0.23.0) · Start from a street photo**

- One street photo is enough to find the nearby buildings and roads and draft a scene.
- Add signs and a different color for each floor, and hide real names if you need to.

**[0.22.0](https://github.com/hoho0912/saekjongi-motion/releases/tag/v0.22.0) · Winter scenes**

- Paper snow falls and settles on roofs and trees.

See the [changelog](CHANGELOG.md) for every version, or [Updating](#updating) to get the latest one.

## What is saekjongi?

*Saekjongi* (색종이, "sek-jong-ee") is Korean for colored paper: the small square sheets that children in Korea grow up cutting, folding and gluing. This skill uses the 25 colors made by Jong Ie Nara, [Korea's first colored paper company](https://www.sedaily.com/article/20040065) (article in Korean), founded in 1972. There are no traditional patterns here. The Korean part is the paper itself.

## Features

### Looks like real cut paper

![Close-up: every piece of colored paper has a white edge and a thin shadow](docs/closeup.jpg)

Walls, windows, columns and roof tiles are all separate pieces of paper. Each one keeps a white edge and a thin shadow, and the edges are slightly uneven, as if cut with scissors. Give it a color from a photo and it picks the closest of the 25 papers.

### Start from a street photo

<img src="docs/photo_street.webp" width="100%" alt="A street in Seoul is built from colored paper, with plain paper rectangles in place of the names on the signs, then the camera pulls back to show the whole card">

<sub>A real street in Seoul, with the names on the signs hidden · map © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · heights estimated from floor counts · we could not republish the reference photos, so only the result is shown</sub>

Give Claude a photo with location data. The buildings around that spot come from OpenStreetMap, so they stand where they do in the photo. Heights come from the map too, and are estimated where the map has none. Claude reads the rest from the picture: colors, window styles, signs, lane lines, trees and buses. If you don't want real names in the video, ask Claude to hide them. Signs become plain rectangles of colored paper, for every building or just the ones you pick.

### The making is the show

![Four steps: white paper, walls, windows, finished street](docs/steps.jpg)

<sub>White paper → walls → windows → finished</sub>

The paper stands up, then the walls and windows go on. Tall buildings are covered from the ground floor up, and buildings with many windows get them one at a time. The method is chosen from each building's height and number of windows.

### One place through time

<img src="docs/eras_tower.webp" width="100%" alt="The buildings around a clock tower change over three periods">

<sub>Fictional hospital · early years → expansion → today</sub>

Split a scene into periods, and old buildings leave as new ones arrive. Roads, yards and trees change with them.

### Four ways for a building to leave

<img src="docs/gone_how_en.webp" width="100%" alt="Four buildings disappear in different ways: burn, peel, scatter and sink">

Choose an exit that fits the story. A building lost to fire burns away. A demolition peels off its paper layer by layer. A sudden collapse scatters into pieces. When an era simply ends, the building sinks quietly into the card. If you don't choose, a suitable one is picked for you.

### Scenes that match today's season and time

<img src="docs/seasons.webp" width="100%" alt="The same village on a spring morning, a rainy summer day, an autumn evening and a snowy winter night">

<sub>Fictional village · spring morning, rainy summer day, autumn evening, snowy winter night · all rendered from one scene file</sub>

Write `when: 'now'` and the season and sky follow the date and time on your computer. Render in April and cherry blossoms open. Render on a December night and snow falls past lit windows. To pick your own, just ask for something like "a rainy autumn evening".

- **Season**: cherry blossoms and tulips open in spring and petals drift by. Summer has sunflowers, autumn has red leaves and cosmos, and winter has snow and camellias.
- **Time of day**: morning, day, evening and night each have their own paper sky. Windows and street lamps light up in the evening and at night.
- **Weather**: clear, cloudy, rain or snow. Rain leaves puddles, and people open umbrellas.

Computers set to a Southern Hemisphere time zone get the opposite season. The skill does not look up the real weather. If you don't choose, winter is snowy and the other seasons are clear.

### Hanok and palaces

![A modern building is removed and a palace gate takes its place](docs/change.jpg)

<sub>Fictional palace · old building → removed → new gate</sub>

Three traditional roof types (hipped, gabled, and hip-and-gable), two-tiered gates, palace corridors and walls are built in. Roof tiles are glued on row by row, and you can mix hanok with modern buildings in one scene. Buildings can be round as well as rectangular, with a flat, cone or dome roof.

### True-to-scale streets

![Colored paper being glued onto the hanok of Bukchon, Seoul](docs/real_bukchon.jpg)

<sub>152 buildings in Bukchon Hanok Village, Seoul · Map © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · 136 buildings without height data are set to 3.5 m, and roof types are estimated from building size</sub>

Building sizes from public maps are all scaled by the same ratio. Angled buildings, L- and U-shaped plans and inner courtyards keep their real footprints.

### The choreography is automatic

You provide the basics: where the buildings are, their size and color, the roads and the camera. How the paper folds and stands, the order of appearance and the position of labels are worked out for you, so the style stays consistent across scenes.

## How it compares (December 2026)

| | saekjongi-motion | [papercraft](https://github.com/xikhar/papercraft) | [popup-map](https://github.com/Moy339339/miami-popup-game-map) |
|---|---|---|---|
| **Best for** | Real buildings and streets, places over time | Games, web pages, videos on any subject | City and game map videos |
| **Technique** | Colored paper glued onto white paper | Printed cards that stand up | Printed cards that stand up |
| **Colors** | 25 Korean saekjongi colors | Palette made for the subject | Palette taken from the source |
| **Building design** | Map dimensions and photo colors | Your prompt and reference images | The source artwork |
| **Look** | Bright background, sharp throughout | Shallow-focus miniature | Shallow-focus miniature |
| **Output** | Video, images | Games, web, video, images | Video, images |
| **Sound** | None | Sound effects, music | Add your own music |

saekjongi-motion suits stories about history, architecture, heritage and neighborhoods. If you need characters or sound, try papercraft. For a sweep across a large map, try popup-map.

## Install

You need Python 3, Node.js and ffmpeg. Run this in the project where you want to use the skill:

```bash
git clone https://github.com/hoho0912/saekjongi-motion.git .claude/skills/saekjongi-motion
cd .claude/skills/saekjongi-motion
pip install -r requirements.txt
python -m playwright install chromium
npm install
```

To check the installation, render three example images. They are saved in `examples/out/stills/`.

```bash
python scripts/shoot.py examples/cut_block.js --still 0 150 269
```

<details>
<summary>Paths and fonts</summary>

- **ffmpeg**: if it isn't on your `PATH`, set `SAEKJONGI_FFMPEG_DIR` to its folder.
- **three.js**: to use a copy installed elsewhere, set `SAEKJONGI_THREE` to its folder.
- **Label font**: the first one found among Apple SD Gothic Neo, Noto Sans KR, Noto Sans CJK KR, Malgun Gothic and NanumGothic. Label sizes vary slightly with the font.

</details>

## Updating

Run these in the skill folder:

```bash
python scripts/update.py --check      # is there a newer version?
python scripts/update.py              # update to the latest version
python scripts/update.py --to 0.23.0  # switch to a specific version
```

You can also just ask Claude to update the skill. Scenes you made and rendered files are kept. If you have changed the skill's own files, the update stops and lists them instead of overwriting them.

## Usage

### Ask Claude

> Make a colored-paper pop-up video of the market street in my town. Use OpenStreetMap for the building sizes.

> Show the old train station being taken down and today's station taking its place, in 10 seconds.

> Turn this photo of my street into a colored paper scene.

> Show how our school changed from the 1950s to the 1980s to today.

Claude shows you preview images first. If you like them, ask for the full video.

The skill's instructions and messages are written in Korean. Claude reads them, so you can write to it in English.

### Write a scene yourself

Save this as `my_scene.js` in the skill folder. Buildings and roads are measured in meters.

```js
import { cut } from '/engine/cut.js';
export default cut({ title: 'Post office and hanok', seconds: 9, scale: 1.6,
  source: 'Where the building sizes come from',
  buildings: [
    { id: 'a', name: 'Brick building', label: 'Post office',
      x0: -20, x1: -4, zN: -10, zS: 4, h: 12,
      wall: '#a0573a', glass: '#33393c' },
    { id: 'b', name: 'Hanok', roof: 'hipgable',
      x0: 6, x1: 22, zN: -10, zS: 2, h: 8,
      wall: '#7a5632', glass: '#a9805a' },
  ],
  ground: [{ kind: 'road', x0: -30, x1: 32, zN: 10, zS: 20, label: 'Main St' }],
  props: [{ kind: 'tree', x: 28, z: 6 }, { kind: 'person', x: 0, z: 7 }],
  camera: {
    from: { fov: 22, az: 18, el: 18, dist: 200, target: [0, 8, 4] },
    mid: { fov: 18, az: 12, el: 28, dist: 330, target: [0, 8, 4] },
    to: { fov: 18, az: 6, el: 34, dist: 420, target: [0, 6, 6] } } });
```

Check it with still images, then render the video. Run these in the skill folder; the results go to `out/`.

```bash
# Preview as images (the numbers are frame numbers)
python scripts/shoot.py my_scene.js --still 0 150 269

# Render the video
python scripts/shoot.py my_scene.js
```

| Option | What it does |
|---|---|
| `--size 1080x1920` | Changes the frame size. For vertical video, also increase the camera distance (`dist`) in `mid` and `to` |
| `--sheet 12` | Saves 12 evenly spaced frames as one image |
| `--twice 12` | Renders 12 frames again and checks that they match |

### Examples

- [hero_home.js](examples/hero_home.js): the snowy neighborhood where one hanok stays
- [seasons.js](examples/seasons.js): a village whose season and sky follow the date and time you render it
- [photo_street.js](examples/photo_street.js): a real street made from photos, with the names hidden
- [cut_block.js](examples/cut_block.js): a street being built
- [cut_change.js](examples/cut_change.js): an old building replaced by a new one
- [t_cut_eras_tower.js](examples/tests/t_cut_eras_tower.js): several periods in one scene

[SKILL.md](SKILL.md) lists every field (in Korean).

## Automatic checks

Every full render is checked for the following:

| Check | What it looks for |
|---|---|
| **Overlap** | Frames where one piece of paper cuts through another |
| **Color** | Colors outside the 25 papers |
| **Framing** | Buildings cut off by the frame, or hidden labels |

If a value in your scene is wrong, rendering stops before it starts and tells you which one.

## Limitations

- No sound or narration. Add them in a video editor.
- Freestanding buildings with two-tiered roofs are not supported yet.
- Day does not turn into night, and seasons do not change, within one video. Render each one and join them.
- The ground is flat. Hills and slopes are not shown.
- It does not make patterns you can print, cut and fold.
- SKILL.md, the reference documents and error messages are in Korean. A few scene values are Korean words too, such as `'헐림'` (demolished) and `'불탐'` (burned).

## License

[MIT](LICENSE). If you reuse the Bukchon image (`docs/real_bukchon.jpg`), please credit © OpenStreetMap contributors. For your own videos, check the attribution terms of the maps and building data you use.

The colors are based on the swatches Jong Ie Nara publishes for its single-sided colored paper. This project is not affiliated with or sponsored by Jong Ie Nara.

To contribute, see the [maintainer notes](docs/maintaining.md) (in Korean).
