import { writeFileSync } from "node:fs";
import { extractFile, listPackage } from "@electron/asar";

const [archive] = process.argv.slice(2);
if (!archive) {
  console.error("Usage: npm run contract -- <path to RemNote app.asar>");
  process.exit(1);
}

const files = listPackage(archive).map((path) => path.slice(1));
const read = (path) => extractFile(archive, path).toString("utf8");
const readAll = (directory, extension) =>
  files
    .filter((path) => path.startsWith(directory) && path.endsWith(extension))
    .map(read)
    .join("\n");
const unique = (...matches) => [...new Set(matches.flat())].sort();

const css = readAll("build/static/css/", ".css");
const js = readAll("build/js/", ".js");
const all = css + "\n" + js;

const patterns = {
  token: /--rn-(?:clr|colors)-[\w-]+/g,
  cssProperty: /(?<![\w-])--[A-Za-z][\w-]*/g,
  jsProperty: /(?:(?<=["'`])|(?<=var\())--[a-z][a-z0-9-]+/g,
  hostClass: /(?<![\w-])rn-[a-z0-9]+(?:[_-]+[A-Za-z0-9]+)*/g,
};

const contract = {
  remnote: JSON.parse(read("package.json")).version,
  tokens: unique(all.match(patterns.token)),
  properties: unique(
    css.match(patterns.cssProperty),
    js.match(patterns.jsProperty),
  ),
  classes: unique(all.match(patterns.hostClass)),
};

writeFileSync(
  new URL("remnote.json", import.meta.url),
  JSON.stringify(contract, null, 2) + "\n",
);
console.log(
  "RemNote %s: %d tokens, %d properties, %d classes",
  contract.remnote,
  contract.tokens.length,
  contract.properties.length,
  contract.classes.length,
);
