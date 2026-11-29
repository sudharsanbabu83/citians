/** Skip the login UI only for a local Vite session backed by Firebase emulators. */
export const isLocalAdminPreview =
  import.meta.env.DEV &&
  import.meta.env.VITE_USE_EMULATORS === 'true' &&
  import.meta.env.VITE_ADMIN_AUTH_BYPASS === 'true';
