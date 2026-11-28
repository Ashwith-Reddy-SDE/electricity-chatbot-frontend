import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { DEFAULT_BRAND } from './BrandContext';

if (DEFAULT_BRAND) document.title = `${DEFAULT_BRAND} - Customer Support`;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
