import AI_CHAT from "./utils/AI_integ.js";
import { normalizeURL } from "./utils/common.js";

let prevtabdomain = "None"
let prevtabid = "None"
const pendingRequests = new Map();
const activeListeners = new Map();

async function update(activeinfo) {
  let { Focus_topic } = await chrome.storage.local.get("Focus_topic");
  let topic = Focus_topic || "None";

  if (topic === "None") return;
  const relevancyData = await chrome.storage.local.get({ relevancy_metrics: {} });
  let relevancy_metrics = relevancyData.relevancy_metrics;
  if (prevtabdomain !== "None") {
    await chrome.storage.local.get({ domainMetrics: {} })
      .then(async (data) => {
        let allDomainMetrics = data.domainMetrics
        if (!allDomainMetrics[prevtabdomain]) {
          allDomainMetrics[prevtabdomain] = {
            watchtime: 0,
            startime: Date.now(),
            title: "unknown"
          };
          console.log("data saved for prev tab as new", prevtabdomain);
          console.log(allDomainMetrics);
        }
        else {
          //if(relevancy_metrics[prevtabdomain])
          //relevancy_metrics[prevtabdomain] += Date.now() - allDomainMetrics[prevtabdomain]["startime"];
          allDomainMetrics[prevtabdomain]["watchtime"] += Date.now() - allDomainMetrics[prevtabdomain]["startime"];
          allDomainMetrics[prevtabdomain]["startime"] = Date.now()
        }
        await chrome.storage.local.set({ domainMetrics: allDomainMetrics })

      }

      )
      .catch((error) => {
        console.log("unable to get stored data", error);
      })
  }

  // handling the current tab from here
  let [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });

  if (!tab) {
    return;
  }

  let tabId = activeinfo?.tabId || tab.id;
  let domain;
  await chrome.tabs.get(tabId).then(async (tab) => {
    if (!tab.url || tab.url == "chrome://newtab/") return;
    const url = new URL(tab.url);
    domain = normalizeURL(url.href);
    prevtabdomain = domain;
    prevtabid = tabId;
    await chrome.storage.local.get({ domainMetrics: {} })
      .then(async (data) => {
        let allDomainMetrics = data.domainMetrics
        if (!allDomainMetrics[domain]) {
          allDomainMetrics[domain] = {
            "watchtime": 0,
            "startime": Date.now(),
            "title": tab.title
          };
        }
        else {
          allDomainMetrics[domain]["startime"] = Date.now();
        }

        // saving the data for the time_domain
        await chrome.storage.local.set({ domainMetrics: allDomainMetrics })

      }

      )
      .catch((error) => {
        console.log("unable to get stored data", error);
      })
  }


  )
    .catch((error) => {
      console.log(error);
    })
}
async function check_if_complete(activeInfo) {
  let { Focus_topic } = await chrome.storage.local.get("Focus_topic");
  let topic = Focus_topic || "None";

  if (topic === "None") return;


  const tab = await chrome.tabs.get(activeInfo.tabId);

  if (tab.status === 'complete') {
    runLogicForTab(tab, activeInfo);
  }
  else {
    console.log("Tab is still loading. Waiting for 'complete' signal...");

    if (activeListeners.has(activeInfo.tabId)) {
      return; // We are already listening for this tab to complete
    }

    const listener = (tabId, changeInfo, updatedTab) => {
      if (tabId === activeInfo.tabId && changeInfo.status === 'complete') {
        runLogicForTab(updatedTab, activeInfo);

        chrome.tabs.onUpdated.removeListener(listener);
        activeListeners.delete(tabId);
        console.log("Temporary listener removed.");
      }
    };

    activeListeners.set(activeInfo.tabId, listener);
    chrome.tabs.onUpdated.addListener(listener);
  }
}
async function runLogicForTab(tab, activeinfo) {
  // Ignore invalid URLs
  if (!tab.url || tab.url.startsWith("chrome://")) {
    return;
  }
  let { focus } = await chrome.storage.local.get("focus");
  let f = focus || 1;
  if (f) {
    chrome.tabs.sendMessage(activeinfo.tabId, {
      type: "loading_screen"
    });
    console.log("Tab activated, checking status...");

  }
  console.log(`Tab is fully loaded: ${tab.url}. Running logic now.`);
  const relevancyData = await chrome.storage.local.get({ relevancy_metrics: {} });
  let relevancy_metrics = relevancyData.relevancy_metrics;
  let { Focus_topic } = await chrome.storage.local.get("Focus_topic");
  let topic = Focus_topic || "None";

  let tabId = activeinfo?.tabId || tab.id;
  if (topic === "None") return;
  update(activeinfo);





  let domain;

  await chrome.tabs.get(tabId).then(async (tab) => {
    if (!tab.url || tab.url == "chrome://newtab/") return;
    const url = new URL(tab.url);
    domain = normalizeURL(url.href);

    if (!relevancy_metrics[domain]) {
      if (pendingRequests.has(domain)) {
        // Wait for the existing request to finish
        relevancy_metrics[domain] = await pendingRequests.get(domain);
      } else {
        const aiPromise = AI_CHAT(
          `Tab Info: Title: "${tab.title}", URL: "${tab.url}", Focus Topic: "${topic}". Is this tab relevant? Reply Y or N.`
        );
        pendingRequests.set(domain, aiPromise);
        relevancy_metrics[domain] = await aiPromise;
        pendingRequests.delete(domain);

        // Save to storage so we don't ask AI again for this domain
        await chrome.storage.local.set({ relevancy_metrics });
        console.log(relevancy_metrics[domain])
      }
    }
    // FOCUS_MODE
    if (f) {
      if (relevancy_metrics[domain] === "N") {
        chrome.tabs.sendMessage(tabId, {
          type: "non_rel"
        });
      }
      else {
        chrome.tabs.sendMessage(tabId, {
          type: "rel"
        });
      }
    }

  })


}

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  check_if_complete(activeInfo);
});



chrome.runtime.onMessage.addListener(async (msg) => {
  if (msg.type === "clear data") {
    let domainMetrics = {};
    await chrome.storage.local.set({ domainMetrics: domainMetrics })
      .then(console.log("data cleared"))
      .catch((error) => {
        console.log("error occured while clearing data", error);
      })
  }
  if (msg.type === "url-changed") {
    console.log("url_changed");

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length > 0) {
        const activeTab = tabs[0];
        const activeInfo = { tabId: activeTab.id };
        check_if_complete(activeInfo);
      }
    });
  }
})

chrome.runtime.onStartup.addListener(async () => {
  await chrome.storage.local.clear();

  console.log("Data cleared on Chrome startup");
});



