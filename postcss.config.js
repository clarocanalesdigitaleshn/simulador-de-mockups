export default {
  plugins: {
    '@tailwindcss/postcss': {},
    'postcss-color-functional-notation': { preserve: false },
    'postcss-preset-env': {
      stage: 0,
      features: {
        'oklab-function': { preserve: false },
        'color-functional-notation': { preserve: false },
      },
    },
    'autoprefixer': {},
  },
};
