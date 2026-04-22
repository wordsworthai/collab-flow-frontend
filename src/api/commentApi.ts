import useCommentState from "../components/CommentBox/commentState";
import {
  Comment,
  SectionDetails,
  ViewType,
} from "../components/CommentBox/types";
import { BASE_URL } from "../utils/fetchUtils";
import useCommonState from "../components/Common/state";
import { isMobile } from "../components/BottomToolbar/utils";
import {
  adjustCommentCoordinates,
  computeSectionDetails,
} from "../utils/commentUtils";

const createCommentRequestObject = (comment: Comment) => {
  const commonState = useCommonState.getState();
  const sectionDetails = computeSectionDetails(
    comment.section_id
  ) as SectionDetails;
  const adjustedCoordinates = adjustCommentCoordinates(comment, sectionDetails);
  const deviceType = isMobile() ? ViewType.Mobile : ViewType.Desktop;
  const updatedComment = {
    ...comment,
    page_link: commonState.latest_page_info.page_link,
    view_details: {
      viewHeight: window.innerHeight,
      viewWidth: window.innerWidth,
    },
    section_details: sectionDetails,
    x: adjustedCoordinates.x,
    y: adjustedCoordinates.y,
    device_type: deviceType,
    credential_id: commonState.credential_id,
    user_id: localStorage.getItem("wwaiCollabUserId"),
    role: commonState.role,
    marketer_initiated: commonState.role == "MARKETER" ? true : false,
  };
  return updatedComment;
};

// Function to save the comment to the backend
export const saveCommentToBackend = async (comment: Comment) => {
  try {
    let updatedComment = createCommentRequestObject(comment);
    const response = await fetch(`${BASE_URL}/comments/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedComment),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: Comment = await response.json();

    useCommentState.setState((state) => ({
      comments: [...state.comments, data],
    }));

    return data;
  } catch (error) {
    console.error("Error saving comment:", error);
    throw error; // Re-throw the error to handle it in the calling function
  }
};

export const fetchCommentsFromBackend = async (
  pageUrl: string,
  role: string,
  deviceType: string = ""
) => {
  try {
    let requestUrl = `${BASE_URL}/comments/?page_url=${encodeURIComponent(
      pageUrl
    )}&role=${role}`;

    if (deviceType != "") {
      requestUrl = `${requestUrl}&device_type=${deviceType}`;
    }

    const response = await fetch(requestUrl);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();

    return data;
  } catch (error) {
    console.error("Error fetching comments:", error);
    throw error;
  }
};

export const updateCommentToBackend = async (comment: Comment) => {
  try {
    const { id: commentId } = comment;
    const updatedComment = {
      ...comment,
      updated_at: new Date().toISOString(), // Add updated_at field
    };

    const response = await fetch(`${BASE_URL}/comments/${commentId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updatedComment),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: Comment = await response.json();

    useCommentState.setState((state) => {
      const existingCommentIndex = state.comments.findIndex(
        (comment) => comment.id === data.id
      );

      if (existingCommentIndex !== -1) {
        // Update existing comment
        const updatedComments = [...state.comments];
        updatedComments[existingCommentIndex] = data;
        return { comments: updatedComments };
      } else {
        // Add new comment (this case shouldn't normally happen with updates)
        return { comments: [...state.comments, data] };
      }
    });

    return data;
  } catch (error) {
    console.error("Error updating comment:", error);
    throw error; // Re-throw the error to handle it in the calling function
  }
};

export const deleteComment = async (commentId: string) => {
  try {
    const response = await fetch(`${BASE_URL}/comments/${commentId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Assuming no data is returned from the DELETE request
    useCommentState.setState((state) => {
      // Filter out the deleted comment by its ID
      const updatedComments = state.comments.filter(
        (comment) => comment.id !== commentId
      );
      return { comments: updatedComments };
    });

    return commentId; // Return the deleted comment ID for further handling, if needed
  } catch (error) {
    console.error("Error deleting comment:", error);
    throw error; // Re-throw the error to handle it in the calling function
  }
};
