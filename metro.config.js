const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

module.exports = mergeConfig(defaultConfig, {
  resolver: {
    // Include .cjs and .mjs extensions to handle modern JS modules properly
    sourceExts: [...defaultConfig.resolver.sourceExts, 'cjs', 'mjs', 'jsx'],
  },
  transformer: {
    // Keep inline requires enabled for better performance
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
});
