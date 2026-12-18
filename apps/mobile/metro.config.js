const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Native compilation generates large CMake/Gradle trees inside workspace dependencies.
// They contain no Metro sources and can exhaust Windows' watcher startup deadline.
config.resolver.blockList = [
  ...[].concat(config.resolver.blockList ?? []),
  /[\\/]android[\\/](?:build|\.cxx|\.gradle)[\\/]/,
  /[\\/]android[\\/]app[\\/](?:build|\.cxx)[\\/]/,
];

module.exports = config;
