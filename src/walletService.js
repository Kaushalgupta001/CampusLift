/**
 * CampusLift – Wallet service (Algorand TestNet + Pera Wallet).
 * All blockchain logic lives here. UI only calls this module.
 */

import {
  Algodv2,
  makePaymentTxnWithSuggestedParamsFromObject,
  encodeUnsignedTransaction,
  waitForConfirmation
} from 'algosdk';
import { PeraWalletConnect } from '@perawallet/connect';

var algodClient = null;
var peraWallet = null;

var STORAGE_KEY = 'campuslift-wallet-session';

function getConfig() {
  return (typeof window !== 'undefined' && window.CampusLiftConfig) ? window.CampusLiftConfig : {};
}

function getAlgodClient() {
  if (algodClient) return algodClient;
  var config = getConfig();
  algodClient = new Algodv2(config.algodToken || '', config.algodUrl, '');
  return algodClient;
}

function getPeraWallet() {
  if (peraWallet) return peraWallet;
  peraWallet = new PeraWalletConnect({ chainId: 416002 });
  return peraWallet;
}

/**
 * Truncate address for display: XXXX...XXXX
 */
function truncateAddress(address) {
  if (!address || address.length < 12) return address;
  return address.slice(0, 4) + '...' + address.slice(-4);
}

/**
 * Connect wallet. Returns { address } or throws.
 */
export function connectWallet() {
  return new Promise(function (resolve, reject) {
    var wallet = getPeraWallet();
    wallet
      .connect()
      .then(function (accounts) {
        if (accounts && accounts.length > 0) {
          var address = accounts[0];
          try {
            localStorage.setItem(STORAGE_KEY, address);
          } catch (e) {}
          resolve({ address: address, truncated: truncateAddress(address) });
        } else {
          reject(new Error('No account returned from wallet'));
        }
      })
      .catch(function (err) {
        if (err && err.message && err.message.indexOf('User rejected') !== -1) {
          reject(new Error('Connection cancelled'));
        } else {
          reject(err || new Error('Failed to connect wallet'));
        }
      });
  });
}

/**
 * Reconnect existing session. Returns { address } or null.
 */
export function reconnectSession() {
  return new Promise(function (resolve) {
    var wallet = getPeraWallet();
    wallet
      .reconnectSession()
      .then(function (accounts) {
        if (accounts && accounts.length > 0) {
          var address = accounts[0];
          try {
            localStorage.setItem(STORAGE_KEY, address);
          } catch (e) {}
          resolve({ address: address, truncated: truncateAddress(address) });
        } else {
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch (e) {}
          resolve(null);
        }
      })
      .catch(function () {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (e) {}
        resolve(null);
      });
  });
}

/**
 * Disconnect wallet and clear session.
 */
export function disconnectWallet() {
  var wallet = getPeraWallet();
  try {
    wallet.disconnect();
  } catch (e) {}
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
}

/**
 * Get currently connected account or null.
 */
export function getConnectedAccount() {
  try {
    var address = localStorage.getItem(STORAGE_KEY);
    if (address) {
      return { address: address, truncated: truncateAddress(address) };
    }
  } catch (e) {}
  return null;
}

/**
 * Send payment transaction. Returns Promise<{ txId }>. Waits for confirmation.
 * amountMicroAlgos: number (1 ALGO = 1e6 microAlgos)
 */
export function sendPaymentTransaction(params) {
  var from = params.from;
  var to = params.to;
  var amountMicroAlgos = params.amountMicroAlgos;
  var note = params.note;

  if (!from || !to) {
    return Promise.reject(new Error('Sender and receiver addresses are required'));
  }
  if (!amountMicroAlgos || amountMicroAlgos < 1000) {
    return Promise.reject(new Error('Amount must be at least 0.001 ALGO'));
  }

  var algod = getAlgodClient();
  var wallet = getPeraWallet();

  return algod.getTransactionParams().do().then(function (suggestedParams) {
    var txn = makePaymentTxnWithSuggestedParamsFromObject({
      sender: from,
      receiver: to,
      amount: amountMicroAlgos,
      suggestedParams: suggestedParams,
      note: note ? new TextEncoder().encode(note) : undefined
    });
    return wallet.signTransaction([[{ txn: txn }]]).then(function (signedBlobs) {
      if (!signedBlobs || signedBlobs.length === 0) {
        return Promise.reject(new Error('Transaction was not signed'));
      }
      var signedU8 = signedBlobs[0];
      return algod.sendRawTransaction(signedU8).do().then(function (result) {
        var txId = result.txId || result.txid;
        return waitForConfirmation(algod, txId, 10).then(function () {
          return { txId: txId };
        });
      });
    });
  });
}

export { truncateAddress };
