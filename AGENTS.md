# Agent guide

COSMIC is a RemNote theme: one CSS file that sets RemNote's color tokens and styles some of its components.

Keep changes small. Use Conventional Commits. Keep the release ID `cosmic-dark`. Use low-cost agents for bounded tasks. Check visual changes against RemNote's own styles and markup.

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
            %% Terrazzo: https://terrazzo.app/llms.txt
            %% Stylelint: https://stylelint.io/user-guide/rules
            %% Prettier: https://prettier.io/llms.txt
            %% actionlint: https://github.com/rhysd/actionlint/blob/main/docs/checks.md
            %% zizmor: https://docs.zizmor.sh/audits/
            %% commitlint: https://commitlint.js.org/llms.txt
            ci.yml ## runs Terrazzo, Stylelint, Prettier, actionlint, zizmor, commitlint
            contract.yml ## compares the contract with the latest RemNote release
            dependabot-auto-merge.yml
            %% GitHub Release: https://cli.github.com/manual/gh_release_create
            release.yml ## publishes a GitHub Release from a version tag
        %% Dependabot: https://docs.github.com/en/code-security/dependabot/working-with-dependabot/dependabot-options-reference
        dependabot.yml ## daily updates from Dependabot
        zizmor.yml
    %% RemNote themes: https://plugins.remnote.com/custom-css
    contract/ ## what RemNote gives to a theme
        %% asar: https://github.com/electron/asar
        extract.mjs ## reads the RemNote archive with asar
        remnote.json ## generated: tokens, properties, classes
    src/ :::highlight ## component CSS, checked by Stylelint
        "*.css"
    %% DTCG: https://www.designtokens.org/tr/2025.10/format/
    tokens/ :::highlight ## colors in DTCG format, built by Terrazzo
        rn-clr.json ## RemNote semantic tokens
        rn-colors.json ## RemNote palette tokens
        roles.json ## COSMIC roles
    AGENTS.md
    %% Marketplace: https://plugins.remnote.com/advanced/submitting_plugins
    README.md ## theme page in the Marketplace
    commitlint.config.mjs
    %% RemNote manifest: https://plugins.remnote.com/advanced/manifest
    manifest.json ## RemNote manifest
    package.json ## npm scripts
    stylelint.config.mjs ## allows only roles and contract names
    terrazzo.config.mjs ## coverage and contrast gates
```
