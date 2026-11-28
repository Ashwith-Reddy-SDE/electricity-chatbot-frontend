import { useState } from 'react';
import AuthGate from './components/AuthGate';
import Chat from './components/Chat';
import { AccountInfo } from './types';
import { useBrand, brandTitle } from './BrandContext';

const PANEL_WIDTH = 380;
const PANEL_HEIGHT = 560;

type PanelState =
  | { stage: 'auth' }
  | { stage: 'chat'; customerType: 'new' }
  | { stage: 'chat'; customerType: 'existing'; account: AccountInfo; token: string };

export default function WidgetApp() {
  const brand = useBrand();
  const [isOpen, setIsOpen] = useState(false);
  const [panelState, setPanelState] = useState<PanelState>({ stage: 'auth' });

  function handleSummaryLoaded(summary: unknown) {
    setPanelState((prev) =>
      prev.stage === 'chat' && prev.customerType === 'existing'
        ? { ...prev, account: { ...prev.account, summary } }
        : prev,
    );
  }

  function handleLogout() {
    setPanelState({ stage: 'auth' });
  }

  const customerName =
    panelState.stage === 'chat' && panelState.customerType === 'existing'
      ? panelState.account.customer_name
      : null;

  return (
    <div style={styles.host}>
      {isOpen && (
        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <div style={styles.panelHeaderLeft}>
              <span style={{ fontSize: '18px' }}>⚡</span>
              <div>
                <div style={styles.panelTitle}>{brandTitle(brand)}</div>
                {customerName && <div style={styles.panelMeta}>{customerName}</div>}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {panelState.stage === 'chat' && (
                <button style={styles.panelHeaderBtn} onClick={handleLogout} title="Start over">
                  Sign Out
                </button>
              )}
              <button
                style={{ ...styles.panelHeaderBtn, ...styles.closeBtn }}
                onClick={() => setIsOpen(false)}
                title="Close"
              >
                ✕
              </button>
            </div>
          </div>

          <div style={styles.panelBody}>
            {panelState.stage === 'auth' ? (
              <AuthGate
                onAuth={(account, token) =>
                  setPanelState({ stage: 'chat', customerType: 'existing', account, token })
                }
                onNewCustomer={() => setPanelState({ stage: 'chat', customerType: 'new' })}
                onSummaryLoaded={handleSummaryLoaded}
                embedded
              />
            ) : panelState.customerType === 'existing' ? (
              <Chat
                customerType="existing"
                account={panelState.account}
                token={panelState.token}
                onLogout={handleLogout}
                embedded
              />
            ) : (
              <Chat customerType="new" onLogout={handleLogout} embedded />
            )}
          </div>
        </div>
      )}

      <button
        style={{ ...styles.fab, ...(isOpen ? styles.fabOpen : {}) }}
        onClick={() => setIsOpen((o) => !o)}
        aria-label={isOpen ? 'Close chat' : `Open ${brand ? brand + ' ' : ''}chat`}
      >
        {isOpen ? '✕' : '⚡'}
      </button>

      {!isOpen && <span style={styles.dot} />}
    </div>
  );

  void PANEL_WIDTH; void PANEL_HEIGHT;
}

const styles: Record<string, React.CSSProperties> = {
  host: { position: 'fixed', bottom: '24px', right: '24px', zIndex: 2147483647, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' },
  panel: { width: `${PANEL_WIDTH}px`, height: `${PANEL_HEIGHT}px`, background: '#f0f2f5', borderRadius: '16px', boxShadow: '0 8px 40px rgba(0,0,0,0.18)', display: 'flex', flexDirection: 'column', overflow: 'hidden', marginBottom: '12px' },
  panelHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#1e40af', flexShrink: 0 },
  panelHeaderLeft: { display: 'flex', alignItems: 'center', gap: '10px' },
  panelTitle: { fontWeight: 700, fontSize: '14px', color: '#fff', lineHeight: 1.2 },
  panelMeta: { fontSize: '11px', color: 'rgba(255,255,255,0.75)', marginTop: '1px' },
  panelHeaderBtn: { background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', fontSize: '12px', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit' },
  closeBtn: { padding: '4px 8px', fontWeight: 700 },
  panelBody: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  fab: { width: '56px', height: '56px', borderRadius: '50%', background: '#2563eb', color: '#fff', border: 'none', fontSize: '24px', cursor: 'pointer', boxShadow: '0 4px 16px rgba(37,99,235,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.2s, background 0.2s' },
  fabOpen: { background: '#374151', boxShadow: '0 4px 16px rgba(0,0,0,0.25)' },
  dot: { position: 'absolute', top: '0px', right: '0px', width: '12px', height: '12px', background: '#ef4444', borderRadius: '50%', border: '2px solid #fff' },
};
