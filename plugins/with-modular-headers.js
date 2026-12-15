const { withPodfile } = require('@expo/config-plugins');

const directive = 'use_modular_headers!';
const insertionPoint = 'prepare_react_native_project!';

module.exports = config =>
  withPodfile(config, config => {
    const { contents } = config.modResults;

    if (!contents.includes(directive)) {
      if (!contents.includes(insertionPoint)) {
        throw new Error(`Could not find "${insertionPoint}" in the iOS Podfile.`);
      }

      config.modResults.contents = contents.replace(
        insertionPoint,
        `${directive}\n\n${insertionPoint}`,
      );
    }

    return config;
  });
