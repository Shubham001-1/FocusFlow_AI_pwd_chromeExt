import AI_CHAT from "./utils/AI_integ.js";
import { normalizeURL } from "./utils/common.js";
document.addEventListener('DOMContentLoaded', async () => {
  await chrome.storage.local.get({ domainMetrics: {} })
    .then(async (data) => {

      let domainMetrics = data.domainMetrics
      console.log("got it", domainMetrics);
      document.getElementById("emptydata").classList.add("hidden")
      // as user taps the ext , the data for the current tab should be updated
      let curr_tab = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      curr_tab = curr_tab[0];
      const url = new URL(curr_tab.url);
      const d = normalizeURL(url.href);
      console.log(d)
      if (domainMetrics[d]) {

        domainMetrics[d]["watchtime"] += Date.now() - domainMetrics[d]["startime"];
        domainMetrics[d]["startime"] = Date.now();

      }
      //getting the topic from the storage
      let { Focus_topic } = await chrome.storage.local.get("Focus_topic");
      let topic = Focus_topic || "None";

      if (topic === "None") {
        document.getElementById("Data_area").classList.add("hidden")
        document.getElementById("sumbit").addEventListener('click', async () => {
          topic = document.getElementById("ip").value
          console.log(topic)
          document.getElementById("IP_area").classList.add("hidden");
          document.getElementById("Data_area").classList.remove("hidden");
          const li = document.getElementById('focus');
          li.innerText = `Focusing On ${topic}`
          await chrome.storage.local.set({ Focus_topic: topic });
          if (Object.keys(domainMetrics).length === 0) {
            console.log("empty");
            document.getElementById("emptydata").classList.remove("hidden");
            // document.getElementById("Data_area").classList.add("hidden") ;
          }
        })
      }
      else {
        console.log(topic);
        document.getElementById("IP_area").classList.add("hidden")
        const li = document.getElementById('focus');
        li.innerText = `Focusing On ${topic}`
        let productiveTime = 0, distractingTime = 0;
        let totalTime = 0;
        if (Object.keys(domainMetrics).length === 0) {
          console.log("empty");
          document.getElementById("emptydata").classList.remove("hidden");
          // document.getElementById("Data_area").classList.add("hidden") ;
        }

        //  sort domains by watchtime
        const sorted = Object.entries(domainMetrics)
          .sort((a, b) => b[1].watchtime - a[1].watchtime)
          .slice(0, 5);

        const relevancyData = await chrome.storage.local.get({ relevancy_metrics: {} });
        let relevancy_metrics = relevancyData.relevancy_metrics;

        sorted.forEach(([domain, data]) => {
          totalTime += data.watchtime;
          if (relevancy_metrics[domain] === "Y") {
            productiveTime += data.watchtime;
          } else {
            distractingTime += data.watchtime;
          }
        });

        // Display total time
        document.getElementById('total-time').innerText =
          `Total: ${formatTime(totalTime)}`;


        // Display top 5 sites
        const siteList = document.getElementById('site-list');
        sorted.forEach(([domain, data]) => {
          const li = document.createElement('li');
          if (data.title == "unknown") {
            data.title = domain;
          }
          li.innerText = `${data.title} - ${formatTime(data.watchtime)}`;
          if (relevancy_metrics[domain] === "Y") {
            li.classList.add("relevant")
          }
          else {
            li.classList.add("non_relevant")
          }
          if (data.watchtime !== 0) {
            siteList.appendChild(li);
          }
        });


        // Create pie chart
        const ctx = document.getElementById('focusChart').getContext('2d');
        new Chart(ctx, {
          type: 'pie',
          data: {
            labels: ['Productive', 'Distracting'],
            datasets: [{
              data: [productiveTime, distractingTime],
              backgroundColor: ['#4CAF50', '#F44336']
            }]
          }
        });

        function formatTime(ms) {
          const sec = Math.floor(ms / 1000) % 60;
          const min = Math.floor(ms / (1000 * 60)) % 60;
          const hr = Math.floor(ms / (1000 * 60 * 60));
          return `${hr}h ${min}m ${sec}s`;
        }


      }
      // reset btn functionality 
      document.getElementById("Reset").addEventListener('click', async () => {

        await clear();
        await chrome.storage.local.set({ Focus_topic: "None" });
        location.reload();
      })

      // clear data  btn functionality
      let btn = document.getElementById("clear")
      btn.addEventListener('click', async () => {
        clear();

      })

      //clear data function 
      async function clear() {
        document.getElementById('total-time').innerText = "0";
        document.getElementById('focusChart').innerHTML = "";
        document.getElementById('site-list').innerHTML = "";
        await chrome.storage.local.get({ domainMetrics: {} })
        domainMetrics = {};
        await chrome.storage.local.set({ domainMetrics: domainMetrics })
          .then(console.log("data cleared"))
          .catch((error) => {
            console.log("error occured while clearing data", error);
          })
      }
    })
})




