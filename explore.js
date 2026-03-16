/**
 * CampusLift – Explore page
 * Renders campaign cards from store. Each card links to campaign.html?id=<id>.
 */

(function () {
  'use strict';

  function formatMoney(n) {
    return '$' + Number(n).toLocaleString();
  }

  function renderCards() {
    var grid = document.getElementById('campaign-grid');
    if (!grid || !window.CampusLiftCampaigns) return;

    var campaigns = window.CampusLiftCampaigns.getCampaigns();
    grid.innerHTML = '';

    campaigns.forEach(function (c) {
      var goal = Number(c.goal) || 0;
      var raised = Number(c.raised) || 0;
      var pct = goal > 0 ? Math.min(100, (raised / goal) * 100) : 0;
      var tagClass = pct >= 100 ? 'campaign-tag campaign-tag-success' : 'campaign-tag';
      var tagText = pct >= 100 ? 'Funded' : 'Active';

      var card = document.createElement('a');
      card.href = 'campaign.html?id=' + encodeURIComponent(c.id);
      card.className = 'campaign-card glossy-card';
      card.innerHTML =
        '<div class="campaign-card-image">' +
          '<img src="' + (c.imageUrl || '') + '" alt="" />' +
          '<span class="' + tagClass + '">' + tagText + '</span>' +
        '</div>' +
        '<div class="campaign-card-body">' +
          '<h3 class="campaign-card-title">' + (c.title || 'Untitled') + '</h3>' +
          '<p class="campaign-card-desc">' + (c.description || '').substring(0, 120) + (c.description && c.description.length > 120 ? '…' : '') + '</p>' +
          '<div class="campaign-card-meta">' +
            '<span class="campaign-progress"><strong>' + pct.toFixed(0) + '%</strong> funded</span>' +
            '<span class="campaign-goal">Goal: ' + formatMoney(goal) + '</span>' +
          '</div>' +
          '<div class="campaign-card-bar"><span class="campaign-bar-fill" style="width: ' + pct.toFixed(1) + '%"></span></div>' +
        '</div>';
      grid.appendChild(card);
    });
  }

  function init() {
    renderCards();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
