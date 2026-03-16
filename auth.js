/**
 * CampusLift – Auth navbar state
 * Professional nav: Sign In | Sign Up (no demo in bar). Logged-in: My Donations, Hi name, Log out.
 */

(function () {
  'use strict';

  var STORAGE_KEY = 'campuslift-user';

  function getUser() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function logout() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    window.location.reload();
  }

  function renderAuthNav() {
    var container = document.querySelector('.auth-nav');
    if (!container) return;

    var user = getUser();
    if (user) {
      container.innerHTML =
        '<a href="my-donations.html" class="auth-nav-item">My Donations</a>' +
        '<span class="auth-nav-divider"></span>' +
        '<span class="auth-nav-user">Hi, ' + (user.name || user.email || 'User') + '</span>' +
        '<button type="button" class="auth-nav-logout">Log out</button>';
      container.querySelector('.auth-nav-logout').addEventListener('click', logout);
    } else {
      container.innerHTML =
        '<a href="sign-in.html" class="auth-nav-item">Sign In</a>' +
        '<span class="auth-nav-divider"></span>' +
        '<a href="sign-up.html" class="auth-nav-item">Sign Up</a>';
    }
  }

  function init() {
    renderAuthNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
