import { createContext, useContext } from 'react';

// Provides the backend base URL to all components.
// Empty string = use relative URLs (works for the standalone full-page app via Vite proxy).
// Absolute URL = used by the embeddable widget when calling a remote backend.
export const ApiContext = createContext('');

export const useApiUrl = () => useContext(ApiContext);
