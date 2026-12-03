"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { uploadProductImage } from "./actions";
import { ADMIN_EMAIL } from "@/lib/admin";
import AdminShell from "./AdminShell";

gsap.registerPlugin(ScrollTrigger);

const getImageSrc = (url) => {
  if (!url) return null;
  if (url.startsWith("http") || url.startsWith("/")) return url;
  return `/${url}`;
};

const money = (value) =>
  `$${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const initialForm = {
  name: "",
  price: "",
  description: "",
  imageurl: "",
};

const BULK_LIMIT = 20;

const nameFromFile = (file) =>
  file.name
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pageRef = useRef(null);
  const formRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [mode, setMode] = useState("single");
  const [drafts, setDrafts] = useState([]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkDone, setBulkDone] = useState(0);

  const isAdmin =
    status === "authenticated" && session?.user?.email === ADMIN_EMAIL;

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/signin");
      return;
    }

    if (status === "authenticated" && !isAdmin) {
      router.replace("/");
    }
  }, [status, isAdmin, router]);

  useEffect(() => {
    if (!isAdmin) return;

    const fetchProducts = async () => {
      try {
        const res = await fetch("/api", { method: "GET" });
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };

    fetchProducts();
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin || products.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray(".admRow").forEach((row, i) => {
        gsap.from(row, {
          scrollTrigger: { trigger: row, start: "top 96%", once: true },
          y: 16,
          duration: 0.5,
          delay: (i % 4) * 0.04,
          ease: "power2.out",
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, [isAdmin, products.length]);

  if (status === "loading") {
    return (
      <main className="adminPage">
        <div className="admBoot">Loading console…</div>
      </main>
    );
  }

  if (!session || !isAdmin) {
    return null;
  }

  const totalValue = products.reduce(
    (sum, product) => sum + Number(product.price || 0),
    0
  );
  const missingImages = products.filter((product) => !product.imageurl).length;

  const query = search.trim().toLowerCase();
  const filtered = products.filter((product) => {
    if (!query) return true;
    return (
      (product.name || "").toLowerCase().includes(query) ||
      (product.description || "").toLowerCase().includes(query)
    );
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  const handleSave = async () => {
    if (!form.name || !form.price || !form.description || !form.imageurl) {
      setNotice({
        kind: "error",
        text: "Fill in every field — including the product image — before saving.",
      });
      return;
    }

    const isEditing = Boolean(editingId);

    try {
      const res = await fetch("/api", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isEditing ? { id: editingId, ...form } : form),
      });

      if (!res.ok) {
        throw new Error(
          isEditing ? "Failed to update product" : "Failed to save product"
        );
      }

      const savedProduct = await res.json();

      if (isEditing) {
        setProducts((prev) =>
          prev.map((product) =>
            product._id === editingId ? savedProduct : product
          )
        );
      } else {
        setProducts((prev) => [...prev, savedProduct]);
      }

      setNotice({
        kind: "success",
        text: isEditing
          ? `Updated “${savedProduct.name || form.name}”.`
          : `“${savedProduct.name || form.name}” is now in the catalog.`,
      });

      handleReset();
    } catch (error) {
      console.error("Error saving product:", error);
      setNotice({
        kind: "error",
        text: "Could not save the product. Please try again.",
      });
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name || "",
      price: product.price ?? "",
      description: product.description || "",
      imageurl: product.imageurl || "",
    });
    setNotice(null);
    setMode("single");

    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const handleDelete = async (product) => {
    setBusyId(product._id);

    try {
      const res = await fetch("/api", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: product._id }),
      });

      if (!res.ok) {
        throw new Error("Failed to delete product");
      }

      setProducts((prev) => prev.filter((p) => p._id !== product._id));

      if (editingId === product._id) {
        handleReset();
      }

      setNotice({
        kind: "success",
        text: `Removed “${product.name || "product"}” from the catalog.`,
      });
    } catch (error) {
      console.error("Error deleting product:", error);
      setNotice({
        kind: "error",
        text: "Could not delete the product. Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("file", file);

      const uploadedUrl = await uploadProductImage(formData);

      setForm((prev) => ({ ...prev, imageurl: uploadedUrl }));
      setNotice({ kind: "success", text: "Image uploaded." });
    } catch (error) {
      console.error("Upload failed:", error);
      setNotice({ kind: "error", text: "Could not upload image." });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleBulkSelect = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    const room = BULK_LIMIT - drafts.length;

    if (room <= 0) {
      setNotice({
        kind: "error",
        text: `A batch holds up to ${BULK_LIMIT} products. Create this batch first.`,
      });
      return;
    }

    const picked = files.slice(0, room);

    if (files.length > room) {
      setNotice({
        kind: "error",
        text: `Only ${room} more ${room === 1 ? "image fits" : "images fit"} in this batch (max ${BULK_LIMIT}).`,
      });
    } else {
      setNotice(null);
    }

    const next = picked.map((file) => ({
      key: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
      name: nameFromFile(file),
      price: "",
      description: "",
      file,
      preview: URL.createObjectURL(file),
      error: false,
    }));

    setDrafts((prev) => [...prev, ...next]);
  };

  const updateDraft = (key, field, value) => {
    setDrafts((prev) =>
      prev.map((draft) => (draft.key === key ? { ...draft, [field]: value } : draft))
    );
  };

  const removeDraft = (draft) => {
    URL.revokeObjectURL(draft.preview);
    setDrafts((prev) => prev.filter((d) => d.key !== draft.key));
  };

  const clearDrafts = () => {
    drafts.forEach((draft) => URL.revokeObjectURL(draft.preview));
    setDrafts([]);
    setBulkDone(0);
  };

  const createBulk = async () => {
    if (drafts.length === 0 || bulkBusy) return;

    const incomplete = drafts.filter(
      (draft) => !draft.name.trim() || draft.price === "" || Number(draft.price) < 0
    );

    if (incomplete.length > 0) {
      setNotice({
        kind: "error",
        text: `${incomplete.length} ${incomplete.length === 1 ? "row still needs" : "rows still need"} a name and price before creating.`,
      });
      return;
    }

    setBulkBusy(true);
    setBulkDone(0);

    const failed = [];
    let created = 0;

    for (const [index, draft] of drafts.entries()) {
      try {
        const formData = new FormData();
        formData.append("file", draft.file);
        const imageurl = await uploadProductImage(formData);

        const res = await fetch("/api", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: draft.name.trim(),
            price: Number(draft.price),
            description:
              draft.description.trim() || "New addition to the Luma collection.",
            imageurl,
          }),
        });

        if (!res.ok) {
          throw new Error("Failed to create product");
        }

        const savedProduct = await res.json();
        setProducts((prev) => [...prev, savedProduct]);
        URL.revokeObjectURL(draft.preview);
        created += 1;
      } catch (error) {
        console.error("Bulk create failed for", draft.name, error);
        failed.push({ ...draft, error: true });
      }

      setBulkDone(index + 1);
    }

    setDrafts(failed);
    setBulkBusy(false);

    if (created === 0) {
      setNotice({
        kind: "error",
        text: "Could not create the products. Check your connection and try again.",
      });
    } else if (failed.length > 0) {
      setNotice({
        kind: "error",
        text: `Created ${created} of ${created + failed.length}. ${failed.length} failed — retry the rows below.`,
      });
    } else {
      setNotice({
        kind: "success",
        text:
          created === 1
            ? "Created 1 product."
            : `Created all ${created} products.`,
      });
    }
  };

  const inventoryPanel = (
    <section className="admPanel admListPanel" aria-label="Product inventory">
      <div className="admListHead">
        <h2>
          Inventory <span>{filtered.length}</span>
        </h2>
        <input
          type="search"
          className="admSearch"
          placeholder="Search products…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search products"
        />
      </div>

      {products.length === 0 ? (
        <p className="admEmpty">
          Nothing in the catalog yet — add your first piece on the left.
        </p>
      ) : filtered.length === 0 ? (
        <p className="admEmpty">No products match “{search.trim()}”.</p>
      ) : (
        <div className="admTable" role="table" aria-label="Products">
          <div className="admTableHead" role="row">
            <span role="columnheader">Product</span>
            <span role="columnheader">Price</span>
            <span role="columnheader" className="admHeadActions">
              Actions
            </span>
          </div>

          {filtered.map((product) => (
            <div
              key={product._id}
              role="row"
              className={`admRow${editingId === product._id ? " admRowEditing" : ""}`}
            >
              <span className="admCellProduct" role="cell">
                <span className="admRowThumb">
                  {product.imageurl ? (
                    <img src={getImageSrc(product.imageurl)} alt="" />
                  ) : (
                    <span aria-hidden="true">▦</span>
                  )}
                </span>
                <span className="admRowInfo">
                  <strong>{product.name}</strong>
                  <em>{product.description}</em>
                </span>
              </span>

              <span className="admRowPrice" role="cell">
                {money(product.price)}
              </span>

              <span className="admRowActions" role="cell">
                <button
                  type="button"
                  className="admRowBtn"
                  onClick={() => handleEdit(product)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="admRowBtn admRowBtnDanger"
                  onClick={() => handleDelete(product)}
                  disabled={busyId === product._id}
                >
                  {busyId === product._id ? "…" : "Delete"}
                </button>
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <main ref={pageRef} className="adminPage">
      <AdminShell
        eyebrow="Catalog operations"
        title="Products"
        description="Add, edit, and retire pieces. Changes go live in the storefront immediately."
      >
        <section className="admStats" aria-label="Catalog summary">
          <div className="admStat">
            <span className="admStatLabel">Pieces</span>
            <strong>{products.length}</strong>
            <em>in the catalog</em>
          </div>
          <div className="admStat">
            <span className="admStatLabel">Catalog value</span>
            <strong>{money(totalValue)}</strong>
            <em>at current prices</em>
          </div>
          <div className={`admStat${missingImages > 0 ? " admStatWarn" : ""}`}>
            <span className="admStatLabel">Missing imagery</span>
            <strong>{missingImages}</strong>
            <em>{missingImages === 0 ? "every piece has a photo" : "needs attention"}</em>
          </div>
        </section>

        {notice && (
          <p className={`admNotice admNotice-${notice.kind}`} role="status">
            {notice.text}
          </p>
        )}

        <div className="admMode" role="tablist" aria-label="Add products">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "single"}
            className={`admModeBtn${mode === "single" ? " admModeBtnActive" : ""}`}
            onClick={() => setMode("single")}
          >
            Single product
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "bulk"}
            className={`admModeBtn${mode === "bulk" ? " admModeBtnActive" : ""}`}
            onClick={() => setMode("bulk")}
          >
            Bulk add · up to {BULK_LIMIT}
          </button>
        </div>

        {mode === "single" ? (
          <div className="admGrid">
            <section className="admPanel admFormPanel" ref={formRef}>
            <div className="admPanelHead">
              <h2>{editingId ? "Edit product" : "Add product"}</h2>
              {editingId && <span className="admChip">Editing</span>}
            </div>

            <div className="admFieldRow">
              <label className="admField">
                <span className="admLabel">Name</span>
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Oak side table"
                  value={form.name}
                  onChange={handleChange}
                  className="admInput"
                />
              </label>

              <label className="admField">
                <span className="admLabel">Price</span>
                <span className="admPriceWrap">
                  <span aria-hidden="true">$</span>
                  <input
                    id="price"
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={form.price}
                    onChange={handleChange}
                    className="admInput"
                  />
                </span>
              </label>
            </div>

            <label className="admField">
              <span className="admLabel">Description</span>
              <textarea
                id="description"
                name="description"
                placeholder="Materials, dimensions, and what makes the piece worth keeping."
                rows="4"
                value={form.description}
                onChange={handleChange}
                className="admInput admTextarea"
              />
            </label>

            <div className="admField">
              <span className="admLabel">Image</span>

              {form.imageurl ? (
                <div className="admPreview">
                  <img src={getImageSrc(form.imageurl)} alt="Product preview" />
                  <div className="admPreviewActions">
                    <label className="admGhostBtn">
                      {uploading ? "Uploading…" : "Replace"}
                      <input
                        type="file"
                        onChange={handleUpload}
                        accept="image/png,image/jpeg,image/webp"
                        disabled={uploading}
                        hidden
                      />
                    </label>
                    <button
                      type="button"
                      className="admGhostBtn admGhostDanger"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, imageurl: "" }))
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label className="admDrop">
                  <input
                    type="file"
                    onChange={handleUpload}
                    accept="image/png,image/jpeg,image/webp"
                    disabled={uploading}
                    hidden
                  />
                  <span className="admDropIcon" aria-hidden="true">
                    ↑
                  </span>
                  <strong>{uploading ? "Uploading…" : "Upload an image"}</strong>
                  <em>PNG, JPG or WebP</em>
                </label>
              )}
            </div>

            <div className="admActions">
              <button type="button" className="admGhostBtn" onClick={handleReset}>
                {editingId ? "Cancel edit" : "Reset"}
              </button>
              <button
                type="button"
                className="admPrimaryBtn"
                disabled={uploading}
                onClick={handleSave}
              >
                {editingId ? "Update product" : "Save product"}
              </button>
            </div>
          </section>

            {inventoryPanel}
          </div>
        ) : (
          <div className="admStack">
            <section className="admPanel admBulkPanel">
              <div className="admPanelHead">
                <h2>Bulk add</h2>
                <span className="admChip">
                  {drafts.length} / {BULK_LIMIT}
                </span>
              </div>

              <p className="admBulkHint">
                Pick up to {BULK_LIMIT} images — one product per image. Names are
                taken from the file names; set a price for each, then create the
                whole batch at once.
              </p>

              <label className="admDrop admDropWide">
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleBulkSelect}
                  disabled={bulkBusy || drafts.length >= BULK_LIMIT}
                  hidden
                />
                <span className="admDropIcon" aria-hidden="true">
                  ＋
                </span>
                <strong>Select images</strong>
                <em>
                  {drafts.length >= BULK_LIMIT
                    ? "Batch is full — clear rows or create the batch"
                    : `Up to ${BULK_LIMIT - drafts.length} more · PNG, JPG or WebP`}
                </em>
              </label>

              {drafts.length > 0 && (
                <>
                  <div className="admBulkList">
                    {drafts.map((draft) => (
                      <div
                        key={draft.key}
                        className={`admBulkRow${draft.error ? " admBulkRowFailed" : ""}`}
                      >
                        <span className="admBulkThumb">
                          <img src={draft.preview} alt="" />
                        </span>

                        <span className="admBulkFields">
                          <input
                            type="text"
                            className="admInput admInputSm"
                            placeholder="Product name"
                            value={draft.name}
                            onChange={(e) =>
                              updateDraft(draft.key, "name", e.target.value)
                            }
                            disabled={bulkBusy}
                          />

                          <span className="admBulkSub">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              className="admInput admInputSm"
                              placeholder="Price"
                              value={draft.price}
                              onChange={(e) =>
                                updateDraft(draft.key, "price", e.target.value)
                              }
                              disabled={bulkBusy}
                            />
                            <input
                              type="text"
                              className="admInput admInputSm"
                              placeholder="Description (optional)"
                              value={draft.description}
                              onChange={(e) =>
                                updateDraft(draft.key, "description", e.target.value)
                              }
                              disabled={bulkBusy}
                            />
                          </span>
                        </span>

                        <button
                          type="button"
                          className="admBulkRemove"
                          onClick={() => removeDraft(draft)}
                          disabled={bulkBusy}
                          aria-label={`Remove ${draft.name || "image"}`}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="admActions">
                    <button
                      type="button"
                      className="admGhostBtn"
                      onClick={clearDrafts}
                      disabled={bulkBusy}
                    >
                      Clear all
                    </button>
                    <button
                      type="button"
                      className="admPrimaryBtn"
                      onClick={createBulk}
                      disabled={bulkBusy}
                    >
                      {bulkBusy
                        ? `Creating ${bulkDone} / ${drafts.length}…`
                        : `Create ${drafts.length} ${drafts.length === 1 ? "product" : "products"}`}
                    </button>
                  </div>
                </>
              )}
            </section>

            {inventoryPanel}
          </div>
        )}
      </AdminShell>
    </main>
  );
}
