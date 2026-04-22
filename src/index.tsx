import normalize from "./styles/normalize.css";
import styles from "./styles/index.css";
import bottomToolBar from "./styles/BottomToolbar.css";
import textThread from "./styles/TextThread.css";
import threadInputStyle from "./styles/ThreadInput.css";
import userIconStyle from "./styles/UserIcon.css";
import removeButtonStyle from "./styles/RemoveButton.css";
import headerStyles from "./styles/Header.css";
import pinStyles from "./styles/PinModal.css";

import { ShadowRootSingleton } from "./ShadowRoot";
import { preconnectLink1, preconnectLink2, fontLink } from "./fonts";
import { createRoot } from "react-dom/client";
import App from "./App";

const initialize = () => {
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const paramValue = urlParams.get("useCollabTool");
    // this will be set in the html bundle's link when sending collaboration credentials to the marketer
    // for internal collaboration as well, we send the appropriate zefina link with the query parameter
    if (paramValue !== "true") {
      return <></>;
    }

    const shadowRoot = ShadowRootSingleton.getInstance();
    let resizeTimer: ReturnType<typeof setTimeout>;
    document.head.appendChild(preconnectLink1);
    document.head.appendChild(preconnectLink2);
    document.head.appendChild(fontLink);

    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        document.head.appendChild(preconnectLink1);
        document.head.appendChild(preconnectLink2);
        document.head.appendChild(fontLink);
        initialize();

        location.reload();
      }, 250);
    });

    const styleElement = document.createElement("style");
    styleElement.textContent = `
      ${normalize}
      ${styles}
      ${bottomToolBar}
      ${textThread}
      ${userIconStyle}
      ${removeButtonStyle}
      ${headerStyles}
      ${threadInputStyle}
      ${pinStyles}
    `;
    shadowRoot.appendChild(styleElement);

    const container = document.createElement("div");
    container.className = "shadow-dom-container";
    shadowRoot.appendChild(container);

    const root = createRoot(container);
    root.render(<App shadowRoot={shadowRoot} />);
  } catch (error) {
    console.error("Error during initialization:", error);
  }
};

window.onload = () => {
  initialize();
};
