# Agent guide

COSMIC is a RemNote theme: one CSS file that sets RemNote's color variables and paints some of its components.

The diagram is the guide. Each `##` text gives a purpose or a rule, and `npm run check` enforces the rules. Each `%%` line gives the documentation of the tool that the next lines name.

```mermaid
---
config:
  treeView:
    showIcons: true
---
treeView-beta
    %% GitHub Actions: https://docs.github.com/en/actions
    .github/ ## the GitHub page and automation with GitHub Actions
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
        README.md ## the page on GitHub
    art/ ## sources of the banner and the logo: renders go to art/png/, which Git ignores
        horizon-dark.svg ## the banner, with horizon-white.svg for light mode
        horizon-white.svg
        logo.svg ## the source of assets/logo.png
        "*.svg" ## the banner studies
    assets/
        logo.png ## the Marketplace logo, made from art/logo.svg
        screenshots/ ## light and dark views for the two READMEs
    %% RemNote themes: https://plugins.remnote.com/custom-css
    src/ :::highlight ## the theme: the build joins colors, core, patches in this sequence
        %% color-mix: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/color-mix
        %% relative colors: https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Colors/Using_relative_colors
        colors/ ## each color is a base color, or a mix of two COSMIC colors
            base.css ## the only colors written as numbers, one block for each mode
            mixes.css ## COSMIC colors made from base colors
            remnote.css ## the color variables of RemNote, each set to a COSMIC color
        core/ ## paint only, COSMIC colors only, selectors with the rn- classes of RemNote only
            "*.css"
        patches/ ## paint only, COSMIC colors only, selectors with other hooks that a RemNote change can break
            "*.css"
    %% Node test runner: https://nodejs.org/api/test.html
    test/ ## coverage and form of the colors, contrast, repetition
        remnote-tokens.json ## color variables of one RemNote version
        theme.test.mjs ## run by the Node test runner
    AGENTS.md
    %% Marketplace: https://plugins.remnote.com/advanced/submitting_plugins
    README.md ## theme page in the Marketplace
    commitlint.config.mjs
    %% RemNote manifest: https://plugins.remnote.com/advanced/manifest
    manifest.json ## RemNote manifest: a new version makes a release
    package.json ## npm scripts: format, check, build makes dist/cosmic.zip
    stylelint.config.mjs ## the rules for the colors and the components
```

Keep changes small. Use Conventional Commits. Keep the release ID `cosmic-dark`. Use low-cost agents for bounded tasks. Check visual changes against RemNote's own styles and markup. The repository does not check RemNote: fix a RemNote change when a user reports it.
