import { toggleCommentMode } from "../components/CommentBox/eventHandlers";

export const handleToolbarHideButton = (shadowRoot: ShadowRoot) => {
  setTimeout(() => {
    const hideButton = shadowRoot.getElementById("bottom-toolbar-hide-button");
    if (hideButton) {
      hideButton.addEventListener("click", () => {
        const toolbar = shadowRoot.getElementById(
          "editor-toolbar"
        ) as HTMLElement;
        if (toolbar) {
          toolbar.style.display = "none";
        }
      });
    } else {
      console.error("Hide button not found");
    }
  }, 100);
};

export const handleCommentButton = (shadowRoot: ShadowRoot) => {
  try {
    const commentButton = shadowRoot.getElementById("comment-button");
    if (commentButton) {
      commentButton.addEventListener("click", (event) => {
        try {
          event.stopPropagation();
          event.stopImmediatePropagation();
          toggleCommentMode(shadowRoot);
        } catch (error) {
          console.error("Error toggling comment mode:", error);
        }
      });
    } else {
      console.error("Comment button not found");
    }
  } catch (error) {
    console.error("Error during comment button setup:", error);
  }
};
