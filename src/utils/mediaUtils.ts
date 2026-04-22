import { Media, MediaType } from "../components/CommentBox/types";
import { v4 as uuidv4 } from "uuid";

export const createMedia = (
  commentId: string,
  type: MediaType,
  url: string,
  name?: string
): Media => {
  return { commentId, id: uuidv4(), type, url, name };
};
export const imageTypes = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/bmp",
  "image/webp",
  "image/tiff",
];
export const videoTypes = [
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/x-msvideo",
  "video/quicktime",
  "video/x-flv",
  "video/avi",
];
export const fontTypes = [
  "font/woff",
  "font/woff2",
  "application/font-woff",
  "application/font-woff2",
  "font/ttf",
  "font/otf",
  "application/x-font-ttf",
  "application/x-font-otf",
  "font/eot",
  "font/svg",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // docx
  "application/vnd.ms-excel", // xls
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // xlsx
  "application/vnd.ms-powerpoint", // ppt
  "application/vnd.openxmlformats-officedocument.presentationml.presentation", // pptx
];
