"use client";

import { useFhevm } from "../fhevm/useFhevm";
import { useInMemoryStorage } from "../hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "../hooks/metamask/useMetaMaskEthersSigner";
import { useFamePoints } from "@/hooks/useFamePoints";
import { useState } from "react";

export const FamePointsDemo = () => {
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();
  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const [likes, setLikes] = useState<number>(0);
  const [tasks, setTasks] = useState<number>(0);
  const [interactions, setInteractions] = useState<number>(0);

  const {
    instance: fhevmInstance,
    status: fhevmStatus,
    error: fhevmError,
  } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const famePoints = useFamePoints({
    instance: fhevmInstance,
    fhevmDecryptionSignatureStorage,
    eip1193Provider: provider,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-6 p-8 bg-white rounded-2xl card-shadow max-w-md">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-10 h-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Connect Your Wallet</h2>
            <p className="text-gray-600 text-sm">Please connect your MetaMask wallet to access the encrypted reputation system</p>
          </div>
          <button
            className="w-full inline-flex items-center justify-center px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            onClick={connect}
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
            </svg>
            Connect to MetaMask
          </button>
        </div>
      </div>
    );
  }

  if (chainId !== undefined && famePoints.isDeployed === false) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="max-w-lg bg-red-50 border-l-4 border-red-500 p-6 rounded-lg card-shadow">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-semibold text-red-800 mb-2">Contract Not Deployed</h3>
              <p className="text-red-700">
                The FamePoints contract is not deployed on chain ID <span className="font-mono font-bold">{chainId}</span>. Please deploy the contract before proceeding.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getLevelName = (level: number | undefined): string => {
    if (level === undefined) return "N/A";
    const levels = ["S", "A", "B", "C", "D"];
    return levels[level] || "D";
  };

  const getLevelColor = (level: number | undefined): string => {
    if (level === undefined) return "text-gray-600";
    const colors = ["text-purple-600", "text-blue-600", "text-green-600", "text-yellow-600", "text-orange-600"];
    return colors[level] || "text-gray-600";
  };

  const levelDisplay: string =
    famePoints.computedReputationLevel !== undefined
      ? getLevelName(famePoints.computedReputationLevel)
      : "Encrypted";

  const levelColorClass = getLevelColor(famePoints.computedReputationLevel);

  const formatFhevmStatus = (status: string): string => {
    const statusMap: Record<string, string> = {
      'idle': 'Initializing',
      'loading': 'Loading',
      'ready': 'Ready',
      'error': 'Error'
    };
    return statusMap[status] || status;
  };

  return (
    <div className="space-y-6">
      {/* Account Info Card */}
      <div className="bg-white rounded-xl p-6 card-shadow card-hover border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 flex items-center">
            <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Account Information
          </h2>
          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">Connected</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Chain ID</p>
            <p className="font-mono text-gray-900 font-semibold">{chainId}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Wallet Address</p>
            <p className="font-mono text-gray-900 font-semibold text-sm truncate">{ethersSigner?.address || "No signer"}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 md:col-span-2">
            <p className="text-sm text-gray-600 mb-1">Contract Address</p>
            <p className="font-mono text-gray-900 font-semibold text-sm truncate">{famePoints.contractAddress || "Not deployed"}</p>
          </div>
        </div>
      </div>

      {/* Reputation Overview Card */}
      <div className="bg-white rounded-xl p-6 card-shadow card-hover border border-gray-200">
        <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
          <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
          Reputation Overview
        </h2>
        <div className="flex items-center justify-center mb-6">
          <div className="text-center">
            <div className={`text-6xl font-bold ${levelColorClass} mb-2`}>
              {levelDisplay}
            </div>
            <p className="text-sm text-gray-600">Current Reputation Level</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-blue-600 font-medium mb-2">Reputation Score</p>
            <p className="text-2xl font-bold text-gray-900">
              {famePoints.decryptedReputation !== undefined ? String(famePoints.decryptedReputation) : "***"}
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {famePoints.decryptedReputation === undefined ? "Decrypt to view" : "Decrypted value"}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 font-medium mb-2">Encrypted Handle</p>
            <p className="font-mono text-xs text-gray-900 break-all">
              {famePoints.reputationHandle || "Not loaded"}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-4">
          <button
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!famePoints.canRefresh}
            onClick={famePoints.refreshData}
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh Data
          </button>
          <button
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700 active:bg-purple-800 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!famePoints.canDecrypt || famePoints.isDecrypting}
            onClick={famePoints.decryptReputation}
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
            </svg>
            {famePoints.isDecrypting ? "Decrypting..." : "Decrypt Score"}
          </button>
        </div>
      </div>

      {/* Upload Points Card */}
      <div className="bg-white rounded-xl p-6 card-shadow card-hover border border-gray-200">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          Upload Encrypted Points
        </h2>
        <p className="text-sm text-gray-600 mb-6">Enter your activity metrics to update your reputation score privately</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
              <svg className="w-4 h-4 mr-1 text-pink-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
              </svg>
              Likes
            </label>
            <input
              type="number"
              value={likes}
              onChange={(e) => setLikes(Number(e.target.value))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              min="0"
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
              <svg className="w-4 h-4 mr-1 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Tasks
            </label>
            <input
              type="number"
              value={tasks}
              onChange={(e) => setTasks(Number(e.target.value))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              min="0"
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
              <svg className="w-4 h-4 mr-1 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
                <path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" />
              </svg>
              Interactions
            </label>
            <input
              type="number"
              value={interactions}
              onChange={(e) => setInteractions(Number(e.target.value))}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              min="0"
              placeholder="0"
            />
          </div>
        </div>
        <button
          className="w-full inline-flex items-center justify-center px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 active:bg-blue-800 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={!famePoints.canUpload || famePoints.isUploading}
          onClick={() => famePoints.uploadPoints(likes, tasks, interactions)}
        >
          {famePoints.isUploading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Uploading Points...
            </>
          ) : (
            <>
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              Upload Points
            </>
          )}
        </button>
      </div>

      {/* Encrypted Data Details Card */}
      <div className="bg-white rounded-xl p-6 card-shadow card-hover border border-gray-200">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          Encrypted Data Handles
        </h2>
        <p className="text-sm text-gray-600 mb-4">These are encrypted references to your private data on-chain</p>
        <div className="space-y-3">
          <div className="bg-pink-50 rounded-lg p-4">
            <p className="text-sm text-pink-600 font-medium mb-1">Likes Handle</p>
            <p className="font-mono text-xs text-gray-900 break-all">{famePoints.likesHandle || "Not loaded"}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-sm text-green-600 font-medium mb-1">Tasks Handle</p>
            <p className="font-mono text-xs text-gray-900 break-all">{famePoints.tasksHandle || "Not loaded"}</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-blue-600 font-medium mb-1">Interactions Handle</p>
            <p className="font-mono text-xs text-gray-900 break-all">{famePoints.interactionsHandle || "Not loaded"}</p>
          </div>
        </div>
      </div>

      {/* System Status Card */}
      <div className="bg-white rounded-xl p-6 card-shadow border border-gray-200">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          System Status
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">FHEVM Status</p>
            <p className="font-semibold text-gray-900 flex items-center">
              <span className={`w-2 h-2 rounded-full mr-2 ${fhevmStatus === 'ready' ? 'bg-green-500' : fhevmStatus === 'error' ? 'bg-red-500' : 'bg-yellow-500'}`}></span>
              {formatFhevmStatus(fhevmStatus)}
            </p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Message</p>
            <p className="font-semibold text-gray-900">{famePoints.message || "Ready to use"}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

