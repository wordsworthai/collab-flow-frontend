import React, { useEffect, useState } from "react";
import {
  FaChevronUp,
  FaChevronDown,
  FaPencilRuler,
  FaLaptopCode,
  FaDesktop,
  FaMobile,
} from "react-icons/fa";
import useCommentState from "../CommentBox/commentState";
import useCommonState from "../Common/state";
import UserIcon from "../Common/UserIcon";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { BsExclamationLg } from "react-icons/bs";
import { FaCheck } from "react-icons/fa6";
import { toggleCommentMode } from "../CommentBox/eventHandlers";
import { initializeToolbarDrag } from "./utils";

const allFilterOptions = [
  { label: "All Comments", value: "all", icon: <IoEyeOutline /> },
  { label: "Resolved Only", value: "resolved_only", icon: <FaCheck /> },
  {
    label: "Unresolved Only",
    value: "unresolved_only",
    icon: <BsExclamationLg />,
  },
  {
    label: "Designer | Desktop",
    value: "designer_desktop",
    icon: (
      <div className="flex gap-2">
        <FaPencilRuler />
        <FaDesktop />
      </div>
    ),
  },
  {
    label: "Designer | Mobile",
    value: "designer_mobile",
    icon: (
      <div className="flex gap-2">
        <FaPencilRuler />
        <FaMobile />
      </div>
    ),
  },
  {
    label: "Developer | Desktop",
    value: "developer_desktop",
    icon: (
      <div className="flex gap-2">
        <FaLaptopCode />
        <FaDesktop />
      </div>
    ),
  },
  {
    label: "Developer | Mobile",
    value: "developer_mobile",
    icon: (
      <div className="flex gap-2">
        <FaLaptopCode />
        <FaMobile />
      </div>
    ),
  },
  { label: "Hide All", value: "hide_all", icon: <IoEyeOffOutline /> },
];

const marketerFilterOptions = [
  { label: "All Comments", value: "all", icon: <IoEyeOutline /> },
  { label: "Resolved Only", value: "resolved_only", icon: <FaCheck /> },
  {
    label: "Unresolved Only",
    value: "unresolved_only",
    icon: <BsExclamationLg />,
  },
  { label: "Hide All", value: "hide_all", icon: <IoEyeOffOutline /> },
];

interface BottomToolbarProps {
  shadowRoot: ShadowRoot;
}

export const BottomToolbar: React.FC<BottomToolbarProps> = ({ shadowRoot }) => {
  const [showFilterOptions, setShowFilterOptions] = useState(false);
  const { filter, filterComments } = useCommentState();
  const { user, role } = useCommonState();

  // Get the appropriate filter options based on role
  const filterOptions =
    role === "MARKETER" ? marketerFilterOptions : allFilterOptions;

  // subject to change
  let canComment = true;

  const handleFilterChange = (filter: string) => {
    setShowFilterOptions(false);
    filterComments(filter);
  };

  const commentingToggler = (event: React.MouseEvent<HTMLButtonElement>) => {
    try {
      event.stopPropagation();
      (event.nativeEvent as Event).stopImmediatePropagation();
      toggleCommentMode(shadowRoot);
    } catch (error) {
      console.error("Error toggling comment mode:", error);
    }
  };

  useEffect(() => {
    initializeToolbarDrag(shadowRoot);
  }, []);

  return (
    <div id="editor-toolbar" className="bottom-toolbar">
      <div className="user-container">
        <UserIcon name={user.name} role={role} />
        {<div className="user-name">{user.name.replace(/\s+/g, "")}</div>}
      </div>
      <div className="divider"></div>
      <div className="tool-container">
        <button
          className="comment-button"
          id="comment-button"
          disabled={!canComment}
          onClick={commentingToggler}
        >
          <svg
            className="comment-icon active"
            id="comment-icon"
            viewBox="0 0 28 28"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
            <g
              id="SVGRepo_tracerCarrier"
              strokeLinecap="round"
              strokeLinejoin="round"
            ></g>
            <g id="SVGRepo_iconCarrier">
              <path
                d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 14.663 3.04094 17.0829 4.73812 18.875L2.72681 21.1705C2.44361 21.4937 2.67314 22 3.10288 22H12Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="currentColor"
              ></path>
            </g>
          </svg>
        </button>
        <div className="filter-container">
          {showFilterOptions && (
            <div className="filter-options">
              <ul>
                {filterOptions.map((option) => (
                  <li
                    key={option.value}
                    onClick={() => handleFilterChange(option.value)}
                    className={filter === option.value ? "selected-filter" : ""}
                  >
                    {option.icon}
                    <div className="name">{option.label}</div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button
            className="filter-button"
            id="filter-button"
            onClick={() => setShowFilterOptions(!showFilterOptions)}
          >
            {showFilterOptions ? <FaChevronDown /> : <FaChevronUp />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BottomToolbar;
