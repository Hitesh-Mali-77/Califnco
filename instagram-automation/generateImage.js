require("dotenv").config();
const axios = require("axios");
const fs = require("fs");

async function generateImage() {
  try {
    console.log("Generating AI product image...");

    const response = await axios.post(
      `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        prompt:
          "A premium modern white home water purifier displayed in a beautiful minimalist kitchen, clean fresh water concept, realistic professional product photography, elegant lighting, square Instagram composition, no text, no watermark",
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

    fs.writeFileSync(
      "generated-product.jpg",
      Buffer.from(imageBase64, "base64"),
    );

    console.log("AI Image Generated Successfully!");
  } catch (error) {
    console.log(
      "Image Generation Error:",
      error.response?.data || error.message,
    );
  }
}

generateImage();
