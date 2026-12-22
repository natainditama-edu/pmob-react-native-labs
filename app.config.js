const GOOGLE_HOST_SUFFIX = ".apps.googleusercontent.com";

function resolveIosUrlScheme(webClientId) {
  if (typeof webClientId === "string") {
    const trimmed = webClientId.trim();
    if (trimmed.endsWith(GOOGLE_HOST_SUFFIX)) {
      const prefix = trimmed.slice(0, -GOOGLE_HOST_SUFFIX.length);
      if (prefix.length > 0) {
        return `com.googleusercontent.apps.${prefix}`;
      }
    }
  }
  return "com.googleusercontent.apps.placeholder";
}

module.exports = ({ config }) => {
  const existingPlugins = Array.isArray(config.plugins) ? config.plugins : [];
  const iosUrlScheme = resolveIosUrlScheme(process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID);

  return {
    ...config,
    plugins: [
      ...existingPlugins,
      [
        "@react-native-google-signin/google-signin",
        {
          iosUrlScheme,
        },
      ],
    ],
  };
};
