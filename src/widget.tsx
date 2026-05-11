import { createRoot } from 'react-dom/client';
import WidgetApp from './WidgetApp';
import { ApiContext } from './ApiContext';

function mount() {
  // Read backend URL from the script tag: <script src="widget.js" data-api-url="https://...">
  const scripts = document.querySelectorAll<HTMLScriptElement>('script[data-api-url]');
  const script = scripts[scripts.length - 1];
  const apiUrl = script?.getAttribute('data-api-url') ?? '';

  const container = document.createElement('div');
  container.id = 'energy-chat-widget-root';
  document.body.appendChild(container);

  createRoot(container).render(
    <ApiContext.Provider value={apiUrl}>
      <WidgetApp />
    </ApiContext.Provider>,
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount);
} else {
  mount();
}
