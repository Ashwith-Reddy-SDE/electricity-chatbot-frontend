import { ChatMessage } from '../types';

interface Props {
  message: ChatMessage;
}

export default function MessageBubble({ message }: Props) {
  if (message.toolName) {
    return (
      <div style={styles.toolRow}>
        <div style={styles.toolBadge}>
          <span style={styles.toolSpinner}>⏳</span>
          {toolLabel(message.toolName)}
        </div>
      </div>
    );
  }

  const isUser = message.role === 'user';

  return (
    <div style={{ ...styles.row, justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
      {!isUser && <div style={styles.avatar}>⚡</div>}
      <div
        style={{
          ...styles.bubble,
          ...(isUser ? styles.userBubble : styles.assistantBubble),
        }}
      >
        {message.pending ? (
          <span style={styles.typing}>
            <span style={styles.dot} />
            <span style={styles.dot} />
            <span style={styles.dot} />
          </span>
        ) : (
          <span style={{ whiteSpace: 'pre-wrap' }}>{renderContent(message.content, message.role === 'user')}</span>
        )}
      </div>
    </div>
  );
}

function renderContent(text: string, isUser: boolean): React.ReactNode {
  const linkPattern = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;

  while ((match = linkPattern.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    parts.push(
      <a
        key={match.index}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: isUser ? '#bfdbfe' : '#2563eb', textDecoration: 'underline' }}
      >
        {match[1]}
      </a>,
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts.length > 1 ? parts : text;
}

function toolLabel(name: string): string {
  if (name === 'lookup_account') return 'Looking up your account...';
  if (name === 'get_account_summary') return 'Loading your account details...';
  if (name === 'get_providers_by_zip') return 'Finding providers for your area...';
  if (name === 'get_plans_by_provider') return 'Loading available plans...';
  if (name === 'send_email') return 'Sending email...';
  return '';
}

const styles: Record<string, React.CSSProperties> = {
  row: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '8px',
    marginBottom: '4px',
  },
  toolRow: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '8px',
  },
  toolBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '12px',
    color: '#6b7280',
    background: '#f3f4f6',
    padding: '6px 14px',
    borderRadius: '20px',
    border: '1px solid #e5e7eb',
  },
  toolSpinner: {
    fontSize: '13px',
  },
  avatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: '#2563eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    flexShrink: 0,
    marginBottom: '2px',
  },
  bubble: {
    maxWidth: '72%',
    padding: '10px 14px',
    borderRadius: '16px',
    fontSize: '14px',
    lineHeight: 1.5,
    wordBreak: 'break-word',
  },
  userBubble: {
    background: '#2563eb',
    color: '#fff',
    borderBottomRightRadius: '4px',
  },
  assistantBubble: {
    background: '#fff',
    color: '#1a1a1a',
    borderBottomLeftRadius: '4px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
  },
  typing: {
    display: 'flex',
    gap: '4px',
    alignItems: 'center',
    padding: '2px 0',
  },
  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#9ca3af',
    animation: 'pulse 1.2s ease-in-out infinite',
  },
};
