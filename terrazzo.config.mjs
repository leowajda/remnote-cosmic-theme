import { readFileSync } from "node:fs";
import { defineConfig } from "@terrazzo/cli";
import css from "@terrazzo/plugin-css";

const contract = JSON.parse(readFileSync("contract/remnote.json", "utf8"));
const modes = ["light", "dark"];
const required = (prefix, suffix = "") =>
  contract.tokens
    .filter((name) => name.startsWith(prefix) && name.endsWith(suffix))
    .map((name) => name.slice(prefix.length, name.length - suffix.length));

const selectors = {
  light: [
    ":root",
    ".light.light.light",
    ".queue-beautiful-chrome-color-mode--light.queue-beautiful-chrome-color-mode--light",
    ".queue-beautiful-fullscreen-bottom-controls--light-slide .beautiful-queue-newbie-tip.beautiful-queue-newbie-tip",
  ],
  dark: [
    ".dark.dark.dark",
    ".queue-beautiful-chrome-color-mode--dark.queue-beautiful-chrome-color-mode--dark",
    ".queue-beautiful-fullscreen-bottom-controls--dark-slide .beautiful-queue-newbie-tip.beautiful-queue-newbie-tip",
  ],
};

const isPalette = (id) => id.includes(".rn.colors.");
const cssName = (id) =>
  `--${id.split(".").slice(1).join("-")}${isPalette(id) ? "-val" : ""}`;
const triplet = ({ components }) =>
  components.map((channel) => Math.round(channel * 255)).join(" ");

const transform = (token) => {
  if (token.$type !== "color") return undefined;
  if (isPalette(token.id)) return triplet(token.$value);
  if (!token.aliasOf) return `rgb(${triplet(token.$value)})`;
  return isPalette(token.aliasOf)
    ? `rgb(var(${cssName(token.aliasOf)}))`
    : undefined;
};

const pairs = [
  ["text", "page"],
  ["text", "sidebar"],
  ["text", "raised"],
  ["text", "overlay"],
  ["text", "hover"],
  ["text-2", "page"],
  ["text-2", "sidebar"],
  ["text-3", "page"],
  ["text-3", "sidebar"],
  ["text-muted", "page"],
  ["text-muted", "sidebar"],
  ["text-muted", "raised"],
  ["border", "page", "non-text"],
  ["border", "raised", "non-text"],
  ["accent", "page"],
  ["accent", "sidebar"],
  ["accent", "raised"],
  ["accent", "accent-soft"],
  ["accent", "accent-mid"],
  ["on-accent", "accent"],
  ["on-accent", "accent-hover"],
  ["success", "page"],
  ["success", "success-soft"],
  ["warning", "page"],
  ["warning", "warning-soft"],
  ["danger", "page"],
  ["danger", "danger-soft"],
  ["button-on", "button"],
  ["inverse-text", "inverse-bg"],
  ["inverse-text-2", "inverse-bg-2"],
];

export default defineConfig({
  tokens: ["tokens/roles.json", "tokens/rn-colors.json", "tokens/rn-clr.json"],
  outDir: "dist",
  plugins: modes.map((mode) =>
    css({
      filename: `tokens.${mode}.css`,
      include: [`${mode}.**`],
      baseSelector: selectors[mode].join(",\n"),
      baseScheme: mode,
      variableName: (token) => cssName(token.id),
      transform,
    }),
  ),
  lint: {
    rules: {
      "core/required-children": [
        "error",
        {
          matches: modes.flatMap((mode) => [
            {
              match: [`${mode}.rn.colors.*`],
              requiredTokens: required("--rn-colors-", "-val"),
            },
            {
              match: [`${mode}.rn.clr.*`],
              requiredTokens: required("--rn-clr-"),
            },
          ]),
        },
      ],
      "a11y/min-contrast": [
        "error",
        {
          level: "AA",
          pairs: modes.flatMap((mode) =>
            pairs.map(([foreground, background, kind]) => ({
              foreground: `${mode}.cosmic.${foreground}`,
              background: `${mode}.cosmic.${background}`,
              largeText: kind === "non-text",
            })),
          ),
        },
      ],
    },
  },
});
