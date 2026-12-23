import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { describe, test } from "node:test";

const MODES = ["light", "dark"];
const ACCENT_HUES = ["blue", "cyan", "primary"];
const TEXT_ON_SURFACE = [
  ["text", "page"],
  ["text", "sidebar"],
  ["text", "sidebar-hover"],
  ["text", "sidebar-selected"],
  ["text", "card"],
  ["text", "raised"],
  ["text", "overlay"],
  ["text", "overlay-hover"],
  ["text", "hover"],
  ["text", "pressed"],
  ["text", "highlight-red"],
  ["text", "highlight-orange"],
  ["text", "highlight-yellow"],
  ["text", "highlight-blue"],
  ["text", "highlight-purple"],
  ["text", "highlight-green"],
  ["text-2", "page"],
  ["text-2", "sidebar"],
  ["text-2", "card"],
  ["text-2", "raised"],
  ["text-2", "overlay"],
  ["text-2", "overlay-hover"],
  ["text-3", "page"],
  ["text-3", "sidebar"],
  ["text-3", "card"],
  ["text-3", "overlay"],
  ["accent", "page"],
  ["accent", "sidebar"],
  ["accent", "card"],
  ["accent", "raised"],
  ["accent", "accent-soft"],
  ["accent", "accent-mid"],
  ["on-accent", "accent"],
  ["on-accent", "accent-hover"],
  ["on-accent", "accent-pressed"],
  ["green", "green-soft"],
  ["green", "green-mid"],
  ["orange", "orange-soft"],
  ["orange", "orange-mid"],
  ["red", "red-soft"],
  ["red", "red-mid"],
  ["inverse-text", "inverse-bg"],
  ["inverse-text-2", "inverse-bg-2"],
];
const BORDER_ON_SURFACE = [
  ["border", "page"],
  ["border", "raised"],
];
const STEP_ON_STEP = [
  [60, 0],
  [80, 10],
  [100, 20],
];

const MEDIA_BLOCK = /(@media[^{]+)\{((?:[^{}]*\{[^}]*\})*)\s*\}/g;
const RULE = /([^{}]+)\{([^}]*)\}/g;
const DECLARATION = /([\w-]+):\s*([^;]+);/g;
const NUMBERS = /^rgb\((\d+) (\d+) (\d+)(?: \/ (\d+)%)?\)$/;
const REFERENCE = /^var\((--[\w-]+)\)$/;
const MIX =
  /^color-mix\(in srgb, var\((--[\w-]+)\) var\((--[\w-]+)\), var\((--[\w-]+)\)\)$/;
const RELATIVE = /^from (.+) r g b$/;
const HUE_VARIABLE = /^--rn-colors-([a-z]+)(?:-(\d+))?-val$/;

const squeeze = (text) => text.replace(/\s+/g, " ").trim();

const rulesIn = (css, scope) =>
  [...css.matchAll(RULE)].map(([, selector, body]) => ({
    scope,
    selector: squeeze(selector),
    declarations: Object.fromEntries(
      [...body.matchAll(DECLARATION)].map(([, property, value]) => [
        property,
        squeeze(value),
      ]),
    ),
  }));

const parse = (path) => {
  const css = readFileSync(path, "utf8");
  const inMedia = [...css.matchAll(MEDIA_BLOCK)].flatMap(([, query, inner]) =>
    rulesIn(inner, squeeze(query)),
  );
  return [...rulesIn(css.replace(MEDIA_BLOCK, ""), "all"), ...inMedia];
};

const [shared, light, dark] = parse("src/colors/base.css");
const [mixes] = parse("src/colors/mixes.css");
const [remnote] = parse("src/colors/remnote.css");
const base = { light, dark };
const components = ["core", "patches"].flatMap((folder) =>
  readdirSync("src/" + folder).map((name) => {
    const file = "src/" + folder + "/" + name;
    return { file, rules: parse(file) };
  }),
);
const remnoteNames = JSON.parse(
  readFileSync("test/remnote-tokens.json", "utf8"),
).tokens;
const hueNames = remnoteNames.filter((name) => HUE_VARIABLE.test(name));
const useNames = remnoteNames.filter((name) => name.startsWith("--rn-clr-"));
const hues = new Set(
  hueNames
    .map((name) => name.match(HUE_VARIABLE))
    .filter(([, , step]) => step !== undefined)
    .map(([, hue]) => hue),
);

const values = Object.fromEntries(
  MODES.map((mode) => [
    mode,
    {
      ...shared.declarations,
      ...base[mode].declarations,
      ...mixes.declarations,
      ...remnote.declarations,
    },
  ]),
);

const cosmic = (name) => "--cosmic-" + name;
const hueStep = (hue, step) => "--rn-colors-" + hue + "-" + step + "-val";

const valueOf = (name, mode) => {
  const value = values[mode][name];
  assert.ok(value, name + " has no value in " + mode + " mode");
  return value;
};

const blend = (front, back, share) =>
  front.map((channel, index) => channel * share + back[index] * (1 - share));

