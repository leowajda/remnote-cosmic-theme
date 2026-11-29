# Agent guide

COSMIC is a RemNote theme: one CSS file that sets RemNote's color tokens and paints some of its components.

Keep changes small. Use Conventional Commits. Keep the release ID `cosmic-dark`. Use low-cost agents for bounded tasks. Check visual changes against RemNote's own styles and markup.

The CSS has four rules, and `npm run check` enforces them:

- A role is a stored color. Only `tokens/roles.css` stores colors.
- Each other color is a role, or a mix of two roles, in `tokens/`.
- A component in `src/` sets paint only (color, radius, shadow) and reads roles only.
- A selector in `src/core/` uses RemNote's `rn-` classes only. Each other selector is in `src/patches/`.

`npm run build` joins `tokens/`, `src/core/` and `src/patches/` in this sequence, and makes `dist/cosmic.zip`. The repository does not check RemNote: fix a RemNote change when a user reports it.

To release, change the version in `manifest.json`. The merge to `master` makes the tag and the GitHub Release with the ZIP.

The diagram shows the repository. Each `%%` line gives the documentation of the tool that the next lines name.

```mermaid
---
config:
  treeView:
    showIcons: true
---
treeView-beta
    %% GitHub Actions: https://docs.github.com/en/actions
    .github/ ## automation with GitHub Actions
        workflows/
            %% Stylelint: https://stylelint.io/user-guide/rules
            %% Prettier: https://prettier.io/llms.txt
            %% actionlint: https://github.com/rhysd/actionlint/blob/main/docs/checks.md
            %% zizmor: https://docs.zizmor.sh/audits/
            %% commitlint: https://commitlint.js.org/llms.txt
            ci.yml ## runs Prettier, Stylelint, the tests, actionlint, zizmor, commitlint
            dependabot-auto-merge.yml
            %% GitHub Release: https://cli.github.com/manual/gh_release_create
            release.yml ## publishes a GitHub Release when master gets a new manifest version
        %% Dependabot: https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference
        dependabot.yml ## daily updates from Dependabot
        zizmor.yml
    %% RemNote themes: https://plugins.remnote.com/custom-css
    src/ :::highlight ## component CSS: paint only, roles only
        core/ ## selectors with the `rn-` classes that RemNote offers to themes
            "*.css"
        patches/ ## selectors with other hooks: a RemNote change can break them
            "*.css"
    %% Node test runner: https://nodejs.org/api/test.html
    test/ ## coverage and form of the tokens, contrast, repetition
        remnote-tokens.json ## color tokens of one RemNote version
        theme.test.mjs ## run by the Node test runner
    %% color-mix: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/color-mix
    %% relative colors: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Colors/Using_relative_colors
    tokens/ :::highlight ## a color is a role, or a mix of two roles
        palette.css ## RemNote palette, not documented: each step is a mix of two roles
        roles.css ## the only stored colors, one block for each mode
        semantic.css ## derived roles and the documented RemNote color tokens
    AGENTS.md
    %% Marketplace: https://plugins.remnote.com/advanced/submitting_plugins
    README.md ## theme page in the Marketplace
    commitlint.config.mjs
    %% RemNote manifest: https://plugins.remnote.com/advanced/manifest
    manifest.json ## RemNote manifest
    package.json ## npm scripts: format, check, build
    stylelint.config.mjs ## the rules for tokens and components
```
