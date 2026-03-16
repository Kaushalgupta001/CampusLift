/**
 * CampusLift – Runtime config for Algorand (no secrets).
 * TestNet configuration
 */

if (typeof global === "undefined") {
  var global = window;
}

(function (global) {
  'use strict';

  var defaults = {
    algodUrl: 'https://testnet-api.algonode.cloud',
    algodToken: '',
    donationReceiverAddress: 'REKD4XD426VYAR2X5G4ZDKZ6QSDXNTNEWYA6MLR57U7HD22D7BALXAH5G4'
  };

  var user = (global.CampusLiftConfig && typeof global.CampusLiftConfig === 'object')
    ? global.CampusLiftConfig
    : {};

  var config = {
    algodUrl: user.algodUrl || defaults.algodUrl,
    algodToken: user.algodToken != null ? user.algodToken : defaults.algodToken,
    donationReceiverAddress: user.donationReceiverAddress || defaults.donationReceiverAddress
  };

  global.CampusLiftConfig = config;

})(typeof window !== 'undefined' ? window : this);