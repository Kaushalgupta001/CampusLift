/**
 * CampusLift – Transparency Dashboard
 * Fund overview, allocation breakdown, real-time updates on donation.
 * Plain JS, no frameworks.
 */

(function () {
  'use strict';

  var STORAGE_KEY = 'campuslift-transparency-raised';
  var GOAL = 35000;

  // Allocation: percentage per category (must sum to 100)
  var ALLOCATION = {
    infrastructure: 40,
    equipment: 30,
    events: 20,
    miscellaneous: 10
  };

  var chart = null;

  function getRaised() {
    try {
      var v = sessionStorage.getItem(STORAGE_KEY);
      return v ? parseInt(v, 10) : 0;
    } catch (e) {
      return 0;
    }
  }

  function setRaised(amount) {
    try {
      sessionStorage.setItem(STORAGE_KEY, String(amount));
    } catch (e) {}
  }

  function formatMoney(n) {
    return '$' + n.toLocaleString();
  }

  function updateOverview(raised) {
    var remaining = Math.max(0, GOAL - raised);
    var pct = GOAL > 0 ? Math.min(100, (raised / GOAL) * 100) : 0;

    var goalEl = document.getElementById('total-goal');
    var raisedEl = document.getElementById('total-raised');
    var remainingEl = document.getElementById('remaining');
    var fillEl = document.getElementById('progress-fill');
    var pctEl = document.getElementById('progress-percent');

    if (goalEl) goalEl.textContent = formatMoney(GOAL);
    if (raisedEl) raisedEl.textContent = formatMoney(raised);
    if (remainingEl) remainingEl.textContent = formatMoney(remaining);
    if (fillEl) fillEl.style.width = pct.toFixed(1) + '%';
    if (pctEl) pctEl.textContent = pct.toFixed(1) + '%';
  }

  function getChartColors() {
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      return ['#A78BFA', '#2DD4BF', '#FBBF24', '#F472B6'];
    }
    return ['#7C3AED', '#14B8A6', '#F59E0B', '#EC4899'];
  }

  function buildChart() {
    var canvas = document.getElementById('allocation-chart');
    if (!canvas) return;

    var raised = getRaised();
    var colors = getChartColors();

    var data;
    if (raised === 0) {
      data = [40, 30, 20, 10];
    } else {
      data = [
        (raised * ALLOCATION.infrastructure) / 100,
        (raised * ALLOCATION.equipment) / 100,
        (raised * ALLOCATION.events) / 100,
        (raised * ALLOCATION.miscellaneous) / 100
      ];
    }

    if (chart) chart.destroy();

    chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Infrastructure', 'Equipment', 'Events', 'Miscellaneous'],
        datasets: [{
          data: data,
          backgroundColor: colors,
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: { display: false }
        },
        cutout: '60%'
      }
    });
  }

  function updateAllocationBars() {
    var pcts = ['infrastructure', 'equipment', 'events', 'miscellaneous'];
    var values = [40, 30, 20, 10];
    pcts.forEach(function (key, i) {
      var pctEl = document.getElementById('pct-' + key);
      var fillEl = document.getElementById('fill-' + key);
      if (pctEl) pctEl.textContent = values[i] + '%';
      if (fillEl) fillEl.style.width = values[i] + '%';
    });
  }

  function onDonation() {
    var input = document.getElementById('donation-amount');
    var amount = input ? parseInt(input.value, 10) : 0;
    if (isNaN(amount) || amount < 1) return;

    var raised = getRaised();
    var newRaised = Math.min(GOAL, raised + amount);
    setRaised(newRaised);

    updateOverview(newRaised);
    buildChart();
    updateAllocationBars();
  }

  function init() {
    var raised = getRaised();
    updateOverview(raised);
    buildChart();
    updateAllocationBars();

    document.getElementById('donate-btn').addEventListener('click', onDonation);
    document.getElementById('donation-amount').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') onDonation();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
