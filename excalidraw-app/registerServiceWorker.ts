export const registerServiceWorker = (root: HTMLElement) => {
  const { ownerDocument } = root;
  const ownerWindow = ownerDocument.defaultView;
  const serviceWorker = ownerWindow?.navigator.serviceWorker;

  // Only the production HTML links the manifest and ships an app shell.
  if (
    !ownerWindow ||
    !serviceWorker ||
    !ownerDocument.querySelector('link[rel="manifest"]')
  ) {
    return;
  }

  let controller = serviceWorker.controller;
  serviceWorker.addEventListener("controllerchange", () => {
    const nextController = serviceWorker.controller;
    if (controller && nextController && controller !== nextController) {
      ownerWindow.location.reload();
    }
    controller = nextController;
  });

  const register = () => {
    serviceWorker.register("/sw.js").catch((error) => {
      console.error("Could not register service worker", error);
    });
  };

  if (ownerDocument.readyState === "complete") {
    register();
  } else {
    ownerWindow.addEventListener("load", register, { once: true });
  }
};
