export interface User {
  name: string;
  email: string;
}

export interface BrandTask {
  id: string;
  brand_name: string;
  brand_user: string;
  task_id: string;
  pin: string;
}

export interface PageInfo {
  id: string;
  task_id: string;
  page_link: string;
  created_at: string;
  version_no: number;
  section_mapping: Record<string, any>;
}

export interface CommonState {
  user: User;
  brand_task: BrandTask;
  latest_page_info: PageInfo;
  task_id: string;
  role: string;
  credential_id: string;
  set: (newState: Partial<CommonState>) => void;
  isCommentsPanelCollapsed: boolean;
  setIsCommentsPanelCollapsed: (collapsed: boolean) => void;
}

export interface CredentialResponse {
  username: string;
  collab_page_url: string;
  id: string;
  role: string;
}

export interface marketerCredentials {
  id: number;
  landing_page_id: number;
  username: string;
  pin: string;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SectionData {
  id: string;
  ranking: number;
}

export interface InitializeAppData {
  landingPageData: {
    created_at: string;
    id: number;
    latest_version: {
      uuid: string;
      preview_url: string;
      created_at: string;
    };
    live_page: {
      uuid: string;
      url: string;
    };
    name: string;
    sandbox_url: string;
    status: string;
    status_display: string;
    version_count: number;
  };
  credentials: marketerCredentials;
  role: string;
  viewType: string;
  zoom: number;
}

export interface InitializeAppMessage {
  type: "initializeApp";
  data: InitializeAppData;
}
