# Contributing

Bug reports, fixes, new games and hardware reports are all welcome. For a new game or a big change, please open an issue first so we can talk it over.

**Have a FaderPort 16?** Support for it has not been tried on real hardware. An issue saying what works and what doesn't would help a lot.

## Run it

You need Python 3 and Chrome, Brave or Edge. There is nothing else to install. From the top folder:

```
python web/build.py
python -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open <http://127.0.0.1:8000>. Every game can be played with a mouse on the on-screen FaderPort. Run the build again after each change. Edit the files in `web/arcade/`, not the built page.

Only one tab can use the FaderPort properly at a time. If the faders jump around, close other tabs that have the arcade open.

## Test it

Each game has a self-test that plays it at high speed. In the browser console:

```js
Arcade.games.find(g => g.id === 'pong').test()
```

It returns results if the game passes and throws an error if it doesn't. Please also play the game yourself, and say in the pull request whether you tried it on a FaderPort 8, a FaderPort 16 or only with a mouse.

## Add a game

1. Write it in a new file in `web/arcade/games/`. The comment at the top of `web/arcade/kit.js` lists what a game can do, and the existing games are good examples. Register it with `game({...}, YourClass)`.
2. Add the file to the scripts in `web/arcade/index.html`.
3. Give it a wordmark in `logos.js`, music and effects in `themes.js`, and control pictures for its how-to-play steps in `controls.js`.

What makes a good one: it uses something only motorized faders can do, and the motors never fight a hand that is holding a fader.

## Pull requests

- Keep each one to a single change.
- No libraries, trackers or outside downloads. The page is one self-contained file.
- Only add art, sound and code that you made or that is free to use under the MIT license. Don't copy assets from other games.
- The maintainer reviews every pull request. Merging does not update the live site, which is published separately.
