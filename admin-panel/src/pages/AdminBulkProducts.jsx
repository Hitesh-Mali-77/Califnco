import { useState } from "react";
import {
  collection,
  doc,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../services/firebase/firebaseConfig";

function AdminBulkProducts() {
  const [jsonData, setJsonData] = useState("");
  const [loading, setLoading] = useState(false);

  const handleBulkUpload = async () => {
    let products;

    try {
      products = JSON.parse(jsonData);
    } catch {
      alert("Invalid JSON format.");
      return;
    }

    if (!Array.isArray(products) || products.length === 0) {
      alert("Please enter a valid products array.");
      return;
    }

    if (products.length > 500) {
      alert("Maximum 500 products can be uploaded at once.");
      return;
    }

    const validProducts = products.every(
      (product) =>
        product.name?.trim() &&
        product.category?.trim() &&
        product.description?.trim() &&
        Number(product.customerPrice) > 0 &&
        Number(product.dealerPrice) > 0 &&
        Number(product.stock) >= 0 &&
        product.imageUrl?.trim(),
    );

    if (!validProducts) {
      alert("Some products have missing or invalid fields.");
      return;
    }

    try {
      setLoading(true);

      const batch = writeBatch(db);
      const productsRef = collection(db, "products");

      products.forEach((product) => {
        const newProductRef = doc(productsRef);

        batch.set(newProductRef, {
          name: product.name.trim(),
          category: product.category.trim(),
          description: product.description.trim(),
          customerPrice: Number(product.customerPrice),
          dealerPrice: Number(product.dealerPrice),
          stock: Number(product.stock),
          imageUrl: product.imageUrl.trim(),
          isActive: true,
          createdAt: serverTimestamp(),
        });
      });

      await batch.commit();

      alert(`${products.length} products uploaded successfully!`);
      setJsonData("");
    } catch (error) {
      console.error("Bulk Upload Error:", error);
      alert("Bulk upload failed. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Bulk Product Upload</h1>

      <p>Paste your products in JSON format below.</p>

      <textarea
        rows="18"
        style={{ width: "100%", padding: "12px" }}
        placeholder={`[
  {
    "name": "RO Water Purifier",
    "category": "Water Purifiers",
    "description": "7 Stage RO Water Purifier",
    "customerPrice": 12000,
    "dealerPrice": 9000,
    "stock": 20,
    "imageUrl": "https://example.com/image.jpg"
  }
]`}
        value={jsonData}
        onChange={(e) => setJsonData(e.target.value)}
      />

      <br />
      <br />

      <button
        onClick={handleBulkUpload}
        disabled={loading}
        style={{ padding: "12px 20px", cursor: "pointer" }}
      >
        {loading ? "Uploading..." : "Upload All Products"}
      </button>
    </div>
  );
}

export default AdminBulkProducts;