const rgb = (name, mode) => {
  const value = valueOf(name, mode);
  const color = value.match(RELATIVE)?.[1] ?? value;
  const numbers = color.match(NUMBERS);
  if (numbers) {
    const [, red, green, blue, opacity] = numbers;
    const paint = [red, green, blue].map(Number);
    return opacity === undefined
      ? paint
      : blend(paint, rgb(cosmic("page"), mode), opacity / 100);
  }
  const reference = color.match(REFERENCE);
  if (reference) return rgb(reference[1], mode);
  const mix = color.match(MIX);
  assert.ok(mix, name + " is not numbers, a color, or a mix of two: " + value);
  const [, first, weight, second] = mix;
  return blend(
    rgb(first, mode),
    rgb(second, mode),
    parseFloat(valueOf(weight, mode)) / 100,
  );
};

const luminance = (name, mode) => {
  const [red, green, blue] = rgb(name, mode).map((channel) => {
    const share = channel / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrast = (foreground, background, mode) => {
  const [lighter, darker] = [foreground, background]
    .map((name) => luminance(name, mode))
    .sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
};

const belowMinimum = (pairs, minimum) =>
  MODES.flatMap((mode) =>
    pairs
      .map(({ foreground, background, ...place }) => ({
        ...place,
        mode,
        foreground,
        background,
        contrast: Number(contrast(foreground, background, mode).toFixed(2)),
      }))
      .filter((pair) => pair.contrast < minimum),
  );

const expectedHueValue = (name) => {
  const [, hue, step] = name.match(HUE_VARIABLE);
  const mix = (color, weight, end) =>
    "from color-mix(in srgb, var(" +
    cosmic(color) +
    ") var(" +
    cosmic(weight) +
    "), var(" +
    cosmic(end) +
    ")) r g b";
  if (hue === "white") return "from var(" + cosmic("page") + ") r g b";
  if (hue === "black") return "from var(" + cosmic("text-strong") + ") r g b";
  if (hue === "gray") return mix("text", "gray-" + step, "page");
  const ink = ACCENT_HUES.includes(hue) ? "accent" : hue;
  return mix(ink, "step-" + step, Number(step) <= 60 ? "page" : "text-strong");
};

describe("colors", () => {
  test("the theme sets each RemNote color variable, and no other", () => {
    assert.deepEqual(
      Object.keys(remnote.declarations).sort(),
      [...hueNames, ...useNames].sort(),
    );
  });

  test("the two modes hold the same base colors", () => {
    assert.deepEqual(
      Object.keys(light.declarations),
      Object.keys(dark.declarations),
    );
  });

  test("the mixes and the RemNote variables apply where a mode applies", () => {
    const everyMode = light.selector + ", " + dark.selector;
    assert.equal(mixes.selector, everyMode);
    assert.equal(remnote.selector, everyMode);
  });

  test("each step of a hue is a mix of the ink of that hue", () => {
    for (const name of hueNames)
      assert.equal(remnote.declarations[name], expectedHueValue(name), name);
  });

  test("the gray text color has the same value in the HSL form", () => {
    for (const mode of MODES) {
      const [red, green, blue] = rgb(cosmic("text"), mode);
      assert.ok(
        red === green && green === blue,
        "text is not a neutral gray in " + mode + " mode",
      );
      assert.equal(
        valueOf(cosmic("text-hsl"), mode),
        "0, 0%, " + Math.round(red / 2.55) + "%",
      );
    }
  });

  test("text is readable on each surface in the two modes", () => {
    const pairs = TEXT_ON_SURFACE.map(([text, surface]) => ({
      foreground: cosmic(text),
      background: cosmic(surface),
    }));
    assert.deepEqual(belowMinimum(pairs, 4.5), []);
  });

  test("a border is visible on each surface in the two modes", () => {
    const pairs = BORDER_ON_SURFACE.map(([border, surface]) => ({
      foreground: cosmic(border),
      background: cosmic(surface),
    }));
    assert.deepEqual(belowMinimum(pairs, 3), []);
  });

  test("a dark step of a hue is readable on a light step of that hue", () => {
    const pairs = [...hues].flatMap((hue) =>
      STEP_ON_STEP.map(([text, surface]) => ({
        foreground: hueStep(hue, text),
        background: hueStep(hue, surface),
      })),
    );
    assert.deepEqual(belowMinimum(pairs, 4.5), []);
  });
});

describe("components", () => {
  test("a rule that sets text and surface is readable in the two modes", () => {
    const colorOf = (rule, property) =>
      rule.declarations[property]?.match(REFERENCE)?.[1];
    const pairs = components
      .flatMap(({ file, rules }) =>
        rules.map((rule) => ({
          file,
          selector: rule.selector,
          foreground: colorOf(rule, "color"),
          background: colorOf(rule, "background-color"),
        })),
      )
      .filter((pair) =>
        [pair.foreground, pair.background].every(
          (name) => name in values.light,
        ),
      );
    assert.notEqual(pairs.length, 0);
    assert.deepEqual(belowMinimum(pairs, 4.5), []);
  });

  test("no two rules in a file hold the same declarations", () => {
    const repeated = components.flatMap(({ file, rules }) => {
      const seen = new Set();
      return rules
        .filter((rule) => {
          const key = rule.scope + JSON.stringify(rule.declarations);
          const isRepeated = seen.has(key);
          seen.add(key);
          return isRepeated;
        })
        .map((rule) => file + ": " + rule.selector);
    });
    assert.deepEqual(repeated, []);
  });
});
