declare module "*.woff2" {
  const url: string;
  export default url;
}

declare module "*.scss";
declare module "*.css";

interface ImportMetaEnv {
  VITE_APP_GIT_SHA: string;
  // The port to run the dev server
  VITE_APP_PORT: string;

  VITE_APP_BACKEND_V2_GET_URL: string;
  VITE_APP_BACKEND_V2_POST_URL: string;

  VITE_APP_LIBRARY_URL: string;
  VITE_APP_LIBRARY_BACKEND: string;

  // Collaboration WebSocket server
  VITE_APP_WS_SERVER_URL: string;

  // set this only if using the collaboration workflow we use on excalidraw.com
  VITE_APP_PORTAL_URL: string;
  VITE_APP_AI_BACKEND: string;

  VITE_APP_FIREBASE_CONFIG: string;

  // Disable live reload while debugging service workers.
  VITE_APP_DEV_DISABLE_LIVE_RELOAD: string;
  // To enable bounding box for text containers
  VITE_APP_DEBUG_ENABLE_TEXT_CONTAINER_BOUNDING_BOX: string;

  VITE_APP_DISABLE_SENTRY: string;
  VITE_APP_ENABLE_TRACKING: string;

  VITE_APP_DISABLE_PREVENT_UNLOAD: string;
  BASE_URL: string;
  MODE: string;
  DEV: boolean;
  PROD: boolean;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
