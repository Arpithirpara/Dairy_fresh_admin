"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "./edit.module.css";
import ImageCropModal from "../../../components/imgcrop";
import { dataUrlToFile, readFileAsDataUrl } from "../../../components/imageCropUtils";
import API_URL from "../../../../../config";

export default function EditProduct() {
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [saveStatus, setSaveStatus] = useState(null); // null | "saving" | "saved" | "error"
  const [activeTab, setActiveTab] = useState("basic");

  // ── FETCH ──────────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        setFetching(true);
        const res = await fetch(`${API_URL}/api/product/${id}`);
        const data = await res.json();
        const product = data.data;

        // Normalize images into unified array
        // Each item: { url: string, file: File|null, preview: string }
        const rawImgs = product.p_images
          ? product.p_images
          : product.p_img
          ? [product.p_img]
          : [];

        product._images = rawImgs.map((url) => ({ url, file: null, preview: url }));
        const categoryRef = product.categoryId;
        product.categoryId = categoryRef?._id || categoryRef || "";
        product.pcategory = categoryRef?._id || product.pcategory || "";
        if (!product.variations) product.variations = [];
        if (!product.pshortdescription) product.pshortdescription = "";
        setForm(product);
      } catch (err) {
        console.error(err);
      } finally {
        setFetching(false);
      }
    };
    if (id) load();
  }, [id]);

  // ── SAVE ───────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setLoading(true);
    setSaveStatus("saving");
    try {
      const finalImgs = await Promise.all(
        (form._images || []).map(async (img) => {
          if (img.file) {
            const fd = new FormData();
            fd.append("image", img.file);
            const res = await fetch(`${API_URL}/api/product/upload`, {
              method: "POST",
              body: fd,
            });
            const data = await res.json();
            return data.url;
          }
          return img.url;
        })
      );

      const { _images, ...cleanForm } = form;
      await fetch(`${API}/api/product/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...cleanForm,
          categoryId: cleanForm.categoryId || null,
          pcategory: cleanForm.categoryId || null,
          p_images: finalImgs,
          p_img: finalImgs[0] || "",
        }),
      });

      setSaveStatus("saved");
      setTimeout(() => router.push("/dashboard/products"), 900);
    } catch (err) {
      console.error(err);
      setSaveStatus("error");
    } finally {
      setLoading(false);
    }
  };

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  // ── Image helpers ──────────────────────────────────────────────

  // Add new files
  const handleAddImages = (files) => {
    const newItems = files.map((f) => ({
      url: "",
      file: f,
      preview: URL.createObjectURL(f),
    }));
    setForm((prev) => ({
      ...prev,
      _images: [...(prev._images || []), ...newItems].slice(0, 5),
    }));
  };

  // Remove image at index
  const handleRemoveImage = (index) => {
    setForm((prev) => ({
      ...prev,
      _images: prev._images.filter((_, i) => i !== index),
    }));
  };

  // ⭐ Set as main — move to index 0
  const handleSetMain = (index) => {
    if (index === 0) return;
    setForm((prev) => {
      const imgs = [...prev._images];
      const [picked] = imgs.splice(index, 1);
      imgs.unshift(picked);
      return { ...prev, _images: imgs };
    });
  };

  // ── LOADING ────────────────────────────────────────────────────
  if (fetching) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.milkDrop}><div className={styles.dropInner} /></div>
        <p className={styles.loadingText}>Loading product…</p>
      </div>
    );
  }
  if (!form) {
    return (
      <div className={styles.loadingScreen}>
        <p className={styles.loadingText}>🐄 Product not found</p>
      </div>
    );
  }

  const images = form._images || [];

  const tabs = [
    { key: "basic",      label: "Basic Info" },
    { key: "variations", label: `Variations (${(form.variations || []).length})` },
    { key: "media",      label: `Images (${images.length}/5)` },
  ];

  return (
    <div className={styles.editorRoot}>

      {/* ── TOP BAR ── */}
      <header className={styles.topBar}>
        <div className={styles.topBarLeft}>
          <button
            className={styles.backBtn}
            onClick={() => router.push("/dashboard/products")}
          >
            ←
          </button>
          <div className={styles.breadcrumb}>
            <span>Products</span>
            <span className={styles.sep}>/</span>
            <b>Edit Product</b>
          </div>
        </div>
        <div className={styles.topBarRight}>
          {saveStatus === "saved" && (
            <span className={styles.savedBadge}>✔ Saved</span>
          )}
          {saveStatus === "error" && (
            <span className={styles.errorBadge}>⚠ Save failed</span>
          )}
          <button
            className={styles.cancelBtn}
            onClick={() => router.push("/dashboard/products")}
          >
            Cancel
          </button>
          <button
            className={styles.saveBtn}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className={styles.savingDot} /> Saving…
              </>
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </header>

      {/* ── BODY ── */}
      <div className={styles.editorBody}>
        <main className={styles.mainPanel}>
          <div className={styles.panelHeader}>
            <h1 className={styles.panelTitle}>Edit Product</h1>
            <p className={styles.panelSub}>Update product details and click Save.</p>
          </div>

          {/* ── TABS BAR ── */}
          <div className={styles.tabsBar}>
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`${styles.tab} ${activeTab === t.key ? styles.tabActive : ""}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* ─────────────── FORM CARD ─────────────── */}
          <div className={styles.formCard}>

            {activeTab === "basic" && (
              <BasicTab form={form} set={set} />
            )}

            {activeTab === "variations" && (
              <VariationsTab form={form} set={set} />
            )}

            {activeTab === "media" && (
              <MediaTab
                images={images}
                handleAddImages={handleAddImages}
                handleRemoveImage={handleRemoveImage}
                handleSetMain={handleSetMain}
              />
            )}

          </div>

          {/* ── BOTTOM ACTIONS ── */}
          <div className={styles.bottomActions}>
            <button
              className={styles.discardBtn}
              onClick={() => router.push("/dashboard/products")}
            >
              Discard Changes
            </button>
            <button
              className={styles.saveBtnBottom}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </main>

      </div>
    </div>
  );
}

