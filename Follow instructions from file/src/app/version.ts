// Global application version and build number metadata
// Generated dynamically at build/dev time via Vite's define or environment variables

declare const __APP_BUILD_INFO__: string | undefined;
declare const __APP_VERSION__: string | undefined;

export const APP_VERSION: string =
  (typeof __APP_VERSION__ !== "undefined" && __APP_VERSION__) ||
  import.meta.env.VITE_APP_VERSION ||
  "v2.5.0";

export const BUILD_NUMBER: string =
  (typeof __APP_BUILD_INFO__ !== "undefined" && __APP_BUILD_INFO__) ||
  import.meta.env.VITE_BUILD_NUMBER ||
  "Build 2026.10.08";
