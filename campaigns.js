/**
 * CampusLift – Campaigns store (localStorage)
 * Single source of truth for campaigns. Used by Explore, Campaign Details, Create Campaign.
 */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'campuslift-campaigns';

  var DEFAULT_CAMPAIGNS = [
    {
      id: '1',
      title: 'Campus Robotics Lab Upgrade',
      description: 'New equipment and tools for the student robotics club. 100% on-chain transparency. Every donation is recorded on the Algorand blockchain.',
      goal: 35000,
      raised: 25200,
      creatorName: 'Sarah Chen',
      imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600&q=80',
      allocation: { infrastructure: 40, equipment: 30, events: 20, miscellaneous: 10 },
      deadline: '2025-06-30'
    },
    {
      id: '2',
      title: 'Green Campus Initiative',
      description: 'Solar panels and recycling stations. Smart contracts hold funds until milestones are met. Built for a sustainable campus.',
      goal: 18000,
      raised: 8100,
      creatorName: 'Marcus Johnson',
      imageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&q=80',
      allocation: { infrastructure: 50, equipment: 25, events: 15, miscellaneous: 10 },
      deadline: '2025-08-15'
    },
    {
      id: '3',
      title: 'Annual Cultural Festival',
      description: 'Music, food, and art from around the world. Fully funded with transparent disbursement. Join us in celebrating diversity.',
      goal: 12000,
      raised: 12000,
      creatorName: 'Emily Rodriguez',
      imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=80',
      allocation: { infrastructure: 20, equipment: 10, events: 60, miscellaneous: 10 },
      deadline: '2025-05-01'
    }
  ];

  function getCampaigns() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
      setCampaigns(DEFAULT_CAMPAIGNS);
      return DEFAULT_CAMPAIGNS.slice();
    } catch (e) {
      return DEFAULT_CAMPAIGNS.slice();
    }
  }

  function setCampaigns(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function getCampaignById(id) {
    var list = getCampaigns();
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(id)) return list[i];
    }
    return null;
  }

  function addCampaign(campaign) {
    var list = getCampaigns();
    campaign.id = String(campaign.id || Date.now());
    campaign.raised = campaign.raised || 0;
    if (!campaign.allocation) {
      campaign.allocation = { infrastructure: 40, equipment: 30, events: 20, miscellaneous: 10 };
    }
    list.push(campaign);
    setCampaigns(list);
    return campaign.id;
  }

  function updateCampaignRaised(id, amountToAdd) {
    var list = getCampaigns();
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === String(id)) {
        list[i].raised = (list[i].raised || 0) + amountToAdd;
        setCampaigns(list);
        return list[i];
      }
    }
    return null;
  }

  global.CampusLiftCampaigns = {
    getCampaigns: getCampaigns,
    getCampaignById: getCampaignById,
    addCampaign: addCampaign,
    updateCampaignRaised: updateCampaignRaised
  };
})(typeof window !== 'undefined' ? window : this);
