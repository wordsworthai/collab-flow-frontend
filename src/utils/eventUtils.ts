export const updateSaveButtonState = (commentBox: HTMLElement) => {
    const commentText = (commentBox.querySelector(".comment-textarea") as HTMLTextAreaElement).value;
    const saveButton = commentBox.querySelector(".save-comment-button") as HTMLButtonElement;
    saveButton.innerHTML = commentText.trim() === "" ? '<svg>...</svg>' : '<svg>...</svg>';
  };
  
  export const stopPropagation = (event: Event) => {
    event.stopPropagation();
  };
  