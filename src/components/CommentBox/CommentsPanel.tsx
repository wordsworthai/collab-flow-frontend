import React, { useEffect, useState } from "react";
import CommentView from "./CommentView";
import useCommentState from "./commentState";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import useCommonState from "../Common/state";
import { changeCommentingIcon } from "./eventHandlers";
import Accordion from "../Common/Accordion";
import { SectionData } from "./types";

export const navigateToComment = (commentId: string) => {
  const shadowHost = document.querySelector("#shadowhost");

  if (shadowHost && shadowHost.shadowRoot) {
    const shadowRoot = shadowHost.shadowRoot;
    const commentIcon = shadowRoot.getElementById(`comment-icon-${commentId}`);

    if (commentIcon) {
      const svgPath = commentIcon.querySelector("path");

      if (svgPath) {
        svgPath.style.fill = "yellow";
        commentIcon.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => {
          svgPath.style.fill = "white";
        }, 2000);
      }
    } else {
      console.error(
        `Comment icon with id comment-icon-${commentId} not found.`
      );
    }
  } else {
    console.error("Shadow host or shadow root not found.");
  }
};

const CommentsPanel: React.FC = () => {
  const { comments, toggleCommenting } = useCommentState();
  const { isCommentsPanelCollapsed, setIsCommentsPanelCollapsed } =
    useCommonState();
  const [activeTab, setActiveTab] = React.useState<
    "All" | "Resolved" | "Unresolved"
  >("All");
  const [selectedDevice, setSelectedDevice] = React.useState<
    "All" | "desktop" | "mobile"
  >("All");

  const [selectedAssigneeType, setSelectedAssigneeType] = React.useState<
    "All" | "Designer" | "Developer" | "Admin"
  >("All");

  const [sections, setSections] = useState<SectionData[]>([]);
  useEffect(() => {
    const shopifySections = Array.from(
      document.querySelectorAll('[id^="shopify-section"]')
    ) as HTMLElement[];

    const sectionIdMapping = new Map<string, string>();

    shopifySections.forEach((section) => {
      const sandboxSectionId = section.id;

      // Match pattern: beginning--numbers__rest
      // Captures three groups:
      // 1. Everything before the numbers (shopify-section-template)
      // 2. The numbers themselves
      // 3. Everything after the double underscore
      const regex = /^(shopify-section-template--)\d+__(.*)/;
      const match = sandboxSectionId.match(regex);

      if (match) {
        const [_, prefix, sectionIdentifier] = match;
        const normalizedSectionId = `${prefix}${sectionIdentifier}`;
        sectionIdMapping.set(sandboxSectionId, normalizedSectionId);
      }
    });

    const sectionData: SectionData[] = shopifySections.map(
      (section, index) => ({
        id: sectionIdMapping.get(section.id),
        ranking: index + 1,
      })
    );
    setSections(sectionData);
  }, []);

  const handleTogglePanel = () => {
    setIsCommentsPanelCollapsed(!isCommentsPanelCollapsed);
    toggleCommenting(false);
    changeCommentingIcon(false);
  };

  const handleTabChange = (tab: "All" | "Resolved" | "Unresolved") => {
    setActiveTab(tab);
  };
  const handleDeviceTabChange = (device: "All" | "desktop" | "mobile") => {
    setSelectedDevice(device);
  };

  const handleAssigneeTypeChange = (
    assigneeType: "All" | "Designer" | "Developer" | "Admin"
  ) => {
    setSelectedAssigneeType(assigneeType);
  };

  const tabs = [
    { label: "All", value: "All" },
    { label: "Resolved", value: "Resolved" },
    { label: "Unresolved", value: "Unresolved" },
  ];
  const deviceTabs = [
    { label: "All", value: "All" },
    { label: "Desktop", value: "desktop" },
    { label: "Mobile", value: "mobile" },
  ];
  const assigneeTypeTabs = [
    { label: "All", value: "All" },
    { label: "Designer", value: "Designer" },
    { label: "Developer", value: "Developer" },
  ];

  const groupBySection = (commentsList: any) => {
    return commentsList.reduce((acc: any, comment: any) => {
      const sectionId = comment.section_id;
      if (!acc[sectionId]) {
        acc[sectionId] = {
          section_details: comment.section_details,
          comments: [],
        };
      }
      acc[sectionId].comments.push(comment);
      return acc;
    }, {});
  };

  const filteredComments = comments.filter((comment) => {
    const matchesTab =
      activeTab === "Resolved"
        ? comment.is_resolved
        : activeTab === "Unresolved"
        ? !comment.is_resolved
        : true;
    const matchesDevice =
      selectedDevice === "All" ||
      (selectedDevice === "desktop" && comment.view_type === "Desktop") ||
      (selectedDevice === "mobile" && comment.view_type === "Mobile");

    const matchesAssigneeType =
      selectedAssigneeType === "All" ||
      (selectedAssigneeType === "Designer" &&
        comment.assignee_type === "DESIGNER") ||
      (selectedAssigneeType === "Developer" &&
        comment.assignee_type === "DEVELOPER") ||
      (selectedAssigneeType === "Admin" && comment.assignee_type === "ADMIN");

    return matchesTab && matchesDevice && matchesAssigneeType;
  });

  // Filter comments based on the active tab
  const groupAndSortComments = (commentsList: any) => {
    const groupedComments = commentsList.reduce((acc: any, comment: any) => {
      const { section_id, section_details } = comment;
      if (!section_id || !section_details || section_details.y == null) {
        console.warn("Comment missing section_id or section_details:", comment);
        return acc;
      }
      if (!acc[section_id]) {
        acc[section_id] = { section_details, comments: [] };
      }
      acc[section_id].comments.push(comment);
      return acc;
    }, {});

    // Check if there are any sections with comments that don’t have a matching section ID in the `sections` array
    sections.forEach((section) => {
      if (!groupedComments[section.id]) {
        // console.warn(`No comments found for section ID: ${section.id}`);
        // pass
      }
    });

    // Sort sections by ranking based on the `sections` array and filter out sections with no comments
    const sortedSections = sections
      .filter((section) => groupedComments[section.id]) // Only include sections that have comments
      .map((section) => ({
        section_id: section.id,
        section_details: groupedComments[section.id].section_details,
        comments: groupedComments[section.id].comments,
      }));

    return sortedSections;
  };

  const sortedSections = groupAndSortComments(filteredComments);
  return (
    <div>
      {isCommentsPanelCollapsed && (
        <div className="collapse-button-outside" onClick={handleTogglePanel}>
          <FaChevronLeft size={20} />
        </div>
      )}

      <div
        className={`comments-panel ${
          isCommentsPanelCollapsed ? "collapsed" : ""
        }`}
      >
        {!isCommentsPanelCollapsed && (
          <>
            <div className="collapse-button-inside" onClick={handleTogglePanel}>
              <FaChevronRight size={20} />
            </div>

            {/* Render Tabs using Array Mapping */}
            <div className="comments-tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.value}
                  className={activeTab === tab.value ? "active-tab" : ""}
                  onClick={() =>
                    handleTabChange(
                      tab.value as "All" | "Resolved" | "Unresolved"
                    )
                  }
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="comments-tabs">
              {deviceTabs.map((tab) => (
                <button
                  key={tab.value}
                  className={selectedDevice === tab.value ? "active-tab" : ""}
                  onClick={() =>
                    handleDeviceTabChange(
                      tab.value as "All" | "desktop" | "mobile"
                    )
                  }
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="comments-tabs">
              {assigneeTypeTabs.map((tab) => (
                <button
                  key={tab.value}
                  className={
                    selectedAssigneeType === tab.value ? "active-tab" : ""
                  }
                  onClick={() =>
                    handleAssigneeTypeChange(
                      tab.value as "All" | "Designer" | "Developer" | "Admin"
                    )
                  }
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="comments-content">
              {sortedSections.length > 0 ? (
                sortedSections.map((section, index) => (
                  <Accordion
                    key={section.section_id}
                    title={section.section_id}
                  >
                    {section.comments.map((comment: any) => (
                      <div
                        key={comment.id}
                        id={`comment-item-${comment.id}`}
                        onClick={() => navigateToComment(comment.id)} // Navigate to comment on click
                      >
                        <CommentView comment={comment} />
                      </div>
                    ))}
                  </Accordion>
                ))
              ) : (
                <p>No comments available</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CommentsPanel;
