require("dotenv").config();

const axios = require("axios");
const fs = require("fs");
const cloudinary = require("cloudinary").v2;
const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const IG_USER_ID = process.env.IG_USER_ID;
const ACCESS_TOKEN = process.env.IG_ACCESS_TOKEN;

async function generateCaption() {
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: `
      Create a unique Instagram marketing caption for Califnco,
      a home water purifier brand.

      Include an engaging caption, emojis and 8-10 relevant hashtags.
      Avoid fake product claims.
      Return only caption and hashtags.
    `,
  });

  return response.text.trim();
}

async function generateImage() {
  const response = await axios.post(
    `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
    {
      prompt:
        "Premium modern white home water purifier in an elegant minimalist kitchen, clean water concept, realistic professional commercial product photography, beautiful lighting, square Instagram composition, no text, no watermark",
      steps: 4,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
    },
  );

  const imageBase64 = response.data.result.image;

  fs.writeFileSync("generated-product.jpg", Buffer.from(imageBase64, "base64"));
}

async function uploadImage() {
  const result = await cloudinary.uploader.upload("generated-product.jpg", {
    folder: "califnco-instagram",
  });

  return result.secure_url;
}

async function publishInstagramPost(imageUrl, caption) {
  const media = await axios.post(
    `https://graph.facebook.com/v24.0/${IG_USER_ID}/media`,
    {
      image_url: imageUrl,
      caption,
      access_token: ACCESS_TOKEN,
    },
  );

  const creationId = media.data.id;

  // Wait until Instagram finishes processing the image
  let status = "";

  for (let i = 0; i < 10; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5000));

    const result = await axios.get(
      `https://graph.facebook.com/v24.0/${creationId}`,
      {
        params: {
          fields: "status_code",
          access_token: ACCESS_TOKEN,
        },
      },
    );

    status = result.data.status_code;

    if (status === "FINISHED") break;
    if (status === "ERROR")
      throw new Error("Instagram image processing failed");
  }

  if (status !== "FINISHED") {
    throw new Error("Instagram image processing timed out");
  }

  const published = await axios.post(
    `https://graph.facebook.com/v24.0/${IG_USER_ID}/media_publish`,
    {
      creation_id: creationId,
      access_token: ACCESS_TOKEN,
    },
  );

  return published.data.id;
}

async function dailyPost() {
  try {
    console.log("1. Generating AI caption...");
    const caption = await generateCaption();

    console.log("2. Generating AI image...");
    await generateImage();

    console.log("3. Uploading image to Cloudinary...");
    const imageUrl = await uploadImage();

    console.log("4. Publishing on Instagram...");
    const postId = await publishInstagramPost(imageUrl, caption);

    // console.log("4. Dry Run Successful!");
    // console.log("Generated Caption:", caption);
    // console.log("Uploaded Image URL:", imageUrl);
    // console.log("Instagram publishing skipped for testing.");
    // return;

    console.log("Instagram Post Published Successfully!");
    console.log("Post ID:", postId);
    console.log("Caption:", caption);
  } catch (error) {
    console.log(
      "Daily Automation Error:",
      error.response?.data || error.message,
    );
  }
}

dailyPost();
