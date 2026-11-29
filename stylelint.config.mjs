const derived = ["tokens/palette.css", "tokens/semantic.css"];

export default {
  extends: ["stylelint-config-standard"],
  referenceFiles: ["tokens/roles.css", ...derived],
  rules: {
    "at-rule-disallowed-list": ["import"],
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
        "function-allowed-list": [
          ["rgb"],
          { message: "A role is a stored color: use rgb() only" },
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
      files: ["src/*.css"],
      rules: {
        "declaration-property-value-allowed-list": [
          { "background-image": ["none"] },
          { message: "A component can remove an image, not add one" },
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
        "selector-disallowed-list": [
          ["/\\.(light|dark)(?![\\w-])/"],
          { message: "A component has no rule for one mode: use a role" },
        ],
      },
    },
  ],
};
