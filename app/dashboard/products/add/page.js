"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./add.module.css";
import { useProductForm } from "./useProductForm";
import { ImageBox } from "./ImageBox";
import API_URL from "../../../../config";

export default function AddProduct() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("basic");

  const {
    form, setForm, loading,
    handleImageUpload, handleImageRemove, setMainImage,
    addVariation, updateVariation, removeVariation,
    handleSubmit,
  } = useProductForm();

  const tabs = [
    { key: "basic",      label: "Basic Info" },
    { key: "variations", label: `Variations (${form.variations.length})` },
    { key: "media",      label: `Images (${form.images.length}/5)` },
  ];

  return (
    <div className={styles.pageWrapper}>

      {/* ── Header ── */}
      <div className={styles.header}>
        <div>
          <p className={styles.breadcrumb}>
            Dashboard / Products /
            <span className={styles.breadcrumbCurrent}> Add New</span>
          </p>
          <h1 className={styles.pageTitle}>Add Product</h1>
        </div>
        <div className={styles.headerActions}>
          <button
            onClick={() => router.push("/dashboard/products")}
            className={styles.btnCancel}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className={styles.btnSave}
          >
            {loading ? (
              <><span className={styles.savingDot} /> Saving…</>
            ) : (
              "Save Product"
            )}
          </button>
        </div>
      </div>

      {/* ── Tabs ── */}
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

      {/* ── Card ── */}
      <div className={styles.card}>
        {activeTab === "basic" && (
          <BasicTab form={form} setForm={setForm} />
        )}
        {activeTab === "variations" && (
          <VariationsTab
            form={form}
            addVariation={addVariation}
            updateVariation={updateVariation}
            removeVariation={removeVariation}
          />
        )}
        {activeTab === "media" && (
          <MediaTab
            form={form}
            handleImageUpload={handleImageUpload}
            handleImageRemove={handleImageRemove}
            setMainImage={setMainImage}
          />
        )}
      </div>

      {/* ── Bottom Actions ── */}
      <div className={styles.bottomActions}>
        <button
          onClick={() => router.push("/dashboard/products")}
          className={styles.btnCancel}
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className={styles.btnSave}
        >
          {loading ? "Saving…" : "Save Product"}
        </button>
      </div>
    </div>
  );
}

// ── BasicTab ───────────────────────────────────────────────────────
function BasicTab({ form, setForm }) {
  const [categories, setCategories] = useState([]);
  const [catLoading, setCatLoading] = useState(true);

  const [brands, setBrands] = useState([]);
  const [brandLoading, setBrandLoading] = useState(true);

  useEffect(() => {
    // Category
    fetch(`${API_URL}/api/category/getall`)
      .then((r) => r.json())
      .then((data) => setCategories(data.data || []))
      .catch((err) => console.log("Category error", err))
      .finally(() => setCatLoading(false));

    // Brand
    fetch(`${API_URL}/api/brand/getall`)
      .then((r) => r.json())
      .then((data) => setBrands(data.data || []))
      .catch((err) => console.log("Brand error", err))
      .finally(() => setBrandLoading(false));
  }, []);

  const selectedCat = categories.find((c) => c._id === form.categoryId);
  const subCats = selectedCat?.subCategories || [];
  const s = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <div className={styles.basicGrid}>

      {/* Product Name */}
      <Field label="Product Name" span={2}>
        <input
          value={form.pname}
          onChange={(e) => s("pname", e.target.value)}
          placeholder="e.g. Fresh Cow Milk"
          className={styles.input}
        />
      </Field>

      {/* Category */}
      <Field label="Category">
        <select
          value={form.categoryId}
          onChange={(e) => {
            const selected = categories.find((cat) => cat._id === e.target.value);
            s("categoryId", e.target.value);
            s("pcategory", selected?.name || "");
            s("psubcategory", "");
          }}
          className={styles.input}
          disabled={catLoading}
        >
          <option value="">{catLoading ? "Loading…" : "Select category"}</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </Field>

      {/* Brand */}
      <Field label="Brand">
        <select
          value={form.pbrand}
          onChange={(e) => s("pbrand", e.target.value)}
          className={styles.input}
          disabled={brandLoading}
        >
          <option value="">{brandLoading ? "Loading…" : "Select brand"}</option>
          {brands.map((brand) => (
            <option key={brand._id} value={brand.name}>
              {brand.icon} {brand.name}
            </option>
          ))}
        </select>
      </Field>

      {/* Subcategory — sirf jab ho */}
      {subCats.length > 0 && (
        <Field label="Subcategory">
          <select
            value={form.psubcategory || ""}
            onChange={(e) => s("psubcategory", e.target.value)}
            className={styles.input}
          >
            <option value="">Select subcategory</option>
            {subCats.map((sub, i) => (
              <option key={i} value={sub.name}>{sub.name}</option>
            ))}
          </select>
        </Field>
      )}

      {/* Price */}
      <Field label="Price (₹)">
        <input
          type="number"
          value={form.p_price}
          onChange={(e) => s("p_price", e.target.value)}
          placeholder="0"
          className={styles.input}
        />
      </Field>

      {/* Stock */}
      <Field label="Stock (units)">
        <input
          type="number"
          value={form.pstock}
          onChange={(e) => s("pstock", e.target.value)}
          placeholder="0"
          className={styles.input}
        />
      </Field>

      {/* Weight */}
      <Field label="Weight">
        <div className={styles.weightWrapper}>
          <input
            type="number"
            value={form.pweight}
            onChange={(e) => s("pweight", e.target.value)}
            placeholder="0"
            className={styles.weightInput}
          />
          <select
            value={form.pweightUnit}
            onChange={(e) => s("pweightUnit", e.target.value)}
            className={styles.weightUnit}
          >
            <option value="g">g</option>
            <option value="kg">kg</option>
            <option value="ml">ml</option>
            <option value="ltr">ltr</option>
            <option value="pcs">pcs</option>
          </select>
        </div>
      </Field>

      {/* Discount */}
      <Field label="Discount (%)">
        <input
          type="number"
          value={form.pdiscount}
          onChange={(e) => s("pdiscount", e.target.value)}
          placeholder="0"
          className={styles.input}
        />
      </Field>

      {/* Slug */}
      <Field label="Slug">
        <input
          value={form.slug}
          onChange={(e) => s("slug", e.target.value)}
          placeholder="fresh-cow-milk-1l"
          className={styles.input}
        />
      </Field>

      {/* Short Description */}
      <Field label="Short Description" span={2}>
        <textarea
          value={form.pshortdescription}
          onChange={(e) => s("pshortdescription", e.target.value)}
          placeholder="Write a short summary…"
          className={styles.descriptionBoxSmall}
          rows={3}
        />
      </Field>

      {/* Full Description */}
      <Field label="Full Description" span={2}>
        <textarea
          value={form.pdescription}
          onChange={(e) => s("pdescription", e.target.value)}
          placeholder="Write a detailed product description…"
          className={styles.descriptionBoxLarge}
          rows={10}
        />
      </Field>
    </div>
  );
}

