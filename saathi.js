/**
 * CampusLift – SAATHI assistant
 * Predefined FAQs. Clean, reflective UI. Toggle panel from floating button.
 */

(function () {
  'use strict';

  var FAQs = [
    {
      q: 'What is CampusLift?',
      a: 'CampusLift is a blockchain-based crowdfunding platform for campus initiatives. It lets students and organizations raise funds transparently on the Algorand network, with every contribution recorded on-chain.'
    },
    {
      q: 'How do I create a campaign?',
      a: 'Click "Create Campaign" in the nav, sign in if needed, then fill in the title, description, funding goal, and end date. Your campaign will appear on Explore once launched.'
    },
    {
      q: 'How are my funds secured?',
      a: 'Funds are held by smart contracts on the Algorand blockchain and only released when campaign goals are met. This ensures transparency and protects both backers and creators.'
    },
    {
      q: 'What is Algorand?',
      a: 'Algorand is a carbon-negative blockchain that offers fast, low-cost transactions. CampusLift uses it to record every donation and disbursement so you can verify the flow of funds.'
    },
    {
      q: 'How do I donate to a campaign?',
      a: 'Open any campaign from Explore, review the details, and click "Donate". Enter the amount and confirm. Your contribution updates the campaign total immediately.'
    },
    {
      q: 'Where can I see my donation history?',
      a: 'Sign in and click "My Donations" in the header. You’ll see all campaigns you’ve supported and the amounts you contributed.'
    },
    {
      q: 'What is the Transparency dashboard?',
      a: 'The Transparency page shows fund overview (goal, raised, remaining), a progress bar, and how funds are allocated across categories like Infrastructure, Equipment, and Events.'
    }
  ];

  var panelOpen = false;

  function ensureDOM() {
    if (!document.getElementById('saathi-trigger')) {
      var trigger = document.createElement('div');
      trigger.id = 'saathi-trigger';
      trigger.className = 'saathi-trigger';
      trigger.setAttribute('aria-label', 'Open SAATHI assistant');
      trigger.innerHTML = '<span class="saathi-trigger-label">SAATHI</span>';
      document.body.appendChild(trigger);
    }
    if (!document.getElementById('saathi-panel')) {
      var panel = document.createElement('div');
      panel.id = 'saathi-panel';
      panel.className = 'saathi-panel';
      panel.setAttribute('aria-hidden', 'true');
      document.body.appendChild(panel);
    }
  }

  function createPanel() {
    ensureDOM();
    var trigger = document.getElementById('saathi-trigger');
    var panel = document.getElementById('saathi-panel');
    if (!trigger || !panel || panel.innerHTML) return;

    panel.innerHTML =
      '<div class="saathi-panel-inner">' +
        '<div class="saathi-panel-header">' +
          '<h2 class="saathi-panel-title">SAATHI</h2>' +
          '<p class="saathi-panel-subtitle">Your assistant</p>' +
          '<button type="button" class="saathi-panel-close" aria-label="Close">×</button>' +
        '</div>' +
        '<div class="saathi-panel-body">' +
          '<p class="saathi-panel-intro">Choose a question:</p>' +
          '<ul class="saathi-faq-list" id="saathi-faq-list"></ul>' +
        '</div>' +
      '</div>';

    var list = document.getElementById('saathi-faq-list');
    FAQs.forEach(function (faq, i) {
      var li = document.createElement('li');
      li.className = 'saathi-faq-item';
      li.innerHTML =
        '<button type="button" class="saathi-faq-q" data-index="' + i + '">' + faq.q + '</button>' +
        '<div class="saathi-faq-a" id="saathi-answer-' + i + '">' + faq.a + '</div>';
      list.appendChild(li);
    });

    list.querySelectorAll('.saathi-faq-q').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var i = parseInt(this.getAttribute('data-index'), 10);
        var answerEl = document.getElementById('saathi-answer-' + i);
        var wasOpen = answerEl.classList.contains('saathi-faq-a-open');
        list.querySelectorAll('.saathi-faq-a').forEach(function (el) { el.classList.remove('saathi-faq-a-open'); });
        if (!wasOpen) answerEl.classList.add('saathi-faq-a-open');
      });
    });

    panel.querySelector('.saathi-panel-close').addEventListener('click', toggle);
    trigger.addEventListener('click', toggle);
    panel.querySelector('.saathi-panel-inner').addEventListener('click', function (e) { e.stopPropagation(); });
    panel.addEventListener('click', function (e) {
      if (e.target === panel) toggle();
    });
  }

  function toggle() {
    panelOpen = !panelOpen;
    var panel = document.getElementById('saathi-panel');
    var trigger = document.getElementById('saathi-trigger');
    if (panel) {
      panel.classList.toggle('saathi-panel-open', panelOpen);
      panel.setAttribute('aria-hidden', !panelOpen);
    }
    if (trigger) trigger.classList.toggle('saathi-trigger-active', panelOpen);
  }

  function init() {
    createPanel();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
