import axios from "axios";
import { BASE_URL } from "./fetchUtils";
import { isMobile } from "../components/BottomToolbar/utils";

interface LogData {
  pin: string | null;
  role: string;
  username: string;
  userExists: boolean;
  userId: string;
  deviceType: "Mobile" | "Desktop";
  timestamp: number;
}

export const logCollabPageOpenEvent = async (
  pin: string,
  role: string,
  username: string,
  userExists: boolean,
  userId: string
) => {
  const deviceType = isMobile() ? "Mobile" : "Desktop";
  const timestamp = Date.now();

  const logData: LogData = {
    pin,
    role,
    username,
    userExists,
    userId,
    deviceType,
    timestamp,
  };

  try {
    const response = await axios.post(
      `${BASE_URL}/analytics/storeCollabPageOpenEvent`,
      logData
    );

    console.log("Analytics logged successfully:", response.data);
  } catch (error) {
    console.error("Error logging analytics:", error);
  }
};
