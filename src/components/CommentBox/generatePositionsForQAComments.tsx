import { v4 as uuidv4 } from "uuid";
import { Comment, ViewType, AssigneeType, Role } from "./types";
import { QAComment } from "./types";
import {
  fetchSandboxSectionIdToHtmlBundleSectionIdMapping,
  fetchHtmlToSandboxMapping,
} from "../BottomToolbar/utils";

/**
 * Generates positions for QA comments around the center of their respective sections
 * Preserves any existing data in the QA comments and only generates values for missing fields
 */

export const generatePositionsForQAComments = (
  qaComments: QAComment[],
  centerSpread: number = 0.2
): Comment[] => {
  return qaComments.map((qaComment) => {
    const sectionId = qaComment.section_id;
    const sandboxToHtmlMapping =
      fetchSandboxSectionIdToHtmlBundleSectionIdMapping();
    const htmlToSandboxMapping =
      fetchHtmlToSandboxMapping(sandboxToHtmlMapping);

    let sandboxSectionId = htmlToSandboxMapping.get(sectionId);
    const domSection = document.getElementById(sandboxSectionId);

    let x = qaComment.x ?? 0;
    let y = qaComment.y ?? 0;
    let sectionDetails = qaComment.section_details ?? {
      section_width: 100,
      section_height: 100,
      x: 0,
      y: 0,
    };

    if (x === 0 && y === 0 && domSection) {
      const rect = domSection.getBoundingClientRect();
      sectionDetails = {
        section_width: rect.width,
        section_height: rect.height,
        x: rect.left + window.scrollX,
        y: rect.top + window.scrollY,
      };

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      // Generate random offset from center (Math.random() * 2 - 1 gives range of -1 to 1)
      const xOffset = (Math.random() * 2 - 1) * centerSpread * rect.width;
      const yOffset = (Math.random() * 2 - 1) * centerSpread * rect.height;

      // Calculate final position constrained to section boundaries
      x = Math.max(10, Math.min(rect.width - 10, centerX + xOffset));
      y = Math.max(10, Math.min(rect.height - 10, centerY + yOffset));
    }

    const commentId = qaComment.id ?? uuidv4();
    const threads = qaComment.threads ?? [];

    const viewType =
      qaComment.view_type ??
      qaComment.viewType ??
      (qaComment.device_type === "mobile" ? ViewType.Mobile : ViewType.Desktop);

    let assigneeType: AssigneeType = "DEVELOPER";
    if (qaComment.assignee_type) {
      if (
        ["DESIGNER", "DEVELOPER", "ADMIN"].includes(
          qaComment.assignee_type as string
        )
      ) {
        assigneeType = qaComment.assignee_type as AssigneeType;
      }
    }

    let role: Role | undefined;
    if (qaComment.role && typeof qaComment.role === "string") {
      role = qaComment.role as Role;
    }
    return {
      id: commentId,
      x,
      y,
      section_id: sectionId,
      is_resolved: qaComment.is_resolved ?? false,
      threads,
      view_type: viewType,
      credential_id: qaComment.credential_id,
      user_id: qaComment.user_id ?? uuidv4(),
      assignee_type: assigneeType,
      section_details: sectionDetails,
      role,
      device_type: qaComment.device_type,
      is_marketer_accessible: qaComment.is_marketer_accessible ?? false,
      is_published: qaComment.is_published ?? false,
      page_link: qaComment.page_link,
    };
  });
};
