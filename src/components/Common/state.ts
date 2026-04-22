import { create } from "zustand";
import { User, BrandTask, TaskLandingPage } from "./types";

export interface CommonState {
  user: User;
  brand_task: BrandTask;
  latest_page_info: TaskLandingPage;
  task_id: string;
  isCommentsPanelCollapsed: boolean;
  role: string;
  credential_id: string;
  set: (newState: Partial<CommonState>) => void;
  setIsCommentsPanelCollapsed: (collapsed: boolean) => void;
}

const useCommonState = create<CommonState>((set: any) => ({
  user: { name: "User", email: "" },
  brand_task: { id: "", brand_name: "", brand_user: "", task_id: "", pin: "" },
  latest_page_info: {
    id: "",
    task_id: "",
    page_link: "",
    created_at: "",
    version_no: 0,
    section_mapping: {},
  },
  task_id: "",
  role: "",
  credential_id: "",
  set: (newState) => set((state: CommonState) => ({ ...state, ...newState })),
  isCommentsPanelCollapsed: true,
  setIsCommentsPanelCollapsed: (collapsed) =>
    set({ isCommentsPanelCollapsed: collapsed }),
}));

export default useCommonState;
