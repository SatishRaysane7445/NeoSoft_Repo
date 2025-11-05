module.exports = {
  presets: ['module:metro-react-native-babel-preset'],
  overrides: [
    {
      test: /node_modules\/react-native\//,
      plugins: [
        // React Native sources can contain a mix of Flow and TS assertions
        ['@babel/plugin-transform-flow-strip-types', { requireDirective: false }],
        ['@babel/plugin-transform-typescript', { isTSX: false, allowDeclareFields: true, onlyRemoveTypeImports: true }],
      ],
    },
  ],
};
