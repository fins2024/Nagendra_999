/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_IBM_API_URL?: string;
  readonly VITE_IBM_BEARER_TOKEN?: string;
  readonly VITE_IBM_INSTANCE_CRN?: string;
  readonly [key: string]: string | undefined;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}


