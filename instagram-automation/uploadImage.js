require("dotenv").config();

const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function uploadImage() {
  try {
    const result = await cloudinary.uploader.upload("generated-product.jpg", {
      folder: "califnco-instagram",
    });

    console.log("Image Uploaded Successfully!");
    console.log("Image URL:", result.secure_url);
  } catch (error) {
    console.log("Cloudinary Upload Error:", error.message);
  }
}

uploadImage();
