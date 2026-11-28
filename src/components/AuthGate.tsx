import { useState, FormEvent } from 'react';
import { AccountInfo } from '../types';
import { useApiUrl } from '../ApiContext';
import { useBrand } from '../BrandContext';

interface Props {
  onAuth: (account: AccountInfo, token: string) => void;
  onSummaryLoaded: (summary: unknown) => void;
  onNewCustomer: () => void;
  embedded?: boolean;
}

type IdentifierType = 'accountNumber' | 'ssn';

export default function AuthGate({ onAuth, onSummaryLoaded, onNewCustomer, embedded = false }: Props) {
  const brand = useBrand();
  const apiUrl = useApiUrl();
  const [customerType, setCustomerType] = useState<'existing' | 'new'>('existing');
  const [lastName, setLastName] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [identifierType, setIdentifierType] = useState<IdentifierType>('accountNumber');
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const body: Record<string, string> = {
      lastName: lastName.trim(),
      zipCode: zipCode.trim(),
    };
    if (identifierType === 'accountNumber') {
      body.accountNumber = identifier.trim();
    } else {
      body.ssn = identifier.trim();
    }

    try {
      const res = await fetch(`${apiUrl}/api/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json() as { error?: string };
        setError(data.error || 'Account not found. Please check your details.');
        return;
      }

      const data = await res.json() as { account: AccountInfo; token: string };
      onAuth(data.account, data.token);

      fetch(`${apiUrl}/api/account-summary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${data.token}`,
        },
        body: JSON.stringify({}),
      })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error('summary fetch failed'))))
        .then((d: { summary?: unknown }) => onSummaryLoaded(d.summary ?? null))
        .catch(() => onSummaryLoaded(null));
    } catch {
      setError('Unable to connect. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const isValid = lastName.trim() && zipCode.trim() && identifier.trim();

  const containerStyle: React.CSSProperties = embedded
    ? { flex: 1, overflowY: 'auto', padding: '20px 16px' }
    : { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' };

  const cardStyle: React.CSSProperties = embedded
    ? {}
    : { background: '#fff', borderRadius: '16px', padding: '48px 40px', width: '100%', maxWidth: '460px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        {!embedded && (
          <>
            <div style={styles.logo}>⚡</div>
            {brand && <h1 style={styles.title}>{brand}</h1>}
            <p style={styles.subtitle}>Customer Support</p>
          </>
        )}

        <div style={styles.typeToggle}>
          <button
            type="button"
            style={{ ...styles.typeBtn, ...(customerType === 'existing' ? styles.typeBtnActive : {}) }}
            onClick={() => { setCustomerType('existing'); setError(''); }}
          >
            Existing Customer
          </button>
          <button
            type="button"
            style={{ ...styles.typeBtn, ...(customerType === 'new' ? styles.typeBtnActive : {}) }}
            onClick={() => { setCustomerType('new'); setError(''); }}
          >
            New Customer
          </button>
        </div>

        {customerType === 'existing' ? (
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.row}>
              <div style={styles.field}>
                <label style={styles.label} htmlFor="lastName">Last Name</label>
                <input
                  id="lastName"
                  style={styles.input}
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Smith"
                  disabled={loading}
                  autoFocus
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label} htmlFor="zipCode">ZIP Code</label>
                <input
                  id="zipCode"
                  style={styles.input}
                  type="text"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  placeholder="75201"
                  maxLength={5}
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <p style={styles.label}>Verify with</p>
              <div style={styles.identifierToggle}>
                <button
                  type="button"
                  style={{ ...styles.identifierBtn, ...(identifierType === 'accountNumber' ? styles.identifierBtnActive : {}) }}
                  onClick={() => { setIdentifierType('accountNumber'); setIdentifier(''); }}
                >
                  Account Number
                </button>
                <button
                  type="button"
                  style={{ ...styles.identifierBtn, ...(identifierType === 'ssn' ? styles.identifierBtnActive : {}) }}
                  onClick={() => { setIdentifierType('ssn'); setIdentifier(''); }}
                >
                  SSN Last 4
                </button>
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label} htmlFor="identifier">
                {identifierType === 'accountNumber' ? 'Account Number' : 'Last 4 digits of SSN'}
              </label>
              <input
                id="identifier"
                style={styles.input}
                type={identifierType === 'ssn' ? 'password' : 'text'}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={identifierType === 'accountNumber' ? 'e.g. 123456' : '••••'}
                maxLength={identifierType === 'ssn' ? 4 : undefined}
                disabled={loading}
              />
            </div>

            {error && <p style={styles.error}>{error}</p>}

            <button
              style={{ ...styles.button, opacity: !isValid || loading ? 0.5 : 1 }}
              type="submit"
              disabled={!isValid || loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <div style={styles.newCustomerPane}>
            <p style={styles.newCustomerText}>
              Ask me anything about {brand ? `${brand}'s` : 'our'} plans, rates, and how to get started.
            </p>
            <button style={styles.button} onClick={onNewCustomer}>
              Start Chat
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  logo: { fontSize: '48px', marginBottom: '12px', textAlign: 'center' },
  title: { fontSize: '24px', fontWeight: 700, color: '#1a1a1a', marginBottom: '4px', textAlign: 'center' },
  subtitle: { fontSize: '15px', color: '#666', marginBottom: '28px', textAlign: 'center' },
  typeToggle: { display: 'flex', border: '1.5px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden', marginBottom: '24px' },
  typeBtn: { flex: 1, padding: '10px', fontSize: '13px', fontWeight: 600, border: 'none', background: '#f9fafb', color: '#6b7280', cursor: 'pointer' },
  typeBtnActive: { background: '#2563eb', color: '#fff' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  row: { display: 'flex', gap: '12px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 },
  label: { fontSize: '13px', fontWeight: 600, color: '#374151' },
  input: { padding: '11px 13px', fontSize: '14px', border: '1.5px solid #e5e7eb', borderRadius: '8px', outline: 'none', width: '100%' },
  identifierToggle: { display: 'flex', border: '1.5px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden', marginTop: '6px' },
  identifierBtn: { flex: 1, padding: '9px', fontSize: '13px', fontWeight: 500, border: 'none', background: '#f9fafb', color: '#6b7280', cursor: 'pointer' },
  identifierBtnActive: { background: '#2563eb', color: '#fff' },
  error: { fontSize: '13px', color: '#dc2626', padding: '8px 12px', background: '#fef2f2', borderRadius: '6px' },
  button: { padding: '13px', fontSize: '15px', fontWeight: 600, color: '#fff', background: '#2563eb', border: 'none', borderRadius: '8px', cursor: 'pointer', transition: 'opacity 0.15s', width: '100%' },
  newCustomerPane: { display: 'flex', flexDirection: 'column', gap: '16px' },
  newCustomerText: { fontSize: '14px', color: '#4b5563', lineHeight: 1.6, textAlign: 'center' },
};
