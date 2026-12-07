require("dotenv").config();
const axios = require("axios");

const IG_USER_ID = process.env.IG_USER_ID;
const ACCESS_TOKEN = process.env.IG_ACCESS_TOKEN;

const IMAGE_URL =
  "https://res.cloudinary.com/dxaws1ai0/image/upload/v1796579322/51UcK9EHlNL._AC_UF1000_1000_QL80__ljfd0r.jpg";

const CAPTION = `
Discover quality water purification with Califnco!

Pure water, better living. 💧

#Califnco #WaterPurifier #PureWater #HealthyLiving
`;

async function publishPost() {
  try {
    // Step 1: Create media container
    const media = await axios.post(
      `https://graph.facebook.com/v24.0/${IG_USER_ID}/media`,
      {
        image_url: IMAGE_URL,
        caption: CAPTION,
        access_token: ACCESS_TOKEN,
      },
    );

    console.log("Media container created:", media.data.id);
    // Step 2: Publish media
    const publish = await axios.post(
      `https://graph.facebook.com/v24.0/${IG_USER_ID}/media_publish`,
      {
        creation_id: media.data.id,
        access_token: ACCESS_TOKEN,
      },
    );

    console.log("Instagram Post Published:", publish.data.id);
  } catch (error) {
    console.log("Error:", error.response?.data || error.message);
  }
}

publishPost();
