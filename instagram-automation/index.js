require("dotenv").config();

const axios = require("axios");

const ACCESS_TOKEN = process.env.IG_ACCESS_TOKEN;
const IG_USER_ID = process.env.IG_USER_ID;

async function testInstagramConnection() {
  try {
    const response = await axios.get(
      `https://graph.facebook.com/v24.0/${IG_USER_ID}`,
      {
        params: {
          fields: "id,username",
          access_token: ACCESS_TOKEN,
        },
      },
    );

    console.log("Instagram Connected Successfully!");
    console.log(response.data);
  } catch (error) {
    console.log(
      "Instagram Connection Failed:",
      error.response?.data || error.message,
    );
  }
}

testInstagramConnection();
