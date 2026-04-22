import React, { useState, useEffect } from "react";
import { Media, MediaType, Thread } from "../CommentBox/types";
import { FaFileUpload, FaImage, FaVideo } from "react-icons/fa";
import { v4 as uuidv4 } from "uuid";
import MediaItem from "../Media/MediaItem";
import { imageTypes, fontTypes, videoTypes } from "../../utils/mediaUtils";
import { IoSendSharp } from "react-icons/io5";
import UserIcon from "../Common/UserIcon";
import { uploadMedia } from "../../api/uploadDocumentsApi";
import Loader from "../Common/Loader";
import useCommonState from "../Common/state";

interface ThreadInputProps {
  thread: Thread;
  handleAddMedia: (threadId: string, media: Media) => void;
  handleRemoveMedia: (threadId: string, mediaId: string) => void;
  onSaveComment: (
    threadId: string,
    comment: string,
    media: Media[],
    assignee_type: AssigneeType | null,
    is_marketer_accessible: boolean,
    is_published: boolean
  ) => void;
  handleCommentChange: (threadId: string, comment: string) => void;
  isExistingComment?: boolean;
}

const MAX_FILE_SIZE_MB = 25;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

enum AssigneeType {
  Designer = "DESIGNER",
  Developer = "DEVELOPER",
  Admin = "ADMIN",
}

