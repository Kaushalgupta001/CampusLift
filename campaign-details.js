/**
 * CampusLift – Campaign Details page
 * Loads campaign by ID, handles donate via real Algorand payment (WalletService).
 */

(function () {
  'use strict';

  var campaignId = null;
  var campaign = null;
  var MICROALGOS_PER_ALGO = 1e6;

  function getQueryId() {
    var params = new URLSearchParams(window.location.search);
    return params.get('id');
  }

  function formatMoney(n) {
    return '$' + Number(n).toLocaleString();
  }

  function getDonationReceiver() {
    var config = (typeof window !== 'undefined' && window.CampusLiftConfig) ? window.CampusLiftConfig : {};
    if (campaign && campaign.recipientAddress) return campaign.recipientAddress;
    return config.donationReceiverAddress || '';
  }

  function renderCampaign(c) {
    campaign = c;
    var goal = Number(c.goal) || 0;
    var raised = Number(c.raised) || 0;
    var remaining = Math.max(0, goal - raised);
    var pct = goal > 0 ? Math.min(100, (raised / goal) * 100) : 0;

    document.getElementById('campaign-title').textContent = c.title;
    document.getElementById('campaign-desc').textContent = c.description;
    document.getElementById('campaign-creator').textContent = c.creatorName || 'Anonymous';
    document.getElementById('stat-goal').textContent = formatMoney(goal);
    document.getElementById('stat-raised').textContent = formatMoney(raised);
    document.getElementById('stat-remaining').textContent = formatMoney(remaining);
    document.getElementById('campaign-progress-fill').style.width = pct.toFixed(1) + '%';
    document.getElementById('campaign-progress-pct').textContent = pct.toFixed(1) + '%';

    var img = document.getElementById('campaign-image');
    img.src = c.imageUrl || '';
    img.alt = c.title;

    var tag = document.getElementById('campaign-tag');
    tag.textContent = pct >= 100 ? 'Funded' : 'Active';
    tag.className = 'campaign-details-tag' + (pct >= 100 ? ' campaign-tag-success' : '');

    if (c.allocation && typeof c.allocation === 'object') {
      var wrap = document.getElementById('campaign-allocation-wrap');
      var list = document.getElementById('campaign-allocation-list');
      list.innerHTML = '';
      var names = { infrastructure: 'Infrastructure', equipment: 'Equipment', events: 'Events', miscellaneous: 'Miscellaneous' };
      Object.keys(c.allocation).forEach(function (key) {
        var p = c.allocation[key];
        var div = document.createElement('div');
        div.className = 'campaign-allocation-row';
        div.innerHTML = '<span class="campaign-allocation-name">' + (names[key] || key) + '</span><span class="campaign-allocation-pct">' + p + '%</span>';
        list.appendChild(div);
      });
      wrap.style.display = 'block';
    }
  }

  function refreshStats() {
    if (!campaignId || !window.CampusLiftCampaigns) return;
    var c = window.CampusLiftCampaigns.getCampaignById(campaignId);
    if (c) {
      campaign = c;
      renderCampaign(c);
    }
  }

  function openDonateModal() {
    document.getElementById('donate-modal').setAttribute('aria-hidden', 'false');
    document.getElementById('donate-modal').classList.add('donate-modal-open');
    document.getElementById('donate-amount').value = '1';
    document.getElementById('donate-modal-error').style.display = 'none';
    document.getElementById('donate-amount').focus();
  }

  function closeDonateModal() {
    document.getElementById('donate-modal').setAttribute('aria-hidden', 'true');
    document.getElementById('donate-modal').classList.remove('donate-modal-open');
  }

  function setDonateError(msg) {
    var el = document.getElementById('donate-modal-error');
    if (el) {
      el.textContent = msg || '';
      el.style.display = msg ? 'block' : 'none';
    }
  }

  function onDonateConfirm() {
    var input = document.getElementById('donate-amount');
    var confirmBtn = document.getElementById('donate-confirm');
    var amountAlgo = parseFloat(input.value, 10);
    if (isNaN(amountAlgo) || amountAlgo < 0.1) {
      setDonateError('Please enter at least 0.1 ALGO.');
      return;
    }

    var WalletService = typeof window !== 'undefined' ? window.WalletService : null;
    if (!WalletService) {
      setDonateError('Wallet service is not loaded. Please refresh and connect your wallet.');
      return;
    }

    var account = WalletService.getConnectedAccount();
    if (!account || !account.address) {
      setDonateError('Please connect your wallet first.');
      return;
    }

    var receiver = getDonationReceiver();
    if (!receiver) {
      setDonateError('Donation receiver is not configured. Set CampusLiftConfig.donationReceiverAddress to a TestNet address.');
      return;
    }

    if (!window.CampusLiftCampaigns || !campaignId) {
      setDonateError('Campaign data is not available.');
      return;
    }

    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Processing…';
    setDonateError('');

    var amountMicroAlgos = Math.floor(amountAlgo * MICROALGOS_PER_ALGO);
    var note = 'CampusLift donation – ' + (campaign ? campaign.title : '') + ' (id: ' + campaignId + ')';

    WalletService.sendPaymentTransaction({
      from: account.address,
      to: receiver,
      amountMicroAlgos: amountMicroAlgos,
      note: note
    })
      .then(function (result) {
        window.CampusLiftCampaigns.updateCampaignRaised(campaignId, amountAlgo);
        try {
          var donations = JSON.parse(localStorage.getItem('campuslift-donations') || '[]');
          donations.unshift({
            campaignId: campaignId,
            campaignTitle: campaign ? campaign.title : 'Campaign',
            amount: amountAlgo,
            date: new Date().toISOString(),
            txId: result.txId
          });
          localStorage.setItem('campuslift-donations', JSON.stringify(donations));
        } catch (e) {}
        closeDonateModal();
        refreshStats();
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Confirm';
      })
      .catch(function (err) {
        var msg = (err && err.message) ? err.message : 'Transaction failed. Please try again.';
        setDonateError(msg);
        confirmBtn.disabled = false;
        confirmBtn.textContent = 'Confirm';
      });
  }

  function init() {
    campaignId = getQueryId();
    if (!campaignId) {
      document.getElementById('campaign-loading').style.display = 'none';
      document.getElementById('campaign-notfound').style.display = 'block';
      return;
    }

    var c = window.CampusLiftCampaigns ? window.CampusLiftCampaigns.getCampaignById(campaignId) : null;
    if (!c) {
      document.getElementById('campaign-loading').style.display = 'none';
      document.getElementById('campaign-notfound').style.display = 'block';
      return;
    }

    document.getElementById('campaign-loading').style.display = 'none';
    document.getElementById('campaign-content').style.display = 'block';
    renderCampaign(c);

    document.getElementById('btn-donate').addEventListener('click', openDonateModal);
    document.getElementById('donate-confirm').addEventListener('click', onDonateConfirm);
    document.getElementById('donate-cancel').addEventListener('click', closeDonateModal);
    var backdrop = document.querySelector('.donate-modal-backdrop');
    if (backdrop) backdrop.addEventListener('click', closeDonateModal);
    document.getElementById('donate-amount').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') onDonateConfirm();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
