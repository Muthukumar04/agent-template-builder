/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_ACCOUNT_ID: string;
  readonly VITE_PROCESS_ID: string;
  readonly VITE_ACCESS_KEY_ID: string;
  readonly VITE_ACCESS_KEY_SECRET: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
