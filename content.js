(function () {

 console.log("hi JS")
let lastURL = location.href;
// if the user visits a site and then it load on start
chrome.runtime.sendMessage({
  type: "content-ready"
});
chrome.runtime.sendMessage({
  
  type: "url-changed",
  url: location.href,
  title: document.title
});

// for SPAs 
  // Override history.pushState
  const pushState = history.pushState;
  history.pushState = function () {
    pushState.apply(history, arguments);
    lastURL = location.href; 
    chrome.runtime.sendMessage({ type: "url-changed", url: location.href, title: document.title });
  };

  // Technique 2: Override history.replaceState (YouTube autoplay, Twitter/X scroll)
  const replaceState = history.replaceState;
  history.replaceState = function () {
    replaceState.apply(history, arguments);
    lastURL = location.href;
    chrome.runtime.sendMessage({ type: "url-changed", url: location.href, title: document.title });
  };

  // Back/Forward button
  window.addEventListener("popstate", () => {
    lastURL = location.href; // keep lastURL in sync
    chrome.runtime.sendMessage({ type: "url-changed", url: location.href, title: document.title });
  });

  // Fallback: watch <title> for SPAs 
  const titleEl = document.querySelector('title');
  if (titleEl) {
    new MutationObserver(() => {
      const currentURL = location.href;
      if (currentURL !== lastURL) {
        lastURL = currentURL;
        chrome.runtime.sendMessage({
          type: "url-changed",
          url: currentURL,
          title: document.title,
        });
      }
    }).observe(titleEl, { childList: true });
  }

chrome.runtime.onMessage.addListener(async (msg)=>{
  
if(msg.type==="loading_screen"){
  console.log("req recieved for loading screen") ;
showOverlay("Checking if relevant") ;
}
else if(msg.type==="non_rel"){
  console.log("req recieved for non_rel screen") ;
showNonRelevantOverlay() ;
}
else if(msg.type==="rel"){
  console.log("req recieved for rel screen") ;
showOverlayREL() ;
}
})

function showOverlay(message) {
   if (document.getElementById('customOverlay')) return ;
   if (!document.querySelector('script[data-lottie]')) {
    const lottieScript = document.createElement('script');
    lottieScript.src = "https://unpkg.com/@lottiefiles/dotlottie-wc@0.6.2/dist/dotlottie-wc.js";
    lottieScript.type = "module";
    lottieScript.setAttribute('data-lottie', 'true');
    document.head.appendChild(lottieScript);
  }
  const overlay = document.createElement("div");
  overlay.id = "customOverlay";
  overlay.style.position = "fixed";
  overlay.style.top = 0;
  overlay.style.left = 0;
  overlay.style.width = "100%";
  overlay.style.height = "100%";
  overlay.style.background = "rgba(0,0,0,0.6)";
  overlay.style.backdropFilter = "blur(10px)";
  overlay.style.color = "white";
  overlay.style.zIndex = 999999;
  overlay.style.display = "flex";
  overlay.style.flexDirection = "column";
  overlay.style.justifyContent = "center";
  overlay.style.alignItems = "center";
  overlay.style.fontSize = "24px";
  overlay.style.fontFamily = "'Segoe UI', sans-serif";
  overlay.style.transition = "opacity 0.5s ease-in-out";

  const title = document.createElement("div");
  title.innerText = message;
  overlay.appendChild(title);
   
  const lottie = document.createElement("dotlottie-wc");
  lottie.setAttribute("src", "https://lottie.host/005d5d3f-f6e8-4cc5-9374-df4f58ed6f8e/zNz2OXXS4c.lottie"); // <-- your animation URL
  lottie.setAttribute("style", "width: 300px; height: 300px;");
  lottie.setAttribute("autoplay", "");
  lottie.setAttribute("loop", "");
  overlay.appendChild(lottie);
  

  const continueBtn = document.createElement("button");
  continueBtn.innerText = "Continue Anyway";
  continueBtn.style.marginTop = "20px";
  continueBtn.style.padding = "10px 20px";
  continueBtn.style.fontSize = "16px";
  continueBtn.onclick = () => overlay.remove();
  overlay.appendChild(continueBtn);

  document.body.appendChild(overlay);

 

}
function showNonRelevantOverlay() {
  const loadingUI = document.getElementById('customOverlay')
  if (loadingUI) {
    loadingUI.remove() ;
  } 
 if (document.getElementById('focusOverlay')) return ;

  const overlay = document.createElement("div");
  overlay.id = "focusOverlay";
  overlay.style.cssText = `
    position: fixed;
    top: 0; left: 0; width: 100%; height: 100%;
    background: rgba(0,0,0,0.6);
    backdrop-filter: blur(12px);
    color: white;
    z-index: 999999;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    font-family: 'Segoe UI', sans-serif;
    text-align: center;
    animation: fadeIn 0.4s ease;
  `;

  // Message
  const title = document.createElement("h1");
  title.innerText = "⚠️ Stay Focused!";
  title.style.marginBottom = "10px";
  title.style.fontSize = "32px";

  const subtitle = document.createElement("p");
  subtitle.innerText = `It may not be relevant to your current goal.`;
  subtitle.style.fontSize = "18px";
  subtitle.style.opacity = "0.85";
  subtitle.style.maxWidth = "500px";
  
  //animated video
  const video = document.createElement("video");
  video.src = chrome.runtime.getURL("assets/nonrel_video.mp4");
  //video.autoplay = true;
  video.muted = true;
  video.style.width = "500px";
  video.style.height = "250px";
  video.style.margin = "20px 0";
  video.playsInline = true; 
  /*
  video.play().catch(err => {
  console.warn("Autoplay blocked:", err);
});
*/
  // Buttons Container
  const btnContainer = document.createElement("div");
  btnContainer.style.marginTop = "20px";
  btnContainer.style.display = "flex";
  btnContainer.style.gap = "15px";

  const focusBtn = document.createElement("button");
  focusBtn.innerText = "Go Back to Work";
  focusBtn.style.cssText = `
    padding: 12px 24px;
    background: #ff4b4b;
    color: white;
    border: none;
    border-radius: 6px;
    font-size: 16px;
    cursor: pointer;
    transition: background 0.2s;
  `;
  focusBtn.onmouseover = () => focusBtn.style.background = "#e04343";
  focusBtn.onmouseout = () => focusBtn.style.background = "#ff4b4b";
  focusBtn.onclick = () => {
    window.location.href = "about:blank"; // or redirect to focus site
  };

  const continueBtn = document.createElement("button");
  continueBtn.innerText = "Continue Anyway";
  continueBtn.style.cssText = `
    padding: 12px 24px;
    background: transparent;
    border: 2px solid white;
    color: white;
    border-radius: 6px;
    font-size: 16px;
    cursor: pointer;
    transition: background 0.2s, color 0.2s;
  `;
  continueBtn.onmouseover = () => {
    continueBtn.style.background = "white";
    continueBtn.style.color = "black";
  };
  continueBtn.onmouseout = () => {
    continueBtn.style.background = "transparent";
    continueBtn.style.color = "white";
  };
  //continueBtn.onclick = () => overlay.remove();
    continueBtn.onclick = () => {
  video.muted = false;
  video.play();
};
  btnContainer.appendChild(focusBtn);
  btnContainer.appendChild(continueBtn);

  // Append everything
  overlay.appendChild(title);
  overlay.appendChild(subtitle);
  overlay.appendChild(video);
  overlay.appendChild(btnContainer);
  document.body.appendChild(overlay);
}
function showOverlayREL() {

  const loadingUI = document.getElementById('customOverlay')
  if (loadingUI) {
    loadingUI.remove() ;
  } 
  const nonrel = document.getElementById('focusOverlay')
  if (nonrel) {
    nonrel.remove() ;
  } 
}


})();
