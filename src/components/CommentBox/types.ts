import { v4 as uuidv4 } from "uuid";
import { User } from "../Common/types";
import { isMobile } from "../BottomToolbar/utils";

export enum MediaType {
  IMAGE = "image",
  FILE = "file",
  VIDEO = "video",
}

export enum ViewType {
  Desktop = "Desktop",
  Mobile = "Mobile",
}

export interface Media {
  id: string;
  commentId: string;
  type: MediaType;
  url: string;
  name?: string;
  is_uploading?: boolean;
}

export interface Thread {
  id: string;
  user: User;
  comment: string;
  media: Media[];
  timestamp: number;
  role?: string;
  marketer_initiated?: boolean;
  reviewed?: boolean;
}

export interface Comment {
  id: string;
  x: number;
  y: number;
  is_resolved: boolean;
  threads: Thread[];
  section_id: string;
  section_details?: SectionDetails;
  view_type: ViewType;
  user_id: string;
  credential_id: string;
  assignee_type: AssigneeType;
  role?: Role;
  device_type?: string;
  is_marketer_accessible?: boolean;
  is_published?: boolean;
}

export type AssigneeType = "DESIGNER" | "DEVELOPER" | "ADMIN";

export type Role = "DESIGNER" | "DEVELOPER" | "ADMIN" | "MARKETER" | "QA_AGENT";

export interface SectionDetails {
  section_height: number;
  section_width: number;
  x: number;
  y: number;
}

export interface SectionData {
  id: string;
  ranking: number;
}

export interface SectionMapping {
  [key: string]: SectionDetails;
}

export const createComment = (
  x: number,
  y: number,
  is_resolved: boolean = false,
  threads: Thread[] = [],
  section_id = "",
  view_type: ViewType = isMobile() ? ViewType.Mobile : ViewType.Desktop,
  credential_id: string = "",
  user_id: string = "",
  assignee_type: "DESIGNER"
): Comment => {
  return {
    id: uuidv4(),
    x,
    y,
    is_resolved,
    threads,
    section_id,
    view_type,
    credential_id,
    user_id,
    assignee_type,
  };
};

export interface QAComment {
  section_id: string;
  credential_id: string;

  id?: string;
  x?: number;
  y?: number;
  is_resolved?: boolean;
  threads?: Thread[];
  view_type?: ViewType;
  viewType?: ViewType; // Duplicate field in Python structure
  user_id?: string;
  assignee_type?: string;
  section_details?: SectionDetails;

  // Additional fields from Python structure
  device_type?: string;
  role?: string;
  is_marketer_accessible?: boolean;
  is_published?: boolean;
  page_link?: string;
  marketer_initiated?: boolean;
  created_at?: { $date: string } | string;
}
