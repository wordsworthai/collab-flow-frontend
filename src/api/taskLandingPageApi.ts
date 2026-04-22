import useCommonState from "../components/Common/state";
import { BASE_URL } from "../utils/fetchUtils";
import { SectionMapping, SectionData } from "../components/CommentBox/types";
import { CommonState } from "../components/Common/state";
import { CredentialResponse } from "../api/types";

function standardizeUrl(url: string) {
  try {
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url;
    }

    let urlObj = new URL(url);

    urlObj.hostname = urlObj.hostname.toLowerCase();

    if (urlObj.hostname.startsWith("www.")) {
      urlObj.hostname = urlObj.hostname.slice(4);
    }

    if (urlObj.pathname.length > 1 && urlObj.pathname.endsWith("/")) {
      urlObj.pathname = urlObj.pathname.slice(0, -1);
    }

    let standardized = urlObj.hostname + urlObj.pathname;

    while (standardized.endsWith("/")) {
      standardized = standardized.slice(0, -1);
    }

    return standardized;
  } catch (error) {
    throw new Error(`Invalid URL: ${error.message}`);
  }
}

export const fetchSectionMapping = (): SectionMapping => {
  const shopifySections = Array.from(
    document.querySelectorAll('[id^="shopify-section"]')
  ) as HTMLElement[];

  const sectionData: SectionData[] = shopifySections.map((section, index) => ({
    id: section.id,
    ranking: index + 1,
  }));

  const sectionMapping: SectionMapping = {};
  for (const { id: section_id } of sectionData) {
    const element = document.getElementById(section_id);
    if (element) {
      const rect = element.getBoundingClientRect();

      sectionMapping[section_id] = {
        section_height: rect.height,
        section_width: rect.width,
        x: rect.left,
        y: rect.top,
      };
    }
  }
  return sectionMapping;
};

export const updateGlobalState = (
  currentState: CommonState,
  credentialData: CredentialResponse,
  sectionMapping: Record<string, any>
): Partial<CommonState> => {
  return {
    user: {
      ...currentState.user,
      name: credentialData.username,
    },
    latest_page_info: {
      ...currentState.latest_page_info,
      page_link: credentialData.collab_page_url,
      section_mapping: sectionMapping,
    },
    credential_id: credentialData.id,
    role: credentialData.role,
  };
};

export const fetchCredentialsApi = async (
  pin: string
): Promise<CredentialResponse> => {
  const currentUrl = standardizeUrl(window.location.href);
  const credentialRequestUrl = new URL(
    BASE_URL + "/internal-user-credentials/"
  );

  credentialRequestUrl.searchParams.append("url", currentUrl);
  credentialRequestUrl.searchParams.append("pin", pin);

  const response = await fetch(credentialRequestUrl.toString());
  const sectionMapping = fetchSectionMapping();

  if (response.status === 200) {
    const data: CredentialResponse = await response.json();
    const currentState = useCommonState.getState();
    const updatedState = updateGlobalState(currentState, data, sectionMapping);
    useCommonState.setState((state) => ({
      ...state,
      ...updatedState,
    }));
    return data;
  } else {
    throw new Error("Invalid credentials");
  }
};
