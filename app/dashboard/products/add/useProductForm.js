import { useState } from "react";
import { useRouter } from "next/navigation";
import API_URL from "../../../../config";

const emptyForm = {
  pname: "",
  slug: "",
  categoryId: "",
  pcategory: "",
  psubcategory: "",
  p_price: "",
  pstock: "",
  pweight: "",
  pweightUnit: "g",
  pdiscount: "",
  pdescription: "",
  images: [],
  variations: [],
};

export function useProductForm() {
  const router = useRouter();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  const handleImageUpload = (files) => {
    const newItems = Array.from(files).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      url: "",
    }));
    setForm((current) => ({
      ...current,
      images: [...current.images, ...newItems].slice(0, 5),
    }));
  };

  const handleImageRemove = (index) => {
    setForm((current) => ({
      ...current,
      images: current.images.filter((_, i) => i !== index),
    }));
  };

  const setMainImage = (index) => {
    if (index === 0) return;
    setForm((current) => {
      const imgs = [...current.images];
      const [picked] = imgs.splice(index, 1);
      imgs.unshift(picked);
      return { ...current, images: imgs };
    });
  };

  const addVariation = () =>
    setForm((current) => ({
      ...current,
      variations: [...current.variations, { label: "", price: "", stock: "" }],
    }));

  const updateVariation = (index, key, value) => {
    const updated = [...form.variations];
    updated[index] = { ...updated[index], [key]: value };
    setForm((current) => ({ ...current, variations: updated }));
  };

  const removeVariation = (index) =>
    setForm((current) => ({
      ...current,
      variations: current.variations.filter((_, i) => i !== index),
    }));

  const handleSubmit = async () => {
    if (!form.pname.trim()) return alert("Product name required");
    if (!form.categoryId) return alert("Category required");

    setLoading(true);
    try {
      const uploadedUrls = await Promise.all(
        form.images.map(async (image) => {
          if (!image) return null;
          if (image.file) {
            const formData = new FormData();
            formData.append("image", image.file);
            const res = await fetch(`${API_URL}/api/product/upload`, {
              method: "POST",
              body: formData,
            });
            const data = await res.json();
            return data.url;
          }
          return image.url || null;
        })
      );

      const finalUrls = uploadedUrls.filter(Boolean);
      const { images, pcategory, ...cleanForm } = form;
      const categoryId = form.categoryId;

      const res = await fetch(`${API_URL}/api/product/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...cleanForm,
          categoryId,
          pcategory: categoryId,
          pweight: Number(form.pweight),
          pweightUnit: form.pweightUnit,
          p_img: finalUrls[0] || "",
          p_images: finalUrls.slice(1),
        }),
      });

      const result = await res.json();
      console.log("API response:", result);
      router.push("/dashboard/products");
    } catch (error) {
      console.error("Error:", error);
      alert("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    setForm,
    loading,
    handleImageUpload,
    handleImageRemove,
    setMainImage,
    addVariation,
    updateVariation,
    removeVariation,
    handleSubmit,
  };
}