// ── VariationsTab ──────────────────────────────────────────────────
function VariationsTab({ form, addVariation, updateVariation, removeVariation }) {
  return (
    <div className={styles.variationsWrap}>
      <p className={styles.tabHint}>
        Size ya weight variants add karo — e.g. 250ml, 500ml, 1L
      </p>

      {form.variations.length === 0 && (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>📦</span>
          <p>No variations yet. Add one below.</p>
        </div>
      )}

      {form.variations.length > 0 && (
        <div className={styles.varHeader}>
          <span>Label</span>
          <span>Price (₹)</span>
          <span>Stock</span>
          <span></span>
        </div>
      )}

      {form.variations.map((v, i) => (
        <div key={i} className={styles.varRow}>
          <input
            value={v.label}
            onChange={(e) => updateVariation(i, "label", e.target.value)}
            placeholder="e.g. 500ml"
            className={styles.input}
          />
          <input
            type="number"
            value={v.price}
            onChange={(e) => updateVariation(i, "price", e.target.value)}
            placeholder="0"
            className={styles.input}
          />
          <input
            type="number"
            value={v.stock}
            onChange={(e) => updateVariation(i, "stock", e.target.value)}
            placeholder="0"
            className={styles.input}
          />
          <button
            type="button"
            className={styles.varRemoveBtn}
            onClick={() => removeVariation(i)}
          >
            Remove
          </button>
        </div>
      ))}

      <button type="button" className={styles.addVarBtn} onClick={addVariation}>
        + Add Variation
      </button>
    </div>
  );
}

// ── MediaTab ───────────────────────────────────────────────────────
function MediaTab({ form, handleImageUpload, handleImageRemove, setMainImage }) {
  return (
    <div className={styles.mediaWrap}>
      <p className={styles.tabHint}>
        ⭐ Star click karo to cover image set karo · Max 5 images
      </p>

      <div className={styles.imgGrid}>
        {form.images.map((img, i) => (
          <ImageBox
            key={i}
            index={i}
            image={img}
            onUpload={handleImageUpload}
            onRemove={handleImageRemove}
            onSetMain={setMainImage}
          />
        ))}

        {/* Add slot — sirf jab 5 se kam ho */}
        {form.images.length < 5 && (
          <label className={styles.imgAddSlot}>
            <input
              type="file"
              accept="image/*"
              multiple
              className={styles.hiddenInput}
              onChange={(e) => handleImageUpload(Array.from(e.target.files))}
            />
            <span className={styles.addSlotIcon}>+</span>
            <span className={styles.addSlotLabel}>Add</span>
          </label>
        )}
      </div>
    </div>
  );
}

// ── Field helper ───────────────────────────────────────────────────
function Field({ label, children, span }) {
  return (
    <div className={`${styles.field} ${span === 2 ? styles.fieldSpan2 : ""}`}>
      {label && <label className={styles.fieldLabel}>{label}</label>}
      {children}
    </div>
  );
}
