# FaderPort Arcade

20 games you play on a PreSonus FaderPort 8, right in the browser. The motorized faders fight back, the buttons light up and the little screens join in. Every game also works with a mouse.

**Play it: [faderportarcade.com](https://faderportarcade.com)** in Chrome, Brave or Edge on a computer. FaderPort 16 support is experimental and uses the first 8 faders.

## How it is made

The site is one HTML file with no libraries. It talks to the FaderPort through Web MIDI, draws the 3D games with its own small WebGL2 engine, and synthesizes all sound and music.

| Folder | What is in it |
| --- | --- |
| `web/arcade/` | The source. `arcade.js` is the page and the connection, `kit.js` the shared game kit, `g3.js` the 3D engine, `sound.js` and `themes.js` the audio |
| `web/arcade/games/`, `games3d/` | The games |
| `web/retired/` | Earlier versions, and games that were taken out |
| `site/` | What gets uploaded |
| `video/` | Everything that makes the video at the top of the page |

Pictures are in Git LFS, so run `git lfs install` before cloning.

## Build

```
python web/build.py
```

This packs everything into `FaderPort Arcade.html` and `site/index.html`. To publish, upload the `site` folder to any static host. The YouTube video's id is `REEL` in `web/arcade/arcade.js`; while it is empty the video stays hidden.

## Contributing

Fixes, new games and hardware reports are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). The letter outlines in `glyphs.js` and `glyphs3d.js` are the exception: they were traced from fonts that come with Windows and are not covered by it.

---

An independent fan project. Not affiliated with or endorsed by PreSonus, or by the makers of the classic games that inspired these.
