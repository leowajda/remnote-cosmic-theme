const derived = ["tokens/palette.css", "tokens/semantic.css"];
const state = "aria-current|aria-selected|data-disabled|data-state|type";

export default {
  extends: ["stylelint-config-standard"],
  referenceFiles: ["tokens/roles.css", ...derived],
  rules: {
    "at-rule-allowed-list": ["media"],
    "color-named": "never",
    "color-no-hex": true,
    "comment-pattern": "^$",
    "custom-property-pattern": "^(cosmic|rn|beautiful-queue)-[a-z0-9-]+$",
    "declaration-no-important": true,
    "declaration-property-value-no-unknown": true,
    "max-nesting-depth": 0,
    "no-descending-specificity": true,
    "no-unknown-custom-properties": true,
    "selector-class-pattern": null,
    "selector-max-id": 0,
    "selector-max-specificity": "0,4,1",
    "value-type-custom-property-required-list": [
      ["color"],
      { ignoreValues: ["transparent", "currentcolor", "inherit"] },
    ],
  },
  overrides: [
    {
      files: ["tokens/roles.css"],
      rules: {
        "property-allowed-list": [
          ["/^--cosmic-/"],
          { message: "This file stores roles only" },
        ],
        "function-allowed-list": [
          ["rgb"],
          { message: "A role is a stored color: use rgb() only" },
        ],
      },
    },
    {
      files: ["tokens/palette.css"],
      rules: {
        "property-allowed-list": [
          ["/^--rn-colors-/"],
          { message: "This file sets RemNote palette tokens only" },
        ],
      },
    },
    {
      files: ["tokens/semantic.css"],
      rules: {
        "property-allowed-list": [
          ["/^--(cosmic|rn-clr)-/"],
          { message: "This file sets derived roles and semantic tokens only" },
        ],
      },
    },
    {
      files: derived,
      rules: {
        "function-allowed-list": [
          ["var", "color-mix"],
          { message: "A derived color is a role or a mix of two roles" },
        ],
      },
    },
    {
      files: ["src/**/*.css"],
      rules: {
        "declaration-property-value-allowed-list": [
          {
            "background-image": ["none"],
            opacity: ["1"],
            "border-radius": ["/^var\\(--cosmic-radius-[a-z]+\\)$/"],
            outline: ["var(--cosmic-focus)"],
          },
          { message: "Use a role here. An image is none, an opacity is 1" },
        ],
        "declaration-property-value-disallowed-list": [
          { "/^[a-z]/": ["/var\\(--(?!cosmic-)/"] },
          { message: "A component reads COSMIC roles only" },
        ],
        "function-allowed-list": [
          ["var"],
          { message: "A component uses a role: write var(--cosmic-name)" },
        ],
        "property-allowed-list": [
          [
            "accent-color",
            "background-color",
            "background-image",
            "border-color",
            "/^border-(top|right|bottom|left)-color$/",
            "border-radius",
            "box-shadow",
            "color",
            "fill",
            "opacity",
            "outline",
            "outline-offset",
            "scrollbar-color",
            "stroke",
            "text-decoration-color",
            "/^--/",
          ],
          { message: "A component sets paint only: color, radius, shadow" },
        ],
      },
    },
    {
      files: ["src/core/*.css"],
      rules: {
        "selector-attribute-name-disallowed-list": [
          [new RegExp("^(?!(" + state + ")$)")],
          { message: "A core selector uses a state attribute only" },
        ],
        "selector-class-pattern": [
          "^rn-",
          { message: "A core selector uses rn- classes only" },
        ],
      },
    },
    {
      files: ["src/patches/*.css"],
      rules: {
        "selector-class-pattern": [
          "^(?!(light|dark)$)",
          { message: "A component has no rule for one mode: use a role" },
        ],
        "selector-disallowed-list": [
          [new RegExp("^(?![\\s\\S]*(\\.(?!rn-)|\\[(?!(" + state + ")\\b)))")],
          {
            message: "This selector uses rn- classes only: move it to src/core",
            splitList: true,
          },
        ],
      },
    },
  ],
};
