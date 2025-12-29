"use client";

import { useState, useEffect } from "react";
import { ImageData } from "@/lib/types";
import styles from "./ImageCard.module.css";

interface ImageCardProps {
  image: ImageData;
}

export default function ImageCard({ image }: ImageCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    console.log(`🖼️ ImageCard 渲染 - ID: ${image.id}`);
  }, [image.id]);

  const handleImageError = () => {
    console.error("❌ 图片加载失败:", {
      id: image.id,
      hasBase64: !!image.image_base64,
    });
    setImageError(true);
  };

  const handleFullscreenOpen = () => {
    if (!imageError) {
      console.log("🔍 打开全屏查看 - ID:", image.id);
      setIsFullscreen(true);
    }
  };

  const handleExpand = () => {
    const newState = !isExpanded;
    console.log(newState ? "📖 展开文本" : "📕 收起文本", "- ID:", image.id);
    setIsExpanded(newState);
  };

  const isLongText = image.value.length > 200;
  const displayText =
    isExpanded || !isLongText
      ? image.value
      : image.value.substring(0, 200) + "...";

  return (
    <>
      <div className={styles.card}>
        <div
          className={styles.imageContainer}
          onClick={handleFullscreenOpen}
          style={{ cursor: imageError ? "default" : "zoom-in" }}
        >
          {!imageError ? (
            <img
              src={image.image_base64}
              alt="Generated image"
              className={styles.image}
              onError={handleImageError}
            />
          ) : (
            <div className={styles.imagePlaceholder}>
              <span>🖼️</span>
              <p>图片加载失败</p>
            </div>
          )}
          {!imageError && (
            <div className={styles.imageOverlay}>
              <span className={styles.zoomIcon}>🔍</span>
            </div>
          )}
        </div>

        <div className={styles.content}>
          <p className={styles.text}>{displayText}</p>

          {isLongText && (
            <button onClick={handleExpand} className={styles.expandButton}>
              {isExpanded ? "收起" : "展开全部"}
            </button>
          )}

          <div className={styles.footer}>
            <span className={styles.date}>
              📅 {new Date(image.created_at).toLocaleString("zh-CN")}
            </span>
          </div>
        </div>
      </div>

      {/* Fullscreen Modal */}
      {isFullscreen && (
        <div
          className={styles.fullscreenModal}
          onClick={() => setIsFullscreen(false)}
        >
          <div className={styles.fullscreenContent}>
            <button
              className={styles.closeButton}
              onClick={() => setIsFullscreen(false)}
            >
              ✕
            </button>
            <img
              src={image.image_base64}
              alt="Fullscreen view"
              className={styles.fullscreenImage}
              onClick={(e) => e.stopPropagation()}
            />
            <div className={styles.fullscreenCaption}>{image.value}</div>
          </div>
        </div>
      )}
    </>
  );
}
