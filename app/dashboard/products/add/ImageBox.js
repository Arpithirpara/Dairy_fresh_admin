import { useRef, useState } from "react";
import styles from "./add.module.css";
import ImageCropModal from "../../components/imgcrop";
import { dataUrlToFile, readFileAsDataUrl } from "../../components/imageCropUtils";

export function ImageBox({ index, image, onUpload, onRemove, onSetMain }) {
  const inputRef = useRef();
  const [dragging, setDragging] = useState(false);
  const [cropImage, setCropImage] = useState(null);
  const [selectedFileName, setSelectedFileName] = useState("product-image.jpg");

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setSelectedFileName(file.name || "product-image.jpg");
    readFileAsDataUrl(file).then(setCropImage);
  };

  const handleUseCroppedImage = (imageDataUrl) => {
    const file = dataUrlToFile(imageDataUrl, selectedFileName);
    onUpload([file]);
    setCropImage(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const isMain = index === 0;

  return (
    <div
      className={[
        styles.imgBox,
        isMain ? styles.imgBoxMain : "",
        image ? styles.imgBoxFilled : "",
        dragging ? styles.imgBoxDrag : "",
      ].join(" ").trim()}
      onDrop={handleDrop}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onClick={() => !image && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className={styles.hiddenInput}
        onChange={(e) => handleFile(e.target.files[0])}
      />

      {image ? (
        <>
          <img
            src={image.preview}
            alt={`product-${index + 1}`}
            className={styles.imgBoxThumb}
          />

          <button
            type="button"
            title={isMain ? "Main image" : "Set as main"}
            className={`${styles.starBtn} ${isMain ? styles.starBtnActive : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              onSetMain(index);
            }}
          >
            {isMain ? "★" : "☆"}
          </button>

          {isMain && <span className={styles.mainBadge}>Main</span>}

          <button
            type="button"
            className={styles.imgRemoveBtn}
            title="Remove"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(index);
            }}
          >
            x
          </button>

          <div
            className={styles.imgOverlay}
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
          >
            Change
          </div>
        </>
      ) : (
        <div className={styles.imgPlaceholder}>
          <div className={styles.imgPlaceholderIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="1.4"
              strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          </div>
          <p className={styles.imgPlaceholderText}>
            {isMain ? "Cover image" : "Add image"}
          </p>
          <p className={styles.imgPlaceholderHint}>
            {dragging ? "Drop here!" : "Click or drag"}
          </p>
        </div>
      )}

      {cropImage && (
        <ImageCropModal
          imageSrc={cropImage}
          onCancel={() => setCropImage(null)}
          onUseImage={handleUseCroppedImage}
          aspect={1}
        />
      )}
    </div>
  );
}
