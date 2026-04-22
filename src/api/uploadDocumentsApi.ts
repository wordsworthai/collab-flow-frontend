import { Media } from "../components/CommentBox/types";
import useCommentState from "../components/CommentBox/commentState";
import { BASE_URL } from "../utils/fetchUtils";

export const uploadMedia = async (file: File) => {
  return await uploadMediaToBackend(file);
};

const uploadMediaToBackend = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await fetch(`${BASE_URL}/documents/upload/`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data; // Assuming the backend returns the URL or other relevant data
  } catch (error) {
    console.error("Error uploading media:", error);
    throw error; // Re-throw the error to handle it in the calling function
  }
};

export const deleteMedia = async (
  commentId: string,
  threadId: string,
  media: Media
) => {
  useCommentState.getState().deleteMedia(commentId, threadId, media);
};

// Function to delete media from the backend
const deleteMediaFromBackend = async (mediaUrl: string) => {
  const formData = { media_url: mediaUrl };

  try {
    const response = await fetch(`${BASE_URL}/documents/delete/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("Error deleting media:", error);
    throw error; // Re-throw the error to handle it in the calling function
  }
};
