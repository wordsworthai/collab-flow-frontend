import React, { useState } from "react";
import { Thread, Media, MediaType } from "../CommentBox/types";
import UserIcon from "../Common/UserIcon";
import MediaItem from "../Media/MediaItem";
import { FaPenToSquare } from "react-icons/fa6";
import MediaCount from "../Media/MediaCount";
import { MdDelete } from "react-icons/md";

interface TextThreadProps {
  thread: Thread;
  onEdit?: (threadId: string) => void;
  onDelete?: (threadId: string) => void;
  canDelete?: boolean;
  canEdit?: boolean;
}

const TextThread: React.FC<TextThreadProps> = ({
  thread,
  onEdit,
  onDelete,
  canEdit = false,
  canDelete = false,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(true);

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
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
            {mediaItems.map((mediaItem) => (
              <MediaItem
                key={mediaItem.id}
                id={mediaItem.id}
                type={mediaItem.type}
                url={mediaItem.url}
                name={mediaItem.name}
              />
            ))}
          </div>
        </div>
      )
    );
  };

  const images = thread.media.filter((media) => media.type === "image");
  const files = thread.media.filter((media) => media.type === "file");
  const videos = thread.media.filter((media) => media.type === "video");

  return (
    <div className="text-thread">
      <div className="thread">
        <div className="content-container">
          <UserIcon name={thread.user.name} role={thread.role} />
          <div className="content-details" onClick={toggleCollapse}>
            <div className="thread-details">
              <div className="thread-content">{thread.comment}</div>
              <div className="tools-container">
                {canEdit && onEdit && (
                  <FaPenToSquare
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(thread.id);
                    }}
                    className="edit-button"
                  />
                )}
                {canDelete && onDelete && (
                  <MdDelete
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(thread.id);
                    }}
                    className="delete-button"
                  />
                )}
              </div>
            </div>
            <div className="thread-media-info">
              {thread.media.length > 0 && isCollapsed && (
                <MediaCount
                  imageCount={images.length}
                  videoCount={videos.length}
                  fileCount={files.length}
                  onClick={toggleCollapse}
                />
              )}
            </div>
            {!isCollapsed && thread.media.length > 0 && (
              <div className="thread-media">
                {renderMediaGroup(images, MediaType.IMAGE, "Images", "images")}
                {renderMediaGroup(videos, MediaType.VIDEO, "Videos", "videos")}
                {renderMediaGroup(files, MediaType.FILE, "Files", "files")}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TextThread;
