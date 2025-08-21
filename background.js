console.log("Background script running!");
import AI_CHAT from "./utils/AI_integ.js";

let prevtabdomain = "None"
let prevtabid = "None"
/*
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  let { Focus_topic } = await chrome.storage.local.get("Focus_topic");
  let topic = Focus_topic || "None";

  try {
    if (changeInfo.status !== "complete" || !tab.url ) return; 
    console.log("fired") ;
    const url = new URL(tab.url);
    const domain = normalizeURL(url.href);

    const data = await chrome.storage.local.get({ domainMetrics: {} });
    let allDomainMetrics = data.domainMetrics;

    const relevancyData = await chrome.storage.local.get({ relevancy_metrics: {} });
    let relevancy_metrics = relevancyData.relevancy_metrics;
      if(prevtabdomain !== "None" ){
    await  chrome.storage.local.get({ domainMetrics: {} })
    .then(async (data)=>{
  let allDomainMetrics = data.domainMetrics
  if(!allDomainMetrics[prevtabdomain]){
     allDomainMetrics[prevtabdomain] = {
        watchtime: 0,
        startime: Date.now(),
        title: "unknown"
    };
    console.log("data saved for prev tab as new",prevtabdomain) ;
    console.log(allDomainMetrics) ;
  }
    else{
      //if(relevancy_metrics[prevtabdomain])
     //relevancy_metrics[prevtabdomain] += Date.now() - allDomainMetrics[prevtabdomain]["startime"];
     allDomainMetrics[prevtabdomain]["watchtime"] += Date.now() - allDomainMetrics[prevtabdomain]["startime"];
     allDomainMetrics[prevtabdomain]["startime"] = Date.now() 
      console.log("data saved for prev updated url",prevtabdomain) ;
      console.log(allDomainMetrics) ;
    }
   await chrome.storage.local.set({ domainMetrics: allDomainMetrics  })
  
  }
  
)
.catch((error)=>{
  console.log("unable to get stored data",error) ;
})
  }
    prevtabdomain = domain;
    prevtabid = tabId ;
    // handling the updated domain   
    if (!allDomainMetrics[domain]) {
      console.log("Data saved for new domain",tab.title) ;
      allDomainMetrics[domain] = {
        watchtime: 0,
        startime: Date.now(),
        title : tab.title
      };
    } else {
      allDomainMetrics[domain]["watchtime"] += Date.now() - allDomainMetrics[domain]["startime"];
      allDomainMetrics[domain].startime = Date.now();
     // allDomainMetrics[domain].title = ;
    }

      if (!relevancy_metrics[domain]) {
      relevancy_metrics[domain] = await AI_CHAT(
  `Tab Info: Title: "${tab.title}", URL: "${tab.url}", Focus Topic: "${topic}". Is this tab relevant? Reply Y or N.`
);

      console.log("Relevance for", domain, ":", relevancy_metrics[domain]);
      await chrome.storage.local.set({ relevancy_metrics });
    }

    await chrome.storage.local.set({ domainMetrics: allDomainMetrics });
  } catch (error) {
    console.log("Error in onUpdated:", error);
  }
});

*/
async function update(activeinfo){
  let { Focus_topic } = await chrome.storage.local.get("Focus_topic");
  let topic = Focus_topic || "None";

  if(topic==="None") return ;
  const relevancyData = await chrome.storage.local.get({ relevancy_metrics: {} });
  let relevancy_metrics = relevancyData.relevancy_metrics;
  await  chrome.storage.local.get({ domainMetrics: {} })
  if(prevtabdomain !== "None" ){
    await  chrome.storage.local.get({ domainMetrics: {} })
    .then(async (data)=>{
  let allDomainMetrics = data.domainMetrics
  if(!allDomainMetrics[prevtabdomain]){
     allDomainMetrics[prevtabdomain] = {
        watchtime: 0,
        startime: Date.now(),
        title: "unknown"
    };
    console.log("data saved for prev tab as new",prevtabdomain) ;
    console.log(allDomainMetrics) ;
  }
    else{
      //if(relevancy_metrics[prevtabdomain])
     //relevancy_metrics[prevtabdomain] += Date.now() - allDomainMetrics[prevtabdomain]["startime"];
     allDomainMetrics[prevtabdomain]["watchtime"] += Date.now() - allDomainMetrics[prevtabdomain]["startime"];
     allDomainMetrics[prevtabdomain]["startime"] = Date.now() 
      console.log("data saved for prev tab",prevtabdomain) ;
      console.log(allDomainMetrics) ;
    }
   await chrome.storage.local.set({ domainMetrics: allDomainMetrics  })
  
  }
  
)
.catch((error)=>{
  console.log("unable to get stored data",error) ;
})
  }

  // handling the current tab from here
let [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });

if (!tab) {
  console.log("No active tab found.");
  return;
}
else{
   console.log(tab);
}