// ── BASIC INFO TAB ─────────────────────────────────────────────────
function BasicTab({ form, set }) {
  const [categories, setCategories] = useState([]);
  const [catLoading, setCatLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/category/getall`)
      .then((r) => r.json())
      .then((data) => setCategories(data.data || []))
      .catch((err) => console.log("Category error", err))
      .finally(() => setCatLoading(false));
  }, []);

  return (
    <>
      <div className={styles.sectionHeading}>Basic Info</div>
      <div className={styles.basicGrid}>

        {/* Name */}
        <div className={`${styles.field} ${styles.span2}`}>
          <label className={styles.label}>Product Name</label>
          <input
            className={styles.input}
            value={form.pname || ""}
            onChange={(e) => set("pname", e.target.value)}
            placeholder="e.g. Fresh Cow Milk"
          />
        </div>

        {/* Category */}
        <div className={styles.field}>
          <label className={styles.label}>Category</label>
          <select
            className={styles.input}
            value={form.categoryId || ""}
            onChange={(e) => {
              const selected = categories.find((cat) => cat._id === e.target.value);
              set("categoryId", e.target.value);
              set("pcategory", selected?._id || "");
            }}
            disabled={catLoading}
          >
            <option value="">{catLoading ? "Loading..." : "Select category"}</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Price */}
        <div className={styles.field}>
          <label className={styles.label}>Price (₹)</label>
          <input
            className={styles.input}
            type="number"
            value={form.p_price || ""}
            onChange={(e) => set("p_price", e.target.value)}
            placeholder="0"
          />
        </div>

        {/* Stock */}
        <div className={styles.field}>
          <label className={styles.label}>Stock (units)</label>
          <input
            className={styles.input}
            type="number"
            value={form.pstock || ""}
            onChange={(e) => set("pstock", e.target.value)}
            placeholder="0"
          />
        </div>

        {/* Weight */}
        <div className={styles.field}>
          <label className={styles.label}>Weight</label>
          <div className={styles.weightRow}>
            <input
              className={styles.weightInput}
              type="number"
              value={form.pweight || ""}
              onChange={(e) => set("pweight", e.target.value)}
              placeholder="0"
            />
            <select
              className={styles.weightUnit}
              value={form.pweightUnit || "g"}
              onChange={(e) => set("pweightUnit", e.target.value)}
            >
              <option value="g">g</option>
              <option value="kg">kg</option>
              <option value="ml">ml</option>
              <option value="ltr">ltr</option>
              <option value="pcs">pcs</option>
            </select>
          </div>
        </div>

        {/* Discount */}
        <div className={styles.field}>
          <label className={styles.label}>Discount (%)</label>
          <input
            className={styles.input}
            type="number"
            value={form.pdiscount || ""}
            onChange={(e) => set("pdiscount", e.target.value)}
            placeholder="0"
          />
        </div>

        {/* Slug */}
        <div className={styles.field}>
          <label className={styles.label}>Slug</label>
          <input
            className={styles.input}
            value={form.slug || ""}
            onChange={(e) => set("slug", e.target.value)}
            placeholder="product-slug"
          />
        </div>

        {/* Short Description */}
        <div className={`${styles.field} ${styles.span2}`}>
          <label className={styles.label}>Short Description</label>
          <textarea
            value={form.pshortdescription || ""}
            onChange={(e) => set("pshortdescription", e.target.value)}
            placeholder="Write a short summary…"
            className={styles.descriptionBoxSmall}
            rows={3}
          />
        </div>

        {/* Full Description */}
        <div className={`${styles.field} ${styles.span2}`}>
          <label className={styles.label}>Full Description</label>
          <textarea
            value={form.pdescription || ""}
            onChange={(e) => set("pdescription", e.target.value)}
            placeholder="Write a detailed product description…"
            className={styles.descriptionBoxLarge}
            rows={10}
          />
        </div>

      </div>
    </>
  );
}

// ── VARIATIONS TAB ────────────────────────────────────────────────
function VariationsTab({ form, set }) {
  const variations = form.variations || [];

  return (
    <>
      <div className={styles.sectionHeading}>Variations</div>
      <p className={styles.tabHint}>
        Size ya weight variants add karo — e.g. 250ml, 500ml, 1L
      </p>

      {variations.length === 0 && (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>📦</span>
          <p>No variations yet. Add one below.</p>
        </div>
      )}

      {variations.length > 0 && (
        <div className={styles.varHeader}>
          <span>Label</span>
          <span>Price (₹)</span>
          <span>Stock</span>
          <span></span>
        </div>
      )}

      {variations.map((v, index) => (
        <div key={index} className={styles.varRow}>
          <input
            className={styles.input}
            placeholder="e.g. 500ml"
            value={v.label}
            onChange={(e) => {
              const arr = [...variations];
              arr[index] = { ...arr[index], label: e.target.value };
              set("variations", arr);
            }}
          />
          <input
            className={styles.input}
            type="number"
            placeholder="0"
            value={v.price}
            onChange={(e) => {
              const arr = [...variations];
              arr[index] = { ...arr[index], price: e.target.value };
              set("variations", arr);
            }}
          />
          <input
            className={styles.input}
            type="number"
            placeholder="0"
            value={v.stock}
            onChange={(e) => {
              const arr = [...variations];
              arr[index] = { ...arr[index], stock: e.target.value };
              set("variations", arr);
            }}
          />
          <button
            type="button"
            className={styles.varRemoveBtn}
            onClick={() => set("variations", variations.filter((_, i) => i !== index))}
          >
            Remove
          </button>
        </div>
      ))}

      <button
        type="button"
        className={styles.addVarBtn}
        onClick={() =>
          set("variations", [...variations, { label: "", price: "", stock: "" }])
        }
      >
        + Add Variation
      </button>
    </>
  );
}

// ── MEDIA TAB ─────────────────────────────────────────────────────
function MediaTab({ images, handleAddImages, handleRemoveImage, handleSetMain }) {
  const [cropImage, setCropImage] = useState(null);
  const [selectedFileName, setSelectedFileName] = useState("product-image.jpg");

  const handleFilesForCrop = (files) => {
    const file = files.find((item) => item?.type?.startsWith("image/"));
    if (!file) return;
    setSelectedFileName(file.name || "product-image.jpg");
    readFileAsDataUrl(file).then(setCropImage);
  };

  const handleUseCroppedImage = (imageDataUrl) => {
    handleAddImages([dataUrlToFile(imageDataUrl, selectedFileName)]);
    setCropImage(null);
  };

  return (
    <>
      <div className={styles.sectionHeading}>
        Product Images
        <span className={styles.sectionNote}>⭐ Star = set as Main · Max 5</span>
      </div>

      <div className={styles.imgGrid}>
        {images.map((img, i) => (
          <div
            key={i}
            className={`${styles.imgSlot} ${i === 0 ? styles.imgSlotMain : ""}`}
          >
            <img
              src={img.preview}
              alt={`product-${i}`}
              className={styles.imgThumb}
            />

            {/* Main badge */}
            {i === 0 && (
              <span className={styles.mainBadge}>Main</span>
            )}

            {/* ⭐ Star button */}
            <button
              type="button"
              title="Set as main image"
              className={`${styles.starBtn} ${i === 0 ? styles.starBtnActive : ""}`}
              onClick={() => handleSetMain(i)}
            >
              {i === 0 ? "★" : "☆"}
            </button>

            {/* ✕ Remove */}
            <button
              type="button"
              className={styles.removeImgBtn}
              onClick={() => handleRemoveImage(i)}
              title="Remove image"
            >
              ✕
            </button>
          </div>
        ))}

        {/* Add slot */}
        {images.length < 5 && (
          <label className={styles.imgAddSlot}>
            <input
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => {
                handleFilesForCrop(Array.from(e.target.files));
                e.target.value = "";
              }}
            />
            <span className={styles.addIcon}>+</span>
            <span className={styles.addLabel}>Add Image</span>
          </label>
        )}
      </div>
      {cropImage && (
        <ImageCropModal
          imageSrc={cropImage}
          onCancel={() => setCropImage(null)}
          onUseImage={handleUseCroppedImage}
          aspect={1}
        />
      )}
    </>
  );
}
