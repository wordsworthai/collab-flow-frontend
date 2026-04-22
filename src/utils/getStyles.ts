import normalize from "../styles/normalize.css";
import styles from "../styles/index.css";
import bottomToolBar from "../styles/BottomToolbar.css";
import textThread from "../styles/TextThread.css";
import userIconStyle from "../styles/UserIcon.css";
import removeButtonStyle from "../styles/RemoveButton.css";
import headerStyles from "../styles/Header.css";
import pinStyles from "../styles/PinModal.css";
import threadInputStyle from "../styles/ThreadInput.css";
import commentsPanelStyle from "../styles/CommentsPanel.css";

export const getCombinedStyles = (): string => {
  return `
    ${normalize}
    ${styles}
    ${bottomToolBar}
    ${textThread}
    ${userIconStyle}
    ${removeButtonStyle}
    ${headerStyles}
    ${threadInputStyle}
    ${commentsPanelStyle}
    ${pinStyles}
  `;
};
