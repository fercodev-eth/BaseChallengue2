"use client";
import { useState, useEffect } from "react";
import styles from "./page.module.css";
import { Wallet } from "@coinbase/onchainkit/wallet";
import { useAccount, useBalance, useSignMessage } from "wagmi";
import { useGreeter } from "../src/hooks/useGreeter";

export default function Home() {

  const { address, chain } = useAccount();
  const { data: balance } = useBalance({ address });
  const { signMessage, data: signature, isPending: isSignPending } = useSignMessage();

  const [message, setMessage] = useState("");
  const [newGreeting, setNewGreeting] = useState("");

  const { 
    greeting,
    setGreeting,
    isWritePending,
    isConfirming,
    isConfirmed,
    refetchGreeting,
    transactionHash,
    readError,
    writeError,
    confirmError,
  } = useGreeter();

  const handleSignMessage = () => {
    if (!message) return;
    signMessage({ message });
  };

  const isConnectedNetwork = chain?.id === 84532;

  useEffect(() => {
    if (isConfirmed) {
      refetchGreeting();
      setNewGreeting("");
    }
  } )

  const handleSetGreeting = () => {
    if (newGreeting.trim()) return;
    setGreeting(newGreeting);
  }
  
  return (
    
    <div className={styles.container}>
      <header className={styles.headerWrapper}>
        <Wallet />
      </header>

      <div className={styles.content}>
        <h1 className={styles.title}>Base Frontend Day 2</h1>
          {/* Network Warning */}
            {!isConnectedNetwork && (
              <div className={styles.errorMessage}>
                <p>Wrong Network! Please connect to Base Sepolia.</p>
                <p className={styles.networkInfo}>Current Network: {chain?.name || 'Unknown'} | Required Network: Base Sepolia {chain?.id === 84532 ? 'Connected' : 'Disconnected'}</p>
              </div>
            )}

            {/* Balance Display */}
            <div className={styles.card}>
              <p className={styles.label}>Connected Address:</p>
              <p className={styles.address}>{address}</p>

              {balance && (
                <div className={styles.balanceSection}>
                  <p className={styles.label}>ETH Balance:</p>
                  <p className={styles.balance}>
                  {parseFloat(balance.formatted).toFixed(4)} {balance.symbol}
                  </p>
                </div>
              )}
            </div>

            {/* Message Signing */}
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Message Signing (Gasless)</h2>
              <input 
                 type="text"
                 value={message}
                 onChange={(e) => setMessage(e.target.value)}
                 className={styles.input}
                 placeholder="Enter message to sign" 
              />
              <button
                onClick={handleSignMessage}
                disabled={isSignPending}
                className={styles.button}
              >
                {isSignPending ? 'Signing...' : 'Sign Message'}
              </button>

              {signature && (
                <div className={styles.signatureSection}>
                  <p className={styles.label}>Signature:</p>
                  <p className={styles.signature}>{signature}</p>
                </div>
              )}

              <div className={styles.card}>
                <h2 className={styles.cardTitle}>Greeter Contract</h2>
                <div className={styles.greetingDisplay}>
                <p className={styles.label}>Current Greeting:</p>
                <p className={styles.currentGreeting}>{greeting || "Loading..."}</p>
              </div>

              <div className={styles.updateSection}>
                <p className={styles.label}>Update Greeting:</p>
                <input 
                  type="text"
                  value={newGreeting}
                  onChange={(e) => setNewGreeting(e.target.value)}
                  className={styles.input}
                  placeholder="Enter new greeting"
                />
                <button
                  onClick={handleSetGreeting}
                  disabled={isWritePending || isConfirming || !newGreeting.trim()}
                  className={styles.button}
                >
                  {isWritePending 
                  ? 'Send Transaction...' 
                  : isConfirming 
                  ? 'Confirming Transaction...' 
                  : 'Update Greeting'}
                </button>
              </div>
              {transactionHash && (
                <div className={styles.transactionSection}>
                  <p className={styles.label}>Transaction Hash:</p>
                  <a 
                    href={`https://sepolia.basescan.org/tx/${transactionHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.txLink}
                  >
                    {transactionHash}
                  </a>
                </div>
              )}
              
              {isConfirmed && (
                <div className={styles.successMessage}>
                  <p> Greeting Updated Successfully!</p>
                </div>
              )}

              {(writeError || confirmError) && (
                <div className={styles.errorMessage}>
                  <p>Error:{writeError?.message || confirmError?.message}</p>
                </div>
              )}

              {readError && (
                <div className={styles.errorMessage}>
                  <p>Failed to read Contrac, check contract address and network</p>
                </div>
              )}

              </div>
              
            </div>
      </div>
    </div>
  );
}
