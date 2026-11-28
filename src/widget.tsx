import { createRoot } from 'react-dom/client';
import WidgetApp from './WidgetApp';
import { ApiContext } from './ApiContext';
import { BrandContext, DEFAULT_BRAND } from './BrandContext';

function mount() {
  // Read backend URL from the script tag: <script src="widget.js" data-api-url="https://...">
  const scripts = document.querySelectorAll<HTMLScriptElement>('script[data-api-url]');
  const script = scripts[scripts.length - 1];
  const apiUrl = script?.getAttribute('data-api-url') ?? '';
  // Optional company name: <script ... data-brand-name="Acme Energy">
  const brand = script?.getAttribute('data-brand-name')?.trim() || DEFAULT_BRAND;

  const container = document.createElement('div');
  container.id = 'energy-chat-widget-root';
  document.body.appendChild(container);

  createRoot(container).render(
    <ApiContext.Provider value={apiUrl}>
      <BrandContext.Provider value={brand}>
        <WidgetApp />
      </BrandContext.Provider>
    </ApiContext.Provider>,
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount);
} else {
  mount();
}
