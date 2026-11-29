import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const read = (path) => readFileSync(path, "utf8");
const blocks = (path) =>
  [...read(path).matchAll(/([^{}]+)\{([^}]*)\}/g)].map(
    ([, selectors, body]) => ({
      selectors: selectors.split(",").map((selector) => selector.trim()),
      values: Object.fromEntries(
        [...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [
          name,
          value.replace(/\s+/g, " "),
        ]),
      ),
    }),
  );

const media = /@media[^{]+\{((?:[^{}]*\{[^}]*\})*)\s*\}/g;
const rules = (css) =>
  [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(([, selector, body]) => ({
    selector: selector.trim(),
    body: body.replace(/\s+/g, " ").trim(),
  }));
const components = readdirSync("src", { recursive: true })
  .filter((file) => file.endsWith(".css"))
  .map((file) => {
    const css = read("src/" + file);
    const inMedia = [...css.matchAll(media)].map(([, inner]) => inner);
    return { file, scopes: [css.replace(media, ""), ...inMedia].map(rules) };
  });

const remnote = JSON.parse(read("test/remnote-tokens.json"));
const [shared, light, dark] = blocks("tokens/roles.css");
const [palette] = blocks("tokens/palette.css");
const [semantic] = blocks("tokens/semantic.css");
const modes = { light, dark };
const derived = { ...palette.values, ...semantic.values };

const lookup = (name, mode) => {
  const value =
    derived[name] ?? modes[mode].values[name] ?? shared.values[name];
  assert.ok(value, name + " has no value in " + mode + " mode");
  return value;
};
const stored = (name) =>
  derived[name] ?? light.values[name] ?? shared.values[name];
const channels = (value, mode) => {
  const stored = value.match(/^rgb\((\d+) (\d+) (\d+)\)$/);
  if (stored) return stored.slice(1).map(Number);
  const role = value.match(/^(?:from )?var\((--[\w-]+)\)(?: r g b)?$/);
  if (role) return channels(lookup(role[1], mode), mode);
  const mix = value.match(
    /^(?:from )?color-mix\(in srgb, var\((--[\w-]+)\) var\((--[\w-]+)\), var\((--[\w-]+)\)\)(?: r g b)?$/,
  );
  assert.ok(
    mix,
    value + " is not a stored color, a role, or a mix of two roles",
  );
  const weight = parseFloat(lookup(mix[2], mode)) / 100;
  const [first, second] = [mix[1], mix[3]].map((name) =>
    channels(lookup(name, mode), mode),
  );
  return first.map(
    (channel, index) => channel * weight + second[index] * (1 - weight),
  );
};
const luminance = (color) => {
  const [red, green, blue] = color.map((channel) => {
    const share = channel / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};
const contrast = (foreground, background, mode) => {
  const [lighter, darker] = [foreground, background]
    .map((name) => luminance(channels(lookup(name, mode), mode)))
    .sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
};

const accentFamilies = ["blue", "cyan", "primary"];
const paletteNames = remnote.tokens.filter((name) =>
  /^--rn-colors-.+-val$/.test(name),
);
const semanticNames = remnote.tokens.filter((name) =>
  name.startsWith("--rn-clr-"),
);
const families = [
  ...new Set(
    paletteNames.map(
      (name) => name.match(/^--rn-colors-([a-z]+)-\d+-val$/)?.[1],
    ),
  ),
].filter((family) => family && family !== "gray");

test("the theme sets each RemNote color token, and no other", () => {
  assert.deepEqual(Object.keys(palette.values).sort(), paletteNames.toSorted());
  assert.deepEqual(
    Object.keys(semantic.values)
      .filter((name) => name.startsWith("--rn-"))
      .sort(),
    semanticNames.toSorted(),
  );
});

test("the two modes store the same roles", () => {
  assert.deepEqual(Object.keys(light.values), Object.keys(dark.values));
});

test("the derived colors apply where a mode applies", () => {
  const everyMode = [...light.selectors, ...dark.selectors];
  assert.deepEqual(palette.selectors, everyMode);
  assert.deepEqual(semantic.selectors, everyMode);
});

test("each palette step is a mix of its own ink", () => {
  const expected = (name) => {
    const [, family, step] = name.match(
      /^--rn-colors-([a-z]+)(?:-(\d+))?-val$/,
    );
    if (family === "white") return "from var(--cosmic-page) r g b";
    if (family === "black") return "from var(--cosmic-text-strong) r g b";
    const mix = (ink, weight, end) =>
      "from color-mix(in srgb, var(--cosmic-" +
      ink +
      ") var(--cosmic-" +
      weight +
      "), var(--cosmic-" +
      end +
      ")) r g b";
    if (family === "gray") return mix("text", "gray-" + step, "page");
    const ink = accentFamilies.includes(family) ? "accent" : family;
    return mix(ink, "step-" + step, step <= 60 ? "page" : "text-strong");
  };
  for (const name of paletteNames)
    assert.equal(palette.values[name], expected(name), name);
});

test("the gray text role has the same value in the HSL form", () => {
  for (const mode of Object.keys(modes)) {
    const [red, green, blue] = channels(lookup("--cosmic-text", mode), mode);
    assert.ok(
      red === green && green === blue,
      "text is not a neutral gray in " + mode + " mode",
    );
    assert.equal(
      lookup("--cosmic-text-hsl", mode),
      "0, 0%, " + Math.round(red / 2.55) + "%",
    );
  }
});

test("text and borders are readable in the two modes", () => {
  const role = (name) => "--cosmic-" + name;
  const step = (family, number) =>
    "--rn-colors-" + family + "-" + number + "-val";
  const text = [
    ["text", "page"],
    ["text", "sidebar"],
    ["text", "card"],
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
    ["accent", "page"],
    ["accent", "sidebar"],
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
    ["button-on", "button"],
    ["inverse-text", "inverse-bg"],
    ["inverse-text-2", "inverse-bg-2"],
  ].map((pair) => [...pair.map(role), 4.5]);
  const borders = [
    ["border", "page"],
    ["border", "raised"],
  ].map((pair) => [...pair.map(role), 3]);
  const steps = [...families, "gray"].flatMap((family) => [
    [step(family, 60), step(family, 0), 4.5],
    [step(family, 80), step(family, 10), 4.5],
    [step(family, 100), step(family, 20), 4.5],
  ]);

  const failures = Object.keys(modes).flatMap((mode) =>
    [...text, ...borders, ...steps]
      .map(([foreground, background, minimum]) => ({
        mode,
        foreground,
        background,
        minimum,
        contrast: Number(contrast(foreground, background, mode).toFixed(2)),
      }))
      .filter((pair) => pair.contrast < pair.minimum),
  );
  assert.deepEqual(failures, []);
});

test("each component rule with a text color and a surface is readable", () => {
  const role = (body, property) =>
    body.match(
      new RegExp("(?:^|; )" + property + ": var\\((--cosmic-[\\w-]+)\\);"),
    )?.[1];
  const failures = components.flatMap(({ file, scopes }) =>
    scopes.flat().flatMap(({ selector, body }) => {
      const pair = [role(body, "color"), role(body, "background-color")];
      if (!pair.every((name) => name && stored(name))) return [];
      return Object.keys(modes)
        .map((mode) => ({
          file,
          selector,
          mode,
          contrast: Number(contrast(...pair, mode).toFixed(2)),
        }))
        .filter((result) => result.contrast < 4.5);
    }),
  );
  assert.deepEqual(failures, []);
});

test("no two rules in a component file hold the same declarations", () => {
  const repeated = components.flatMap(({ file, scopes }) =>
    scopes.flatMap((scope) =>
      scope
        .filter(
          (rule, index) =>
            scope.findIndex((other) => other.body === rule.body) !== index,
        )
        .map((rule) => file + ": " + rule.selector),
    ),
  );
  assert.deepEqual(repeated, []);
});
