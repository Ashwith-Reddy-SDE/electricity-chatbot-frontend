import { createContext, useContext } from 'react';

// Company name shown in the UI. Set at build time with VITE_BRAND_NAME, or per
// embed with <script src="widget.js" data-brand-name="...">. Empty = neutral wording.
export const DEFAULT_BRAND = (import.meta.env.VITE_BRAND_NAME ?? '').trim();

export const BrandContext = createContext(DEFAULT_BRAND);

export const useBrand = () => useContext(BrandContext);

/** Title used in headers: the brand name, or "Customer Support" when unset. */
export const brandTitle = (brand: string) => brand || 'Customer Support';
