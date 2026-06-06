import Constants from "expo-constants";

const fromEnv = process.env.EXPO_PUBLIC_API_URL;
const fromHostUri = (() => {
  // Fallback: derive Metro host from Expo Go so a real device can talk to
  // `next dev` on the same machine without configuring `.env`.
  const hostUri =
    (Constants.expoConfig as { hostUri?: string } | null)?.hostUri ??
    (Constants as unknown as { manifest?: { hostUri?: string } }).manifest
      ?.hostUri;
  if (!hostUri) return null;
  const host = hostUri.split(":")[0];
  return `http://${host}:3000`;
})();

export const API_URL = fromEnv?.replace(/\/$/, "") ??
  fromHostUri ??
  "http://10.0.2.2:3000";
