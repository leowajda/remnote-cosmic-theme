# Agent guide

COSMIC is a RemNote theme: one CSS file that sets RemNote's color tokens and styles some of its components.

Keep changes small. Use Conventional Commits. Keep the release ID `cosmic-dark`. Use low-cost agents for bounded tasks. Check visual changes against RemNote's own styles and markup.

## Commands

| Task                 | Command                                                              |
| -------------------- | -------------------------------------------------------------------- |
| Install              | `npm ci` (Node 24)                                                   |
| Check and package    | `npm run check && npm run build`                                     |
| Read a CI failure    | `gh run view <run-id> --log-failed`                                  |
| Refresh the contract | `npm run contract -- <path to RemNote app.asar>`                     |
| Fix contract drift   | `gh run download <run-id> --name contract --dir contract`            |
| Release              | Set the version in `manifest.json`, merge, push the tag `v<version>` |

## Documentation

| Subject                  | Reference                                                                                                |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| RemNote themes and CSS   | https://plugins.remnote.com/custom-css                                                                   |
| RemNote manifest         | https://plugins.remnote.com/advanced/manifest                                                            |
| RemNote publishing       | https://plugins.remnote.com/advanced/submitting_plugins                                                  |
| Token file format (DTCG) | https://www.designtokens.org/tr/2025.10/format/                                                          |
| Terrazzo                 | https://terrazzo.app/llms.txt                                                                            |
| Terrazzo configuration   | https://terrazzo.app/docs/reference/config/                                                              |
| Terrazzo CSS output      | https://terrazzo.app/docs/integrations/css/                                                              |
| Terrazzo lint rules      | https://terrazzo.app/docs/linting/                                                                       |
| Stylelint rules          | https://stylelint.io/user-guide/rules                                                                    |
| Prettier                 | https://prettier.io/llms.txt                                                                             |
| RemNote archive (`asar`) | https://github.com/electron/asar                                                                         |
| GitHub documentation     | https://docs.github.com/llms.txt                                                                         |
| Workflow syntax          | https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax                       |
| Dependabot options       | https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference |
| `actionlint` checks      | https://github.com/rhysd/actionlint/blob/main/docs/checks.md                                             |
| `zizmor` audits          | https://docs.zizmor.sh/audits/                                                                           |
| `zizmor` configuration   | https://docs.zizmor.sh/configuration/                                                                    |
| `commitlint`             | https://commitlint.js.org/llms.txt                                                                       |
| `gh release create`      | https://cli.github.com/manual/gh_release_create                                                          |
