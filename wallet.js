/**
 * CampusLift – Wallet UI layer
 * Uses WalletService (Algorand TestNet + Pera) for connection. Same UI structure as before.
 */

(function () {
  'use strict';

  var STORAGE_KEY = 'campuslift-wallet';

  function getWalletService() {
    return typeof window !== 'undefined' && window.WalletService ? window.WalletService : null;
  }

  function persistAddress(address) {
    try {
      localStorage.setItem(STORAGE_KEY, address);
    } catch (e) {}
  }

  function clearPersisted() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }

  function showConnecting(show) {
    var connecting = document.getElementById('wallet-connecting');
    var success = document.getElementById('wallet-success');
    var closeBtn = document.getElementById('wallet-modal-close');
    if (connecting) connecting.style.display = show ? 'block' : 'none';
    if (success) success.style.display = show ? 'none' : 'block';
    if (closeBtn) closeBtn.style.display = show ? 'none' : 'block';
  }

  function showError(message) {
    var el = document.getElementById('wallet-modal-error');
    if (el) {
      el.textContent = message || 'Something went wrong.';
      el.style.display = 'block';
    } else {
      alert(message || 'Something went wrong.');
    }
  }

  function hideError() {
    var el = document.getElementById('wallet-modal-error');
    if (el) el.style.display = 'none';
  }

  function createModal() {
    var modal = document.createElement('div');
    modal.id = 'wallet-modal';
    modal.className = 'wallet-modal';
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML =
      '<div class="wallet-modal-backdrop"></div>' +
      '<div class="wallet-modal-content">' +
        '<h3 class="wallet-modal-title">Connect Wallet</h3>' +
        '<p class="wallet-modal-subtitle">Connect to Pera Wallet (Algorand TestNet)</p>' +
        '<p id="wallet-modal-error" class="wallet-modal-error" style="display:none"></p>' +
        '<div id="wallet-modal-state" class="wallet-modal-state">' +
          '<div class="wallet-modal-connecting" id="wallet-connecting">' +
            '<div class="wallet-spinner"></div>' +
            '<p>Connecting to Pera Wallet (TestNet)...</p>' +
          '</div>' +
          '<div class="wallet-modal-success" id="wallet-success" style="display:none">' +
            '<div class="wallet-success-icon">✓</div>' +
            '<p class="wallet-success-title">Connected!</p>' +
            '<p class="wallet-success-address" id="wallet-address"></p>' +
            '<p class="wallet-success-network">Algorand TestNet</p>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="btn btn-primary wallet-modal-btn" id="wallet-modal-close" style="display:none">Done</button>' +
      '</div>';
    document.body.appendChild(modal);
    return modal;
  }

  function createStatusBar() {
    var bar = document.createElement('div');
    bar.id = 'wallet-status-bar';
    bar.className = 'wallet-status-bar';
    bar.style.display = 'none';
    bar.innerHTML =
      '<div class="wallet-status-inner">' +
        '<span class="wallet-status-dot"></span>' +
        '<span class="wallet-status-text">Connected to Pera Wallet (TestNet)</span>' +
        '<span class="wallet-status-address" id="wallet-status-address"></span>' +
        '<button type="button" class="wallet-status-disconnect" id="wallet-disconnect">Disconnect</button>' +
      '</div>';
    return bar;
  }

  function showStatusBar(displayAddress) {
    var bar = document.getElementById('wallet-status-bar');
    if (bar) {
      var addrEl = document.getElementById('wallet-status-address');
      if (addrEl) addrEl.textContent = displayAddress;
      bar.style.display = 'block';
    }
    var card = document.getElementById('wallet-status-card');
    if (card) {
      var cardAddr = document.getElementById('wallet-card-address');
      if (cardAddr) cardAddr.textContent = displayAddress;
      card.style.display = 'block';
    }
  }

  function hideStatusBar() {
    var bar = document.getElementById('wallet-status-bar');
    if (bar) bar.style.display = 'none';
    var card = document.getElementById('wallet-status-card');
    if (card) card.style.display = 'none';
  }

  function updateConnectButtons(connected, displayAddress) {
    document.querySelectorAll('.btn-wallet-connect').forEach(function (btn) {
      if (connected) {
        btn.textContent = displayAddress || 'Wallet Connected';
        btn.classList.add('wallet-connected');
        btn.disabled = false;
      } else {
        btn.textContent = 'Connect Wallet';
        btn.classList.remove('wallet-connected');
        btn.disabled = false;
      }
    });
    if (connected) {
      showStatusBar(displayAddress);
    } else {
      hideStatusBar();
    }
  }

  function openModal() {
    var modal = document.getElementById('wallet-modal');
    if (modal) {
      modal.classList.add('wallet-modal-open');
      modal.setAttribute('aria-hidden', 'false');
      hideError();
    }
  }

  function closeModal() {
    var modal = document.getElementById('wallet-modal');
    if (modal) {
      modal.classList.remove('wallet-modal-open');
      modal.setAttribute('aria-hidden', 'true');
    }
  }

  function connectFlow() {
    var svc = getWalletService();
    if (!svc) {
      showError('Wallet service is not loaded. Please refresh the page.');
      return;
    }

    var modal = document.getElementById('wallet-modal');
    if (!modal) createModal();
    openModal();
    showConnecting(true);

    svc.connectWallet()
      .then(function (result) {
        showConnecting(false);
        var addrEl = document.getElementById('wallet-address');
        if (addrEl) addrEl.textContent = result.address;
        persistAddress(result.address);
        updateConnectButtons(true, result.truncated);
      })
      .catch(function (err) {
        showConnecting(false);
        var msg = (err && err.message) ? err.message : 'Connection failed.';
        if (msg.indexOf('cancelled') !== -1 || msg.indexOf('rejected') !== -1) msg = 'Connection cancelled.';
        showError(msg);
      });
  }

  function disconnectFlow() {
    var svc = getWalletService();
    if (svc) svc.disconnectWallet();
    clearPersisted();
    updateConnectButtons(false);
  }

  function init() {
    var modal = document.getElementById('wallet-modal');
    if (!modal) modal = createModal();

    var header = document.querySelector('.site-header');
    var statusBar = document.getElementById('wallet-status-bar');
    if (!statusBar && header) {
      statusBar = createStatusBar();
      header.parentNode.insertBefore(statusBar, header.nextSibling);
    }

    var svc = getWalletService();
    if (svc) {
      svc.reconnectSession().then(function (result) {
        if (result && result.address) {
          persistAddress(result.address);
          updateConnectButtons(true, result.truncated);
        }
      });
    } else {
      var stored = null;
      try { stored = localStorage.getItem(STORAGE_KEY); } catch (e) {}
      if (stored) {
        var truncated = stored.length >= 12 ? stored.slice(0, 4) + '...' + stored.slice(-4) : stored;
        updateConnectButtons(true, truncated);
      }
    }

    document.querySelectorAll('.btn-wallet-connect').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.classList.contains('wallet-connected')) {
          closeModal();
          return;
        }
        connectFlow();
      });
    });

    var backdrop = modal.querySelector('.wallet-modal-backdrop');
    if (backdrop) backdrop.addEventListener('click', closeModal);
    var closeBtn = document.getElementById('wallet-modal-close');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    var disconnectBtn = document.getElementById('wallet-disconnect');
    if (disconnectBtn) disconnectBtn.addEventListener('click', disconnectFlow);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeModal();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
