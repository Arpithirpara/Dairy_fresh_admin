"use client";

import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import styles from "./crop_modal.module.css";

export default function ImageCropModal({ imageSrc, onCancel, onUseImage, aspect = 1 }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const getCroppedImage = async () => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const { width, height, x, y } = croppedAreaPixels;

    canvas.width = width;
    canvas.height = height;

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.translate(-width / 2, -height / 2);

    ctx.drawImage(image, -x, -y);
    ctx.restore();

    return canvas.toDataURL("image/jpeg", 0.9);
  };

  const createImage = (url) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });

  const handleUseImage = async () => {
    const croppedDataUrl = await getCroppedImage();
    onUseImage(croppedDataUrl);
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>

        <div className={styles.cropArea}>
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onRotationChange={setRotation}
            onCropComplete={onCropComplete}
          />
        </div>

        <div className={styles.controls}>

          <div className={styles.zoomBtns}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setZoom((z) => Math.min(z + 0.1, 3))}
              title="Zoom in"
            >
              ⊕
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setZoom((z) => Math.max(z - 0.1, 1))}
              title="Zoom out"
            >
              ⊖
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setRotation((r) => (r + 90) % 360)}
              title="Rotate"
            >
              ↻
            </button>
          </div>

          <div className={styles.previewWrap}>
            <span>Preview:</span>
            <div className={styles.previewThumb}>
              <img src={imageSrc} alt="preview" />
            </div>
          </div>

          <div className={styles.actionBtns}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onCancel}
            >
              ✕ Cancel
            </button>
            <button
              type="button"
              className={styles.useBtn}
              onClick={handleUseImage}
            >
              ✓ Use Image
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
