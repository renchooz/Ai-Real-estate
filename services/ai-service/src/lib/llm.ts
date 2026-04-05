import axios from "axios";
import { config } from "../config";

export async function completeChat(userMessage: string, context?: string): Promise<string> {
  if (config.openaiApiKey) {
    try {
      const { data } = await axios.post(
        "https://api.openai.com/v1/chat/completions",
        {
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are a helpful real estate assistant for a property platform in India. " +
                "Help users find homes, explain filters (BHK, budget in INR/lakhs, city), and be concise. " +
                (context ? `\nContext: ${context}` : ""),
            },
            { role: "user", content: userMessage },
          ],
          max_tokens: 500,
        },
        {
          headers: {
            Authorization: `Bearer ${config.openaiApiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 30000,
        }
      );
      const text = data.choices?.[0]?.message?.content;
      if (text) return text;
    } catch (e) {
      console.warn("OpenAI error, using mock:", (e as Error).message);
    }
  }
  return mockReply(userMessage);
}

function mockReply(msg: string): string {
  const lower = msg.toLowerCase();
  if (lower.includes("2bhk") || lower.includes("2 bhk")) {
    return (
      "For a 2BHK, use the search filters: set bedrooms to 2 and choose your city (e.g. Mumbai). " +
      "You can also set a max budget in the search bar on the home page. " +
      "If you tell me your preferred city and budget in lakhs, I can suggest what to look for next."
    );
  }
  if (lower.includes("mumbai")) {
    return (
      "Mumbai has many localities at different price points. " +
      "Try filtering by Mumbai in the city field, then narrow by budget and listing type (sale/rent)."
    );
  }
  return (
    "I can help you search properties, compare rent vs sale listings, and plan a site visit. " +
    "Try asking: 'Find 2BHK under 50 lakhs in Mumbai' — then use the search page filters to match those criteria."
  );
}
