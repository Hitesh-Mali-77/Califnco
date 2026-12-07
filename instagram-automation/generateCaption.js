require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function generateCaption() {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
        Create an attractive Instagram product caption for Califnco,
        a water purifier brand.

        Include:
        1. Engaging caption
        2. Relevant emojis
        3. 8 to 10 relevant hashtags

        Return only the caption and hashtags.
      `,
    });

    console.log("AI Generated Caption:\n");
    console.log(response.text);
  } catch (error) {
    console.log("Gemini Error:", error.message);
  }
}

generateCaption();
