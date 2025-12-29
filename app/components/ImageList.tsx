"use client";

import { ImageData } from "@/lib/types";
import ImageCard from "./ImageCard";
import { useEffect } from "react";

interface ImageListProps {
  images: ImageData[];
}

export default function ImageList({ images }: ImageListProps) {
  useEffect(() => {
    console.log("📸 ImageList 组件已加载");
    console.log("图片数量:", images.length);

    if (images.length > 0) {
      console.log("第一张图片信息:", {
        id: images[0].id,
        description: images[0].value?.substring(0, 50) + "...",
      });
    }
  }, [images]);

  if (images.length === 0) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "4rem",
          color: "white",
          fontSize: "1.2rem",
        }}
      >
        暂无图片数据，请先运行{" "}
        <code
          style={{
            background: "rgba(0,0,0,0.2)",
            padding: "0.25rem 0.5rem",
            borderRadius: "4px",
          }}
        >
          npm run seed
        </code>{" "}
        导入数据
      </div>
    );
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
        gap: "2rem",
        padding: "1rem",
      }}
    >
      {images.map((image) => (
        <ImageCard key={image.id} image={image} />
      ))}
    </div>
  );
}
