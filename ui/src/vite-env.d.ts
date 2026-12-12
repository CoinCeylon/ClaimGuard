/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_CLAIMGUARD_PEPPER?: string;
  readonly VITE_BACKEND?: "simulator" | "midnight";
  readonly VITE_NETWORK_ID?: string;
  readonly VITE_CONTRACT_ADDRESS?: string;
}
