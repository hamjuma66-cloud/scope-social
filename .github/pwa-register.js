
/* =========================================================
   SCOPE PWA REGISTRATION
   Discover Beyond the Ordinary
   ========================================================= */

(() => {
  "use strict";

  let deferredInstallPrompt = null;

  /* REGISTER SERVICE WORKER */
  async function registerScopeServiceWorker() {
    if (!("serviceWorker" in navigator)) {
      console.warn("SCOPE: Service workers are not supported.");
      return;
    }

    try {
      const registration = await navigator.serviceWorker.register(
        "/sw.js",
        { scope: "/" }
      );

      console.log("SCOPE service worker registered.");

      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;

        if (!worker) return;

        worker.addEventListener("statechange", () => {
          if (
            worker.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            console.log("A new SCOPE version is available.");
          }
        });
      });

    } catch (error) {
      console.error("SCOPE service worker registration failed:", error);
    }
  }

  /* CAPTURE ANDROID INSTALL PROMPT */
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();

    deferredInstallPrompt = event;

    window.dispatchEvent(
      new CustomEvent("scope:install-available")
    );
  });

  /* INSTALL SCOPE */
  window.scopeInstallApp = async function () {
    if (!deferredInstallPrompt) {
      return {
        available: false,
        message: "Use your browser menu and select Add to Home screen or Install app."
      };
    }

    deferredInstallPrompt.prompt();

    const result = await deferredInstallPrompt.userChoice;

    deferredInstallPrompt = null;

    return {
      available: true,
      outcome: result.outcome
    };
  };

  /* DETECT SUCCESSFUL INSTALLATION */
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;

    console.log("SCOPE has been installed.");
  });

  /* START */
  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      registerScopeServiceWorker,
      { once: true }
    );
  } else {
    registerScopeServiceWorker();
  }

})();
