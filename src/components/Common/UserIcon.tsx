import React from "react";
import {
  FaPencilRuler,
  FaLaptopCode,
  FaUserTie,
  FaCrown,
  FaUser,
  FaRobot,
} from "react-icons/fa";

interface UserIconProps {
  name: string;
  email?: string;
  role?: string;
}

const UserIcon: React.FC<UserIconProps> = ({ name, role }) => {
  const isNormalUser = name.length !== 0 && !name.includes("Wordsworth AI");
  const className = isNormalUser ? "user-icon default" : "user-icon custom";

  const getRoleIcon = () => {
    switch (role?.toUpperCase()) {
      case "DESIGNER":
        return <FaPencilRuler />;
      case "DEVELOPER":
        return <FaLaptopCode />;
      case "ADMIN":
        return <FaUserTie />;
      case "MARKETER":
        return <FaCrown />;
      case "QA_AGENT":
        return <FaRobot />;
      default:
        return <FaUser />;
    }
  };

  return (
    <div>
      {isNormalUser ? (
        <div className={className}>{getRoleIcon()}</div>
      ) : (
        <div className="toolbar-header">
          <div className="wwai-logo">
            <img
              src={
                "https://curation-frontend-wwai.s3.ap-south-1.amazonaws.com/common_media/_wwai_logo.svg"
              }
              alt="WWAI Logo"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default UserIcon;
