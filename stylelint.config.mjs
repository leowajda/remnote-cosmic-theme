const colors = "src/colors/";
const components = ["src/core/*.css", "src/patches/*.css"];
const state = "aria-current|aria-selected|data-disabled|data-state|type";

export default {
  extends: ["stylelint-config-standard"],
  referenceFiles: [colors + "*.css"],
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
      files: [colors + "base.css"],
      rules: {
        "property-allowed-list": [
          ["/^--cosmic-/"],
          { message: "This file holds COSMIC colors only" },
        ],
        "function-allowed-list": [
          ["rgb"],
          { message: "A base color is written as numbers: use rgb() only" },
        ],
      },
    },
    {
      files: [colors + "mixes.css"],
      rules: {
        "property-allowed-list": [
          ["/^--cosmic-/"],
          { message: "This file holds COSMIC colors only" },
        ],
        "function-allowed-list": [
          ["var", "color-mix"],
          {
            message:
              "A mix is made from COSMIC colors: use var() and color-mix()",
          },
        ],
      },
    },
    {
      files: [colors + "remnote.css"],
      rules: {
        "property-allowed-list": [
          ["/^--rn-(colors|clr)-/"],
          { message: "This file sets the color variables of RemNote only" },
        ],
        "function-allowed-list": [
          ["var", "color-mix"],
          { message: "A RemNote variable is a COSMIC color, or a mix of two" },
        ],
      },
    },
    {
      files: components,
      rules: {
        "declaration-property-value-allowed-list": [
          {
            "background-image": ["none"],
            opacity: ["1"],
            "border-radius": ["/^var\\(--cosmic-radius-[a-z]+\\)$/"],
            outline: ["var(--cosmic-focus)"],
          },
          {
            message:
              "Use a COSMIC value here. An image is none, an opacity is 1",
          },
        ],
        "declaration-property-value-disallowed-list": [
          { "/^[a-z]/": ["/var\\(--(?!cosmic-)/"] },
          { message: "A component reads COSMIC colors only" },
        ],
        "function-allowed-list": [
          ["var"],
          {
            message:
              "A component uses a COSMIC color: write var(--cosmic-name)",
          },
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
          {
            message: "A component has no rule for one mode: use a COSMIC color",
          },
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