const ThreadInput: React.FC<ThreadInputProps> = ({
  thread,
  onSaveComment,
  handleAddMedia,
  handleRemoveMedia,
  handleCommentChange,
  isExistingComment,
}) => {
  const [comment, setComment] = useState(thread.comment);
  const [selectedAssigneeType, setSelectedAssigneeType] =
    useState<AssigneeType | null>(null);

  useEffect(() => {
    setComment(thread.comment);
  }, [thread]);

  const onCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.stopPropagation();
    const newValue = e.target.value;
    setComment(newValue);
    handleCommentChange(thread.id, newValue);
  };

  useEffect(() => {
    setComment(thread.comment);
  }, [thread.id]);

  const handleAssigneeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelectedAssigneeType(value ? (value as AssigneeType) : null);
  };

  const handleMediaRemove = (media: Media) => {
    handleRemoveMedia(thread.id, media.id);
  };

  const handleMediaUpload = (
    type: MediaType,
    accept: string[],
    mimeTypes: string[]
  ) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept.join(",");
    input.onchange = async (event) => {
      const file = (event.target as HTMLInputElement)?.files?.[0];
      if (file) {
        if (file.size > MAX_FILE_SIZE_BYTES) {
          alert(
            `File size should not exceed ${MAX_FILE_SIZE_MB}MB. Share the downloadable link instead.`
          );
          return;
        }

        if (!mimeTypes.includes(file.type)) {
          alert(
            `Invalid file type. Please upload a valid ${type.toLowerCase()}.`
          );
          return;
        }
        try {
          let newMedia: Media = {
            id: uuidv4(),
            commentId: thread.id,
            type,
            url: "",
            name: file.name,
            is_uploading: true,
          };
          handleAddMedia(thread.id, newMedia);
          await uploadMedia(file)
            .then((response) => {
              newMedia = {
                ...newMedia,
                is_uploading: false,
                url: response.url,
              };
              handleAddMedia(thread.id, newMedia);
            })
            .catch(() => {
              newMedia = { ...newMedia, is_uploading: false };
              handleAddMedia(thread.id, newMedia);
            });
        } catch (error) {
          alert("Failed to upload the file. Please try again.");
        }
      }
    };
    input.click();
  };

  const handleSaveCommentClick = () => {
    const event = new CustomEvent("save-comment", {
      detail: {
        eventTriggered: true,
      },
      bubbles: true,
      composed: true,
    });

    document.dispatchEvent(event);
    // If no assignee is selected, default to Admin
    const finalAssigneeType = selectedAssigneeType || AssigneeType.Admin;
    onSaveComment(
      thread.id,
      comment,
      thread.media,
      finalAssigneeType,
      marketerAccessible,
      false
    );
  };

  const renderMediaGroup = (
    mediaItems: Media[],
    type: MediaType,
    groupName: string,
    className: string
  ) => {
    return (
      mediaItems.length > 0 && (
        <div className={`media-group ${className}`}>
          <div className="media-group-divider"></div>
          <div className="media-group-header">{groupName}</div>
          <div className="media-group-content">
            {mediaItems.map((mediaItem) =>
              mediaItem.is_uploading ? (
                <div className="loader">
                  <Loader height={20} width={20} />
                </div>
              ) : (
                <MediaItem
                  key={mediaItem.id}
                  id={mediaItem.id}
                  type={mediaItem.type}
                  url={mediaItem.url}
                  name={mediaItem.name}
                  onRemove={() => handleMediaRemove(mediaItem)}
                  is_editable={true}
                />
              )
            )}
          </div>
        </div>
      )
    );
  };

  const isSaveDisabled =
    thread.media.filter((mediaItem) => mediaItem.is_uploading).length > 0;
  const images = thread.media.filter(
    (mediaItem) => mediaItem.type === MediaType.IMAGE
  );
  const files = thread.media.filter(
    (mediaItem) => mediaItem.type === MediaType.FILE
  );
  const videos = thread.media.filter(
    (mediaItem) => mediaItem.type === MediaType.VIDEO
  );

  const buttons = [
    {
      id: "upload-image-button",
      type: MediaType.IMAGE,
      accept: imageTypes,
      mimeTypes: imageTypes,
      Icon: FaImage,
    },
    {
      id: "upload-file-button",
      type: MediaType.FILE,
      accept: fontTypes,
      mimeTypes: fontTypes,
      Icon: FaFileUpload,
    },
    {
      id: "add-video-button",
      type: MediaType.VIDEO,
      accept: videoTypes,
      mimeTypes: videoTypes,
      Icon: FaVideo,
    },
  ];

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>,
    isSaveDisabled: boolean
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (comment.trim() && !isSaveDisabled) {
        handleSaveCommentClick();
      }
    }
  };

  const { role } = useCommonState();
  const canShowAssigneeDropdown = role == "MARKETER" || role == "ADMIN";
  const enableDropdown = canShowAssigneeDropdown && !isExistingComment;

  const enableMarketerAccessibility = role == "ADMIN" && !isExistingComment;
  const [marketerAccessible, setMarketerAccessible] = useState(false);

  return (
    <div className="thread-input-container">
      <UserIcon name={thread.user.name} email={thread.user.email} role={role} />
      <div className="thread-input-box">
        <textarea
          className="comment-textarea"
          placeholder="Add a comment"
          value={comment}
          onChange={onCommentChange}
          onKeyDown={(event) => handleKeyDown(event, isSaveDisabled)}
        />
        {enableDropdown && (
          <div className="assignee-selection">
            <label className="assignee-label">Assign to:</label>
            <select
              className="assignee-dropdown"
              value={selectedAssigneeType || ""}
              onChange={handleAssigneeChange}
            >
              <option value="">--</option>
              <option value={AssigneeType.Designer}>Designer</option>
              <option value={AssigneeType.Developer}>Developer</option>
            </select>
          </div>
        )}

        {enableMarketerAccessibility && (
          <div className="marketer-toggle-container">
            <label className="marketer-toggle-label">
              <span className="marketer-toggle-text">Show to Marketer</span>
              <input
                type="checkbox"
                checked={marketerAccessible}
                onChange={(e) => setMarketerAccessible(e.target.checked)}
                className="marketer-toggle-input"
              />
              <span className="marketer-toggle-slider"></span>
            </label>
          </div>
        )}

        <div className="thread-media-container">
          {renderMediaGroup(images, MediaType.IMAGE, "Images", "images")}
          {renderMediaGroup(videos, MediaType.VIDEO, "Videos", "videos")}
          {renderMediaGroup(files, MediaType.FILE, "Files", "files")}
        </div>
        <div className="bottom-tool-bar">
          <div className="thread-media-actions">
            {buttons.map((button) => (
              <button
                key={button.id}
                className="comment-toolbar-button"
                id={button.id}
                onClick={() =>
                  handleMediaUpload(
                    button.type,
                    button.accept,
                    button.mimeTypes
                  )
                }
              >
                <button.Icon />
              </button>
            ))}
          </div>
          <button
            className={
              comment.trim() && !isSaveDisabled
                ? "save-comment-button active"
                : "save-comment-button"
            }
            onClick={() =>
              comment.trim() && !isSaveDisabled && handleSaveCommentClick()
            }
          >
            <IoSendSharp />
            <span className="tooltip">{"Save"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ThreadInput;
