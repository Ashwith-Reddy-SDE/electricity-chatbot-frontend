import { useState } from 'react';
import AuthGate from './components/AuthGate';
import Chat from './components/Chat';
import { AccountInfo } from './types';
import { ApiContext } from './ApiContext';

type AppState =
  | { stage: 'auth' }
  | { stage: 'chat'; customerType: 'new' }
  | { stage: 'chat'; customerType: 'existing'; account: AccountInfo; token: string };

export default function App() {
  const [state, setState] = useState<AppState>({ stage: 'auth' });

  function handleSummaryLoaded(summary: unknown) {
    setState((prev) =>
      prev.stage === 'chat' && prev.customerType === 'existing'
        ? { ...prev, account: { ...prev.account, summary } }
        : prev,
    );
  }

  return (
    <ApiContext.Provider value={import.meta.env.VITE_API_URL ?? ''}>
      {state.stage === 'auth' ? (
        <AuthGate
          onAuth={(account, token) => setState({ stage: 'chat', customerType: 'existing', account, token })}
          onNewCustomer={() => setState({ stage: 'chat', customerType: 'new' })}
          onSummaryLoaded={handleSummaryLoaded}
        />
      ) : state.customerType === 'existing' ? (
        <Chat
          customerType="existing"
          account={state.account}
          token={state.token}
          onLogout={() => setState({ stage: 'auth' })}
        />
      ) : (
        <Chat
          customerType="new"
          onLogout={() => setState({ stage: 'auth' })}
        />
      )}
    </ApiContext.Provider>
  );
}
