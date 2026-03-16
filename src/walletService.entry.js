/**
 * Bundle entry: expose WalletService on window for vanilla JS pages.
 */
import * as walletService from './walletService.js';

if (typeof window !== 'undefined') {
  window.WalletService = {
    connectWallet: walletService.connectWallet,
    reconnectSession: walletService.reconnectSession,
    disconnectWallet: walletService.disconnectWallet,
    getConnectedAccount: walletService.getConnectedAccount,
    sendPaymentTransaction: walletService.sendPaymentTransaction,
    truncateAddress: walletService.truncateAddress
  };
}
