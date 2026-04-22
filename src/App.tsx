import { useCallback, useEffect, useState } from "react";
import { createRoot, Root } from "react-dom/client";
import { v4 as uuidv4 } from "uuid";

import BottomToolbar from "./components/BottomToolbar";
import { logCollabPageOpenEvent } from "./utils/logAnalytics";

import Header from "./components/Common/Header";
import PinModal from "./components/Common/PinModal";

import Comments from "./components/CommentBox/Comments";
import CommentsPanel from "./components/CommentBox/CommentsPanel";
import useCommonState from "./components/Common/state";
import { updateGlobalState } from "./api/taskLandingPageApi";

import { getCombinedStyles } from "./utils/getStyles";

import {
  fetchCredentialsApi,
  fetchSectionMapping,
} from "./api/taskLandingPageApi";
import {
  CredentialResponse,
  InitializeAppMessage,
  SectionData,
} from "./api/types";

const App = ({ shadowRoot }: { shadowRoot: ShadowRoot }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [root, setRoot] = useState<Root | null>(null);
  const [isInvalidPin, setIsInvalidPin] = useState(false);
  const isMarketerFacing = process.env.REACT_MARKETER_FACING === "true";

  const handlePinSubmit = useCallback(async (pin: string) => {
    try {
      const credentialData = await fetchCredentialsApi(pin);

      let userExists = false;
      let userId = localStorage.getItem("wwaiCollabUserId");
      if (userId === null) {
        userId = uuidv4();
        localStorage.setItem("wwaiCollabUserId", userId);
      } else {
        userExists = true;
      }
      logCollabPageOpenEvent(
        pin,
        credentialData.role,
        credentialData.username,
        userExists,
        userId
      );

      localStorage.setItem("wwaiCollabUserPin", pin);
      setIsLoggedIn(true);
      setIsInvalidPin(false);
    } catch (error: any) {
      setIsInvalidPin(true);
    }
  }, []);

  const initializeAppUI = async () => {
    let container = shadowRoot.querySelector(
      ".shadow-dom-container"
    ) as HTMLElement;
    if (!container) {
      container = document.createElement("div");
      container.className = "shadow-dom-container";
      shadowRoot.appendChild(container);
    }

    const styleElement = document.createElement("style");
    styleElement.textContent = getCombinedStyles();
    shadowRoot.appendChild(styleElement);

    if (!root) {
      const newRoot = createRoot(container);
      setRoot(newRoot);
      newRoot.render(
        <>
          {process.env.REACT_APP_SIDEPANEL === "true" && <Header />}
          <BottomToolbar shadowRoot={shadowRoot} />
          <Comments shadowRoot={shadowRoot} />
          {process.env.REACT_APP_SIDEPANEL === "true" && <CommentsPanel />}
        </>
      );
    }
  };

  window.addEventListener("message", (event) => {
    if (event.data.type === "GET_SECTIONS") {
      const shopifySections = Array.from(
        document.querySelectorAll('[id^="shopify-section"]')
      ) as HTMLElement[];
      const sectionData: SectionData[] = shopifySections.map(
        (section, index) => ({
          id: section.id,
          ranking: index + 1,
        })
      );

      window.parent.postMessage(
        {
          type: "SECTIONS_DATA",
          sections: sectionData,
        },
        "*"
      );
    }
  });

  const handleInitializeApp = (event: MessageEvent) => {
    if (
      !event.data ||
      event.data.type !== "initializeApp" ||
      !event.data.data
    ) {
      console.error("Invalid message format");
      return;
    }

    const message = event.data as InitializeAppMessage;
    const { landingPageData, role, credentials } = message.data;

    const credentialData: CredentialResponse = {
      username: credentials.username,
      collab_page_url: landingPageData.latest_version.preview_url,
      id: credentials.id.toString(),
      role: role,
    };

    const sectionMapping = fetchSectionMapping();
    let userId = localStorage.getItem("wwaiCollabUserId");
    if (userId !== null) {
      // user exists
    } else {
      userId = uuidv4();
      localStorage.setItem("wwaiCollabUserId", userId);
    }

    const currentState = useCommonState.getState();
    const updatedState = updateGlobalState(
      currentState,
      credentialData,
      sectionMapping
    );

    useCommonState.setState((state) => ({
      ...state,
      ...updatedState,
      latest_page_info: {
        ...state.latest_page_info,
        ...updatedState.latest_page_info,
        id: landingPageData.id.toString(),
        created_at: landingPageData.created_at,
        version_no: landingPageData.version_count,
        page_link: landingPageData.sandbox_url,
      },
      role: role,
    }));

    setIsLoggedIn(true);
  };

  useEffect(() => {
    if (!isMarketerFacing) {
      // Internal user flow
      const handleLoginWithExistingParams = async () => {
        // this will work as is because internal users will be shop.zive.club
        // and we can trust the query params
        const urlParams = new URLSearchParams(window.location.search);
        const getParamPin = urlParams.get("wwaiCollabUserPin");
        const storedPin = localStorage.getItem("wwaiCollabUserPin");

        let requestArgPin = null;
        if (getParamPin !== null) {
          requestArgPin = getParamPin;
        } else if (storedPin !== null) {
          requestArgPin = storedPin;
        }

        if (
          getParamPin !== null &&
          storedPin !== null &&
          getParamPin !== storedPin
        ) {
          console.warn("Pin does not match");
        }

        if (requestArgPin === null) {
          setIsLoggedIn(false);
        } else {
          try {
            let credentialData = await fetchCredentialsApi(requestArgPin);
            let userExists = false;

            let userId = localStorage.getItem("wwaiCollabUserId");
            if (userId !== null) {
              userExists = true;
            } else {
              userId = uuidv4();
              localStorage.setItem("wwaiCollabUserId", userId);
            }

            logCollabPageOpenEvent(
              requestArgPin,
              credentialData.role,
              credentialData.username,
              userExists,
              userId
            );
            setIsLoggedIn(true);
            localStorage.setItem("wwaiCollabUserPin", requestArgPin);
          } catch {
            setIsLoggedIn(false);
          }
        }
      };

      handleLoginWithExistingParams();
    } else {
      // marketer facing flow
      window.addEventListener("message", function (event) {
        if (event.data.type === "initializeApp") {
          handleInitializeApp(event);
        }
      });

      return () => {
        window.removeEventListener("message", handleInitializeApp);
      };
    }
  }, [isMarketerFacing]);

  useEffect(() => {
    if (isLoggedIn) {
      initializeAppUI();
    }
  }, [isLoggedIn, shadowRoot, root]);

  return !isLoggedIn && !isMarketerFacing ? (
    <PinModal
      onSubmit={handlePinSubmit}
      shadowRoot={shadowRoot}
      isInvalidPin={isInvalidPin}
    />
  ) : null;
};

export default App;
