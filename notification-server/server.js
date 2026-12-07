const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Califnco Notification Server is running!");
});

app.post("/send-notification", async (req, res) => {
  try {
    const { pushToken, title, message, data } = req.body;

    if (!pushToken) {
      return res.status(400).json({
        success: false,
        message: "Push token is required",
      });
    }

    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: pushToken,
        sound: "default",
        title: title || "Califnco",
        body: message || "You have a new update!",
        data: data || {},
      }),
    });

    const result = await response.json();

    const ticket = result.data;

    if (!response.ok || ticket?.status !== "ok") {
      return res.status(400).json({
        success: false,
        result,
      });
    }

    res.json({
      success: true,
      result,
    });
  } catch (error) {
    console.log("Notification Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Notification Server running on port ${PORT}`);
});
