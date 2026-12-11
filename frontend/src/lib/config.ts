// The only file that reads import.meta.env (Jest swaps it for a stub).
export const API_BASE_URL: string = import.meta.env.VITE_API_URL || '/api';
