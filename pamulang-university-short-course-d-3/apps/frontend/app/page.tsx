'use client';

import { useState, useEffect } from 'react';
import {
  useAccount,
  useConnect,
  useDisconnect,
  useReadContract,
  useWriteContract,
} from 'wagmi';
import { injected } from 'wagmi/connectors';

// ==============================
// CONFIG
// ==============================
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

export default function Page() {
  const { address, isConnected } = useAccount();
  const { connect, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();

  const [inputValue, setInputValue] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const {
    data: value,
    isLoading: isReading,
    refetch,
  } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: SIMPLE_STORAGE_ABI,
    functionName: 'getValue',
  });

  const { writeContract, isPending: isWriting } = useWriteContract();

  const handleSetValue = () => {
    if (!inputValue) return;
    writeContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: SIMPLE_STORAGE_ABI,
      functionName: 'setValue',
      args: [BigInt(inputValue)],
    });
  };

  const shortenAddress = (addr: string) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  if (!mounted) return null;

  return (
    <div
      style={{
        maxWidth: 1200,
        margin: '0 auto',
        padding: '40px 24px',
      }}
    >
      {/* ================= HEADER ================= */}
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 32,
        }}
      >
        <div>
          <h1 style={{ fontSize: 28, letterSpacing: 2 }}>
            ❄️ AVALANCHE dAPP
          </h1>
          <p style={{ opacity: 0.7 }}>
            Next.js · Wagmi · Avalanche Fuji
          </p>
        </div>

        {!isConnected ? (
          <button
            onClick={() => connect({ connector: injected() })}
            disabled={isConnecting}
          >
            {isConnecting ? 'CONNECTING...' : 'CONNECT WALLET'}
          </button>
        ) : (
          <button onClick={() => disconnect()}>
            DISCONNECT
          </button>
        )}
      </header>

      {/* ================= MAIN GRID ================= */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 2fr',
          gap: 24,
        }}
      >
        {/* ================= LEFT PANEL ================= */}
        <section className="card">
          <h3 style={{ marginBottom: 16 }}>🔐 Wallet Info</h3>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 12,
            }}
          >
            <span>Status</span>
            <span
              style={{
                padding: '4px 12px',
                borderRadius: 20,
                fontSize: 12,
                background: isConnected
                  ? 'rgba(76, 209, 55, 0.2)'
                  : 'rgba(255,255,255,0.1)',
                color: isConnected ? '#4cd137' : '#ccc',
              }}
            >
              {isConnected ? 'CONNECTED' : 'OFFLINE'}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 20,
            }}
          >
            <span>Address</span>
            <span style={{ fontFamily: 'monospace', fontSize: 13 }}>
              {isConnected && address ? shortenAddress(address) : '-'}
            </span>
          </div>

          <hr style={{ opacity: 0.2 }} />

          <div style={{ marginTop: 16 }}>
            <p style={{ opacity: 0.6 }}>SYSTEM USER</p>
            <p style={{ fontWeight: 'bold' }}>RAFLI FADHILAH</p>
            <p>NIM: 231011400460</p>
          </div>
        </section>

        {/* ================= RIGHT PANEL ================= */}
        <section className="card">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 24,
              alignItems: 'center',
            }}
          >
            {/* READ */}
            <div>
              <p style={{ opacity: 0.7 }}>📖 CONTRACT VALUE</p>
              <div
                style={{
                  fontSize: 42,
                  fontWeight: 'bold',
                  margin: '8px 0',
                }}
              >
                {isReading ? '...' : value?.toString() || '0'}
              </div>
              <button onClick={() => refetch()}>
                REFRESH
              </button>
            </div>

            {/* WRITE */}
            <div>
              <p style={{ opacity: 0.7 }}>✍️ UPDATE VALUE</p>
              <input
                type="number"
                placeholder="New value"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                style={{ marginBottom: 8, width: '100%' }}
              />
              <button
                onClick={handleSetValue}
                disabled={isWriting || !isConnected}
                style={{ width: '100%' }}
              >
                {isWriting ? 'SENDING TX...' : 'SET VALUE'}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* ================= FOOTER ================= */}
      <p
        style={{
          marginTop: 32,
          fontSize: 12,
          opacity: 0.4,
          textAlign: 'center',
        }}
      >
        Smart Contract = Single Source of Truth · Avalanche Fuji
      </p>
    </div>
  );
}