let tabId = activeinfo?.tabId || tab.id;
let domain ;
await chrome.tabs.get(tabId).then(async(tab)=>{
  if (!tab.url || tab.url=="chrome://newtab/") return; 
  const url = new URL(tab.url);
  domain =normalizeURL(url.href) ;
  console.log(domain)
  prevtabdomain = domain ;
  prevtabid = tabId ;
await  chrome.storage.local.get({ domainMetrics: {} })
.then(async (data)=>{
  let allDomainMetrics = data.domainMetrics
  if(!allDomainMetrics[domain]){
    // if data does not exist for domain , we call the AI
    if(!relevancy_metrics[domain]){
  relevancy_metrics[domain] =  await AI_CHAT(
  `Tab Info: Title: "${tab.title}", URL: "${tab.url}", Focus Topic: "${topic}". Is this tab relevant? Reply Y or N.`
);}

  console.log("rel",relevancy_metrics[domain]) ;
  console.log("G",tab.title)
    allDomainMetrics[domain] = {
      "watchtime" : 0 ,
      "startime" : Date.now() ,
      "title" : tab.title
      
    }
    console.log("data saved") ;
    console.log(allDomainMetrics) ;
  }
    else{
      // if data does  exist for domain 
    if(!relevancy_metrics[domain]){
relevancy_metrics[domain] = await AI_CHAT(
  `Tab Info: Title: "${tab.title}", URL: "${tab.url}", Focus Topic: "${topic}". Is this tab relevant? Reply Y or N.`
);
}
      console.log("rel",relevancy_metrics[domain]) ;
      //allDomainMetrics[domain]["watchtime"] += Date.now() - allDomainMetrics[domain]["startime"];
      allDomainMetrics[domain]["startime"] = Date.now() ;
      console.log("data saved") ;
      console.log(allDomainMetrics) ;
      
    }

    // saving the data for the domain i.e relevnacy mat and time_domain
   await chrome.storage.local.set({ relevancy_metrics: relevancy_metrics  })
   await chrome.storage.local.set({ domainMetrics: allDomainMetrics  })
  
  }
  
)
.catch((error)=>{
  console.log("unable to get stored data",error) ;
})
}


)
.catch((error)=>{
console.log(error) ;
})
}
async function check_if_complete(activeInfo) {
  let { Focus_topic } = await chrome.storage.local.get("Focus_topic");
  let topic = Focus_topic || "None";

  if(topic==="None") return ;

  
  // 1. Get the current state of the tab that was just activated.
  const tab = await chrome.tabs.get(activeInfo.tabId);

  // 2. Check if the tab is ALREADY loaded.
  if (tab.status === 'complete') {
    runLogicForTab(tab,activeInfo);
  }
   else {
    // 3. If it's still loading, set up a TEMPORARY listener.
    console.log("Tab is still loading. Waiting for 'complete' signal...");

    const listener = (tabId, changeInfo, updatedTab) => {
      // We only care about the tab we are waiting for, and only when its status is 'complete'.
      if (tabId === activeInfo.tabId && changeInfo.status === 'complete') {
        // The tab has finished loading, so we can run our logic.
        runLogicForTab(updatedTab,activeInfo);
        
        // CRITICAL: Remove the temporary listener so it doesn't run again.
        chrome.tabs.onUpdated.removeListener(listener);
        console.log("Temporary listener removed.");
      }
    };

    // Add the temporary listener.
    chrome.tabs.onUpdated.addListener(listener);
  }
}
async function runLogicForTab(tab,activeinfo) {
  // Ignore invalid URLs
  if (!tab.url || tab.url.startsWith("chrome://")) {
    return;
  }
  
  console.log(`✅ Tab is fully loaded: ${tab.url}. Running logic now.`);
  const relevancyData = await chrome.storage.local.get({ relevancy_metrics: {} });
  let relevancy_metrics = relevancyData.relevancy_metrics;
  let { Focus_topic } = await chrome.storage.local.get("Focus_topic");
  let topic = Focus_topic || "None";
  let { focus } = await chrome.storage.local.get("focus");
  let f = focus|| 0 ;
  let tabId = activeinfo?.tabId || tab.id;
  if(topic==="None") return ;
  update(activeinfo) ;
  
  if(f){
    chrome.tabs.sendMessage(activeInfo.tabId, {
      type: "loading_screen"
    });
  console.log("Tab activated, checking status...");

  }

    
    
      let domain ;
  
await chrome.tabs.get(tabId).then(async(tab)=>{
  if (!tab.url || tab.url=="chrome://newtab/") return; 
  const url = new URL(tab.url);
  domain =normalizeURL(url.href) ;
  
  if(!relevancy_metrics[domain]){
relevancy_metrics[domain] = await AI_CHAT(
  `Tab Info: Title: "${tab.title}", URL: "${tab.url}", Focus Topic: "${topic}". Is this tab relevant? Reply Y or N.`
);
}
// FOCUS_MODE
if(f){
        if(relevancy_metrics[domain]==="N"){
           chrome.tabs.sendMessage(tabId, {
      type: "non_rel"
       });
        }  
        else{
           chrome.tabs.sendMessage(tabId, {
      type: "rel"
         });
        }
}

})
 

}

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  check_if_complete(activeInfo) ;
});



chrome.runtime.onMessage.addListener(async (msg)=>{
if(msg.type==="clear data"){
   await  chrome.storage.local.get({ domainMetrics: {} })
   domainMetrics = {} ;
   await chrome.storage.local.set({ domainMetrics: domainMetrics  })
   .then(console.log("data cleared"))
   .catch((error)=>{
    console.log("error occured while clearing data",error) ;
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

function normalizeURL(rawUrl) {
  try {
    const url = new URL(rawUrl);

    // count each video as single entry
    if (
      url.hostname === "www.youtube.com" ||
      url.hostname === "youtube.com"
    ) {
      const videoId = url.searchParams.get("v");
      if (videoId) {
        return `https://www.youtube.com/watch?v=${videoId}`;
      }
    }
    else if(url.hostname === "www.leetcode.com" ||
      url.hostname === "leetcode.com"){
       const match = url.pathname.match(/^\/problems\/[^\/]+/);
      if (match) {
        return `https://leetcode.com${match[0]}/`; 
      }
    }

   
    return `${url.origin}${url.pathname}`;
  } catch (e) {
    console.warn("Failed to normalize URL:", rawUrl);
    return rawUrl; 
  }
}


