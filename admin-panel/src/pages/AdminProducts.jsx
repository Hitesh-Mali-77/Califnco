import { useEffect, useState } from "react";

import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
  updateDoc,
  doc,
  deleteDoc,
} from "firebase/firestore";

import { db } from "../services/firebase/firebaseConfig";

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [customerPrice, setCustomerPrice] = useState("");
  const [dealerPrice, setDealerPrice] = useState("");
  const [stock, setStock] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [editingProductId, setEditingProductId] = useState(null);

  const handleDeleteProduct = async (productId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await deleteDoc(doc(db, "products", productId));

      setProducts((prevProducts) =>
        prevProducts.filter((product) => product.id !== productId),
      );

      alert("Product deleted successfully!");
    } catch (error) {
      console.error("Delete Product Error:", error);
      alert("Unable to delete product.");
    }
  };

  const handleEditProduct = (product) => {
    setName(product.name);
    setCategory(product.category);
    setDescription(product.description);
    setCustomerPrice(String(product.customerPrice));
    setDealerPrice(String(product.dealerPrice));
    setStock(String(product.stock));
    setImageUrl(product.imageUrl);
    setEditingProductId(product.id);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();

    if (
      !name.trim() ||
      !category.trim() ||
      !description.trim() ||
      !customerPrice ||
      !dealerPrice ||
      !stock ||
      !imageUrl.trim()
    ) {
      alert("Please fill all fields.");
      return;
    }

    if (
      Number(customerPrice) <= 0 ||
      Number(dealerPrice) <= 0 ||
      Number(stock) < 0
    ) {
      alert("Please enter valid prices and stock.");
      return;
    }

    try {
      const productData = {
        name: name.trim(),
        category: category.trim(),
        description: description.trim(),
        customerPrice: Number(customerPrice),
        dealerPrice: Number(dealerPrice),
        stock: Number(stock),
        imageUrl: imageUrl.trim(),
        isActive: true,
      };

      if (editingProductId) {
        await updateDoc(doc(db, "products", editingProductId), productData);
        alert("Product updated successfully!");
        setEditingProductId(null);
      } else {
        await addDoc(collection(db, "products"), {
          ...productData,
          createdAt: serverTimestamp(),
        });
        alert("Product added successfully!");
      }

      setName("");
      setCategory("");
      setDescription("");
      setCustomerPrice("");
      setDealerPrice("");
      setStock("");
      setImageUrl("");

      const querySnapshot = await getDocs(collection(db, "products"));

      const productList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setProducts(productList);
    } catch (error) {
      console.error("Add Product Error:", error);
      alert("Unable to add product. Check console for details.");
    }
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "products"));

        const productList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setProducts(productList);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div>
      <h1>Product Management</h1>

      <h2>Add New Product</h2>

      <form onSubmit={handleAddProduct}>
        <input
          type="text"
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="text"
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />

        <textarea
          placeholder="Product Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <input
          type="number"
          placeholder="Customer Price"
          value={customerPrice}
          onChange={(e) => setCustomerPrice(e.target.value)}
        />

        <input
          type="number"
          placeholder="Dealer Price"
          value={dealerPrice}
          onChange={(e) => setDealerPrice(e.target.value)}
        />

        <input
          type="number"
          placeholder="Stock"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
        />

        <input
          type="text"
          placeholder="Product Image URL"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />

        <button type="submit">
          {editingProductId ? "Update Product" : "Add Product"}
        </button>
      </form>

      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <div>
          {products.map((product) => (
            <div
              key={product.id}
              style={{
                border: "1px solid #ccc",
                padding: "15px",
                marginBottom: "10px",
              }}
            >
              {product.imageUrl && (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  width="150"
                  height="120"
                  style={{ objectFit: "contain" }}
                />
              )}
              <h3>{product.name}</h3>
              <p>Category: {product.category}</p>
              <p>Customer Price: ₹{product.customerPrice}</p>
              <p>Dealer Price: ₹{product.dealerPrice}</p>
              <p>Stock: {product.stock}</p>
              <button onClick={() => handleEditProduct(product)}>Edit</button>
              <button onClick={() => handleDeleteProduct(product.id)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
