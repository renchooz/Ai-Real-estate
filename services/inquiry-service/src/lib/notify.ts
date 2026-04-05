import axios from "axios";
import { config } from "../config";

export async function sendInquiryEmail(toEmail: string, subject: string, body: string): Promise<void> {
  try {
    await axios.post(
      `${config.notificationServiceUrl}/notify`,
      { to: toEmail, subject, body, channel: "email" },
      { timeout: 3000 }
    );
  } catch (e) {
    console.warn("notification failed:", (e as Error).message);
  }
}
