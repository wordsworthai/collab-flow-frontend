import React, { useState } from "react";
import { FaImage, FaUpload, FaLink, FaArrowCircleUp } from "react-icons/fa";
import { FiUpload, FiLink2 } from "react-icons/fi";
import { MdAddPhotoAlternate } from "react-icons/md";

// import { IoIosSend } from "react-icons/io";

const PanelCommentBox: React.FC = () => {
  const [comment, setComment] = useState("");

  const handleCommentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setComment(e.target.value);
  };

  const handleSend = () => {
    setComment(""); // Clear the input after submission
  };

  return (
    <div style={styles.container}>
      <div style={styles.iconContainer}>
        <div style={styles.leftIconContainer}>
          {" "}
          <MdAddPhotoAlternate style={styles.icon} />
          <FiUpload style={styles.icon} />
          <FiLink2 style={styles.icon} />
        </div>

        <FaLink style={styles.icon} />
        <img
          src="static/add_photo_alternate.svg"
          style={styles.icon}
          alt="add-photo"
        />
        <button onClick={handleSend} style={styles.sendButton}>
          <FaArrowCircleUp />
        </button>
      </div>
      <input
        type="text"
        value={comment}
        onChange={handleCommentChange}
        placeholder="Add a comment"
        style={styles.input}
      />
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#FFFFFF1A",
    padding: "10px",

    maxWidth: "400px",
  },
  iconContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: "10px",
    marginRight: "10px",
  },
  leftIconContainer: {
    display: "flex",
    flexDirection: "row",
    gap: "20px",
  },
  icon: {
    color: "#9e9e9e",
    fontSize: "18px",
    cursor: "pointer",
  },
  input: {
    flex: 1,
    backgroundColor: "#150024",
    color: "#ffffff",
    border: "none",
    borderRadius: "5px",
    padding: "8px",
    fontSize: "14px",
  },
  sendButton: {
    backgroundColor: "transparent",
    border: "none",
    cursor: "pointer",
    color: "#9e9e9e",
    fontSize: "20px",
  },
};

export default PanelCommentBox;
