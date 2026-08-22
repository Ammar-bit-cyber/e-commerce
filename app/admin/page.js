"use client";
import React, { useState, useEffect } from 'react';
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { uploadProductImage } from "./actions";

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  // ONLY THIS GOOGLE ACCOUNT CAN ACCESS ADMIN
  const ADMIN_EMAIL = "m.ammar.khan25786@gmail.com";

  const [products, setProducts] = useState([]);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    imageurl: ''
  });

  // Check login + admin email
  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/signin");
      return;
    }

    if (
      status === "authenticated" &&
      session?.user?.email !== ADMIN_EMAIL
    ) {
      router.replace("/");
    }
  }, [status, session, router]);

  // Don't fetch products until we know this is the admin
  useEffect(() => {
    if (
      status !== "authenticated" ||
      session?.user?.email !== ADMIN_EMAIL
    ) {
      return;
    }

    const fetchProducts = async () => {
      try {
        let res = await fetch('http://localhost:3000/api', {
          method: 'GET'
        });

        const data = await res.json();
        setProducts(data);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };

    fetchProducts();
  }, [status, session]);

  // Loading
  if (status === "loading") {
    return (
      <main className="adminPage">
        <div className="container main">
          <div className="surface authorSurface">
            <div className="surfaceInner">
              <p className="subTitle authorSubTitle">
                Loading...
              </p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Not logged in
  if (!session) {
    return null;
  }

  // Logged in but NOT admin
  if (session.user?.email !== ADMIN_EMAIL) {
    return null;
  }

  const handleSave = async () => {
    if (
      !form.name ||
      !form.price ||
      !form.description ||
      !form.imageurl
    ) {
      alert("Please fill in all fields before saving.");
      return;
    }

    try {
      let res = await fetch('http://localhost:3000/api', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });

      if (!res.ok) {
        throw new Error("Failed to save product");
      }

      const savedProduct = await res.json();

      setProducts(prev => [...prev, savedProduct]);

      handleReset();

    } catch (error) {
      console.error("Error saving product:", error);
    }
  };

  const handleReset = () => {
    setForm({
      name: '',
      price: '',
      description: '',
      imageurl: ''
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDelete = async (productId) => {
    try {
      const res = await fetch("/api", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: productId,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to delete product");
      }

      setProducts(prev =>
        prev.filter(p => p._id !== productId)
      );

    } catch (error) {
      console.error("Error deleting product:", error);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    try {
      setUploading(true);

      const formData = new FormData();

      formData.append('file', file);

      const uploadedUrl =
        await uploadProductImage(formData);

      setForm(prev => ({
        ...prev,
        imageurl: uploadedUrl
      }));

      alert("Image uploaded successfully!");

    } catch (error) {
      console.error("Upload failed:", error);

      alert("Could not upload image.");

    } finally {
      setUploading(false);
    }
  };

  return (
    <main className="adminPage">
      <div className="container main">
        <section className="surface authorSurface">
          <div className="surfaceInner">

            <header className="authorHeader">
              <h1 className="pageTitle pageTitleColor authorTitle">
                Product Management
              </h1>

              <p className="subTitle authorSubTitle">
                Add, edit, and manage your product inventory.
                Keep your store up to date with the latest products.
              </p>
            </header>

            <div className="authorForm">

              <h2
                className="authorLabel"
                style={{
                  fontSize: '1rem',
                  marginBottom: '16px'
                }}
              >
                Add Product
              </h2>

              <div className="authorField">
                <label
                  className="authorLabel"
                  htmlFor="name"
                >
                  Product Name
                </label>

                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Product Name"
                  value={form.name}
                  onChange={handleChange}
                  className="authorInput"
                />
              </div>

              <div className="authorField">
                <label
                  className="authorLabel"
                  htmlFor="price"
                >
                  Price
                </label>

                <input
                  id="price"
                  type="number"
                  name="price"
                  placeholder="Price"
                  value={form.price}
                  onChange={handleChange}
                  className="authorInput"
                />
              </div>

              <div className="authorField">
                <label
                  className="authorLabel"
                  htmlFor="description"
                >
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  placeholder="Description"
                  rows="3"
                  value={form.description}
                  onChange={handleChange}
                  className="authorTextarea"
                />
              </div>

              <div className="authorField">
                <label
                  className="authorLabel"
                  htmlFor="imageUpload"
                >
                  Product Image
                </label>

                <div className="flex items-center gap-2">
                  <input
                    name="imageUpload"
                    id="imageUpload"
                    type="file"
                    onChange={handleUpload}
                    accept="image/png,image/jpeg,image/webp"
                    className="block w-full cursor-pointer rounded-lg border border-slate-300 bg-white/70 px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-full file:border-0 file:bg-teal-500 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white hover:file:bg-teal-600 dark:bg-slate-900/60 dark:text-slate-200"
                  />
                </div>
              </div>

              <div className="authorActions">

                <button
                  type="button"
                  className="authorNewPostBtn"
                  onClick={handleReset}
                >
                  Reset
                </button>

                <button
                  type="button"
                  className="publishBtn"
                  disabled={uploading}
                  onClick={handleSave}
                >
                  {uploading ? "Uploading..." : "Save"}
                </button>

              </div>
            </div>

            <div
              className="authorDivider"
              role="separator"
              aria-hidden="true"
            />

            <section
              className="authorList"
              aria-label="Product inventory"
            >

              <h2 className="authorSectionTitle">
                Products
              </h2>

              <div className="authorGrid">

                {products.map((product) => (

                  <article
                    key={product._id}
                    className="authorCard w-max-1/3"
                  >

                    <div className="overflow-hidden rounded-t-lg border-b border-slate-200 bg-slate-50">

                      {product.imageurl ? (

                        <img
                          src={product.imageurl}
                          alt={product.name}
                          className="h-56 w-full object-cover"
                        />

                      ) : (

                        <div className="flex h-56 w-full items-center justify-center bg-slate-100 text-3xl text-slate-400">
                          🖼️
                        </div>

                      )}

                    </div>

                    <div className="p-4">

                      <h3 className="authorCardTitle">
                        {product.name}
                      </h3>

                      <p className="authorCardExcerpt">
                        {product.description}
                      </p>

                      <div className="mt-1 flex items-center justify-between gap-2">

                        <div className="text-lg font-semibold text-teal-600">
                          ${product.price}
                        </div>

                        <div className="flex gap-2">

                          <button
                            type="button"
                            className="authorEditBtn"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(product._id)
                            }
                            type="button"
                            className="authorDeleteBtn"
                          >
                            Delete
                          </button>

                        </div>

                      </div>

                    </div>

                  </article>

                ))}

              </div>

            </section>

          </div>
        </section>
      </div>
    </main>
  );
}