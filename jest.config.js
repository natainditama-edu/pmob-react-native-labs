const expoPreset = require("jest-expo/jest-preset");

const jsTransform = expoPreset.transform["\\.[jt]sx?$"];
const transform = { ...expoPreset.transform };

delete transform["\\.[jt]sx?$"];
transform["\\.(?:m?[jt]s|[jt]sx)$"] = jsTransform;

module.exports = {
  ...expoPreset,
  transform,
  transformIgnorePatterns: [
    "/node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|@react-native-google-signin|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|@sentry/react-native|native-base|standard-navigation|firebase|@firebase|@tamagui))",
    "/node_modules/react-native-reanimated/plugin/",
    "/node_modules/@react-native/babel-preset/",
  ],
};
