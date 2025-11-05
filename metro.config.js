const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

module.exports = mergeConfig(defaultConfig, {
  resolver: {
    // Ensure we don't drop defaults like 'json'
    sourceExts: [...defaultConfig.resolver.sourceExts, 'cjs'],
  },
});
