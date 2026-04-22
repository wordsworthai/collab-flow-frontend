import { SectionMapping, Role } from "../CommentBox/types";

export interface User {
  name: string;
  email?: string;
  role?: Role;
}

export interface BrandTask {
  id: string;
  brand_name: string;
  brand_user: string;
  task_id: string;
  pin: string;
}

export interface TaskLandingPage {
  id: string;
  task_id: string;
  page_link: string;
  created_at: string;
  version_no: number;
  section_mapping: SectionMapping;
}
