# Agent guide

Keep changes small. Use Conventional Commits. Keep the release ID `cosmic-dark`. Use low-cost agents for bounded tasks.

| Task                     | Command or reference                                      |
| ------------------------ | --------------------------------------------------------- |
| Install                  | `npm ci` (Node 24)                                        |
| Check and package COSMIC | `npm run check && npm run build`                          |
| Edit colors              | `tokens/*.json`; Terrazzo writes the token CSS            |
| Edit component CSS       | `src/`; never edit `dist/`                                |
| Refresh the contract     | `REMNOTE_ASAR=<path to app.asar> npm run contract`        |
| Release                  | Copy `dist/cosmic.zip` to `releases/cosmic-<version>.zip` |
| Theme page               | `README.md`                                               |
| CSS and themes           | https://plugins.remnote.com/custom-css                    |
| Manifest                 | https://plugins.remnote.com/advanced/manifest             |
| Publishing               | https://plugins.remnote.com/advanced/submitting_plugins   |
| Reference                | https://github.com/mdeguzis/remnote-sakura-theme          |

Do not add `!important`. Check visual changes against RemNote's own styles and markup.

## Structure

- `contract/remnote.json` lists the tokens, custom properties, and `rn-*` classes of one RemNote release. Do not edit it by hand.
- `tokens/cosmic.json` holds the COSMIC roles. `tokens/palette.json` and `tokens/remnote.json` map each RemNote token to a role or a value.
- Each file has a `light` and a `dark` group. Terrazzo fails the build when a contract token has no value or a contrast pair fails.
- `src/*.css` uses only `--cosmic-*` roles and contract names. Stylelint rejects hex colors, comments, unknown properties, and unknown `rn-*` classes.

## Color rules

- Neutrals have no tint. The gray steps of the light mode get darker from 0 to 100.
- The accent has one hue (OKLCH 207) in both modes: `#00646f` in light, `#63d0df` in dark.
- A light ink has OKLCH lightness 0.46. A soft surface is the ink at 10% (light) or 12% (dark) on the page.
- Tint steps 0 to 40 of a color family are the step-60 ink mixed into the page.
- The dark mode keeps the values of release 0.5.4. Change them only on request.
