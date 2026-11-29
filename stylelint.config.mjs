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
    "function-disallowed-list": [
      "/^(repeating-)?(linear|radial|conic)-gradient$/",
    ],
    "no-descending-specificity": true,
    "no-unknown-custom-properties": true,
    "selector-class-pattern": null,
    "selector-max-id": 0,
    "selector-max-specificity": "0,4,1",
    "value-type-custom-property-required-list": [
      ["color"],
      { ignoreValues: ["transparent", "currentcolor"] },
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
  ],
};
