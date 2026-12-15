module.exports = ({ config }) => {
  const googleMapsApiKey = process.env.IOS_GOOGLE_MAPS_API_KEY;

  return {
    ...config,
    extra: {
      ...config.extra,
      appStoreId: process.env.APP_STORE_ID || null,
    },
    ios: {
      ...config.ios,
      config: {
        ...config.ios?.config,
        ...(googleMapsApiKey ? { googleMapsApiKey } : {}),
      },
    },
  };
};
