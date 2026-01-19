'use client';

import { useState, useEffect } from 'react';
import {
  useAccount,
  useConnect,
  useDisconnect,
  useWriteContract,
} from 'wagmi';
import { injected } from 'wagmi/connectors';

const CONTRACT_ADDRESS = '0xf4f1e41a50dbf0927beed5c062d54bceb951676f';

const SIMPLE_STORAGE_ABI = [
  {
    inputs: [],
    name: 'getValue',
    outputs: [{ type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ name: '_value', type: 'uint256' }],
    name: 'setValue',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const;

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export default function Page() {
  const { address, isConnected } = useAccount();
  const { connect, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const { writeContract, isPending: isWriting } = useWriteContract();

  const [inputValue, setInputValue] = useState('');
  const [mounted, setMounted] = useState(false);
  const [backendValue, setBackendValue] = useState<string>('...');
  const [loadingValue, setLoadingValue] = useState(true);

  useEffect(() => setMounted(true), []);

  const fetchBackendValue = async () => {
    try {
      setLoadingValue(true);
      const res = await fetch(`${BACKEND_URL}/blockchain/value`, {
        cache: 'no-store',
      });
      const data = await res.json();
      setBackendValue(data.value);
    } catch {
      setBackendValue('error');
    } finally {
      setLoadingValue(false);
    }
  };

  useEffect(() => {
    if (BACKEND_URL) fetchBackendValue();
  }, []);

  const handleSetValue = () => {
    if (!inputValue) return;

    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: SIMPLE_STORAGE_ABI,
      functionName: 'setValue',
      args: [BigInt(inputValue)],
    });

    setTimeout(fetchBackendValue, 3000);
  };

  const shortenAddress = (addr: string) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  if (!mounted) return null;

  return (
    <div style={styles.page}>
      {/* HEADER */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>❄ Avalanche dApp</h1>
          <p style={styles.subtitle}>
            Backend API · Wallet · Avalanche Fuji
          </p>
        </div>

        {!isConnected ? (
          <button
            style={styles.primaryButton}
            onClick={() => connect({ connector: injected() })}
            disabled={isConnecting}
          >
            {isConnecting ? 'CONNECTING...' : 'CONNECT WALLET'}
          </button>
        ) : (
          <button style={styles.secondaryButton} onClick={disconnect}>
            DISCONNECT
          </button>
        )}
      </header>

      {/* MAIN */}
      <div style={styles.grid}>
        {/* WALLET CARD */}
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>Wallet Info</h3>

          <div style={styles.row}>
            <span>Status</span>
            <span
              style={{
                ...styles.badge,
                background: isConnected ? '#1dd1a1' : '#576574',
              }}
            >
              {isConnected ? 'CONNECTED' : 'OFFLINE'}
            </span>
          </div>

          <div style={styles.row}>
            <span>Address</span>
            <span style={styles.mono}>
              {isConnected && address ? shortenAddress(address) : '-'}
            </span>
          </div>

          <hr style={styles.divider} />

          <p style={styles.small}>SYSTEM USER</p>
          <strong>RAFLI FADHILAH</strong>
          <p>NIM: 231011400460</p>
        </div>

        {/* CONTRACT CARD */}
        <div style={styles.card}>
          <div style={styles.contractGrid}>
            {/* READ */}
            <div>
              <p style={styles.small}>Contract Value</p>
              <div style={styles.value}>
                {loadingValue ? '...' : backendValue}
              </div>
              <button
                style={styles.secondaryButton}
                onClick={fetchBackendValue}
              >
                Refresh
              </button>
            </div>

            {/* WRITE */}
            <div>
              <p style={styles.small}>Update Value</p>
              <input
                type="number"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Enter new value"
                style={styles.input}
              />
              <button
                style={styles.primaryButton}
                disabled={!isConnected || isWriting}
                onClick={handleSetValue}
              >
                {isWriting ? 'SENDING TX...' : 'SET VALUE'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <footer style={styles.footer}>
        READ via Backend · WRITE via Wallet · Smart Contract = Source of Truth
      </footer>
    </div>
  );
}

/* ================= STYLES ================= */

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    background:
      'radial-gradient(circle at top, #1e272e, #0f1115)',
    color: '#fff',
    padding: '40px 24px',
    fontFamily: 'Inter, system-ui',
  },
  header: {
    maxWidth: 1200,
    margin: '0 auto 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    letterSpacing: 1,
  },
  subtitle: {
    opacity: 0.6,
    fontSize: 14,
  },
  grid: {
    maxWidth: 1200,
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: '1fr 2fr',
    gap: 24,
  },
  card: {
    background: 'rgba(255,255,255,0.05)',
    backdropFilter: 'blur(12px)',
    borderRadius: 16,
    padding: 24,
    boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
  },
  cardTitle: {
    marginBottom: 16,
    fontSize: 18,
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  badge: {
    padding: '4px 12px',
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 600,
  },
  mono: {
    fontFamily: 'monospace',
    fontSize: 13,
  },
  divider: {
    border: 'none',
    height: 1,
    background: 'rgba(255,255,255,0.1)',
    margin: '16px 0',
  },
  contractGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 24,
    alignItems: 'center',
  },
  value: {
    fontSize: 48,
    fontWeight: 700,
    margin: '8px 0 16px',
  },
  input: {
    width: '100%',
    padding: '12px',
    borderRadius: 10,
    border: 'none',
    marginBottom: 12,
    background: 'rgba(255,255,255,0.1)',
    color: '#fff',
    outline: 'none',
  },
  primaryButton: {
    width: '100%',
    padding: '12px',
    borderRadius: 12,
    border: 'none',
    background: 'linear-gradient(135deg, #54a0ff, #5f27cd)',
    color: '#fff',
    fontWeight: 600,
    cursor: 'pointer',
  },
  secondaryButton: {
    padding: '10px 16px',
    borderRadius: 12,
    border: '1px solid rgba(255,255,255,0.2)',
    background: 'transparent',
    color: '#fff',
    cursor: 'pointer',
  },
  small: {
    fontSize: 12,
    opacity: 0.6,
  },
  footer: {
    marginTop: 48,
    textAlign: 'center',
    fontSize: 12,
    opacity: 0.4,
  },
};
