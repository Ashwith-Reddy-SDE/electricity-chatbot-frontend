import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { AccountInfo, ChatMessage } from '../types';
import MessageBubble from './MessageBubble';
import { useApiUrl } from '../ApiContext';
import { useBrand, brandTitle } from '../BrandContext';

type Props =
  | { customerType: 'new'; account?: never; token?: never; onLogout?: () => void; embedded?: boolean }
  | { customerType: 'existing'; account: AccountInfo; token: string; onLogout?: () => void; embedded?: boolean };

interface apiessage {
  role: 'user' | 'assistant';
  content: string;
}

let idCounter = 0;
const uid = () => String(++idCounter);

export default function Chat({ customerType, account, token, onLogout, embedded = false }: Props) {
  const apiUrl = useApiUrl();
  const brand = useBrand();
  const assistantName = brand ? `${brand} assistant` : 'virtual assistant';

  const firstName = account ? account.customer_name.split(' ')[0] : null;
  const greeting =
    customerType === 'existing'
      ? `Hi ${firstName}! I'm your ${assistantName}. How can I help you today?`
      : `Hi! I'm the ${assistantName}. Ask me anything about our plans, rates, and how to get started.`;

  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: uid(), role: 'assistant', content: greeting },
  ]);
  const [history, setHistory] = useState<apiessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [awaitingSummary, setAwaitingSummary] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const toolIndicatorIdRef = useRef<string | null>(null);
  const assistantMsgIdRef = useRef<string | null>(null);
  const accountRef = useRef(account);
  useEffect(() => { accountRef.current = account; }, [account]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || streaming) return;

    setInput('');
    setStreaming(true);

    const userMsg: ChatMessage = { id: uid(), role: 'user', content: text };
    const newHistory: apiessage[] = [...history, { role: 'user', content: text }];

    setMessages((prev) => [...prev, userMsg]);
    setHistory(newHistory);

    try {
      // For existing customers, wait up to 15s for summary to finish loading
      if (customerType === 'existing' && accountRef.current?.summary === undefined) {
        setAwaitingSummary(true);
        const deadline = Date.now() + 15_000;
        while (accountRef.current?.summary === undefined && Date.now() < deadline) {
          await new Promise((r) => setTimeout(r, 200));
        }
        setAwaitingSummary(false);
      }

      const body =
        customerType === 'existing' && accountRef.current
          ? {
              messages: newHistory,
              customer_type: 'existing',
              account_number: accountRef.current.account_number,
              user_id: accountRef.current.user_id,
              customer_name: accountRef.current.customer_name,
              customer_email: accountRef.current.email,
              account_summary: accountRef.current.summary,
            }
          : {
              messages: newHistory,
              customer_type: 'new',
            };

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (customerType === 'existing' && token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${apiUrl}/api/chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      if (res.status === 401) {
        onLogout?.();
        return;
      }

      if (!res.body) throw new Error('No response body');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let assistantText = '';
      assistantMsgIdRef.current = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop() ?? '';

        for (const part of parts) {
          const lines = part.trim().split('\n');
          let eventType = 'message';
          let dataStr = '';

          for (const line of lines) {
            if (line.startsWith('event: ')) eventType = line.slice(7).trim();
            else if (line.startsWith('data: ')) dataStr = line.slice(6).trim();
          }

          if (!dataStr) continue;
          const data = JSON.parse(dataStr) as Record<string, string>;

          if (eventType === 'text') {
            const delta = data.delta ?? '';
            assistantText += delta;

            if (toolIndicatorIdRef.current) {
              const toolId = toolIndicatorIdRef.current;
              toolIndicatorIdRef.current = null;
              setMessages((prev) => prev.filter((m) => m.id !== toolId));
            }

            if (!assistantMsgIdRef.current) {
              const newId = uid();
              assistantMsgIdRef.current = newId;
              setMessages((prev) => [...prev, { id: newId, role: 'assistant', content: delta }]);
            } else {
              const msgId = assistantMsgIdRef.current;
              setMessages((prev) =>
                prev.map((m) => (m.id === msgId ? { ...m, content: m.content + delta } : m)),
              );
            }
          } else if (eventType === 'tool_start') {
            const silentTools = new Set(['fetch_webpage']);
            if (!silentTools.has(data.name)) {
              const indicatorId = uid();
              toolIndicatorIdRef.current = indicatorId;
              setMessages((prev) => [
                ...prev,
                { id: indicatorId, role: 'assistant', content: '', toolName: data.name },
              ]);
            }
          } else if (eventType === 'done') {
            if (toolIndicatorIdRef.current) {
              const toolId = toolIndicatorIdRef.current;
              toolIndicatorIdRef.current = null;
              setMessages((prev) => prev.filter((m) => m.id !== toolId));
            }
          } else if (eventType === 'error') {
            throw new Error(data.message || 'Stream error');
          }
        }
      }

      setHistory((prev) => [...prev, { role: 'assistant', content: assistantText }]);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Something went wrong';
      setMessages((prev) => [
        ...prev,
        { id: uid(), role: 'assistant', content: `Sorry, I encountered an error: ${errMsg}` },
      ]);
    } finally {
      setStreaming(false);
      assistantMsgIdRef.current = null;
      toolIndicatorIdRef.current = null;
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div style={{ ...styles.container, height: embedded ? '100%' : '100vh', maxWidth: embedded ? 'none' : '800px' }}>
      {!embedded && (
        <header style={styles.header}>
          <div style={styles.headerLeft}>
            <span style={styles.headerLogo}>⚡</span>
            <div>
              <div style={styles.headerName}>
                {account ? account.customer_name : brandTitle(brand)}
              </div>
              {account && (
                <div style={styles.headerMeta}>
                  #{account.account_number}{account.email ? ` · ${account.email}` : ''}
                </div>
              )}
            </div>
          </div>
          {onLogout && (
            <button style={styles.logoutBtn} onClick={onLogout}>
              Sign Out
            </button>
          )}
        </header>
      )}

      {customerType === 'existing' && account?.summary === undefined && (
        <div style={styles.summaryBanner}>
          <span style={styles.summarySpinner}>⟳</span>
          {awaitingSummary ? 'Almost ready, fetching your account...' : 'Loading your account details...'}
        </div>
      )}

      <div style={styles.messages}>
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        <div ref={bottomRef} />
      </div>

      <div style={styles.inputArea}>
        <textarea
          style={styles.textarea}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          disabled={streaming}
          rows={1}
        />
        <button
          style={{
            ...styles.sendBtn,
            opacity: !input.trim() || streaming ? 0.4 : 1,
            cursor: !input.trim() || streaming ? 'not-allowed' : 'pointer',
          }}
          onClick={sendMessage}
          disabled={!input.trim() || streaming}
        >
          ➤
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { flex: 1, display: 'flex', flexDirection: 'column', margin: '0 auto', width: '100%', background: '#f0f2f5' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: '#fff', borderBottom: '1px solid #e5e7eb', flexShrink: 0 },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  headerLogo: { fontSize: '28px' },
  headerName: { fontWeight: 700, fontSize: '15px', color: '#1a1a1a' },
  headerMeta: { fontSize: '12px', color: '#6b7280', marginTop: '1px' },
  logoutBtn: { fontSize: '13px', color: '#6b7280', background: 'none', border: '1px solid #e5e7eb', borderRadius: '6px', padding: '6px 12px', cursor: 'pointer' },
  summaryBanner: { display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 16px', background: '#eff6ff', borderBottom: '1px solid #bfdbfe', fontSize: '12px', color: '#1d4ed8', flexShrink: 0 },
  summarySpinner: { display: 'inline-block', animation: 'spin 1.2s linear infinite' },
  messages: { flex: 1, overflowY: 'auto', padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: '8px' },
  inputArea: { display: 'flex', alignItems: 'flex-end', gap: '8px', padding: '12px 16px', background: '#fff', borderTop: '1px solid #e5e7eb', flexShrink: 0 },
  textarea: { flex: 1, resize: 'none', border: '1.5px solid #e5e7eb', borderRadius: '12px', padding: '10px 14px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', lineHeight: 1.5, maxHeight: '120px', overflowY: 'auto' },
  sendBtn: { width: '40px', height: '40px', borderRadius: '50%', background: '#2563eb', color: '#fff', border: 'none', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'opacity 0.15s' },
};
