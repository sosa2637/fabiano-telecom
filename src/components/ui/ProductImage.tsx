"use client";

import React, { useState } from "react";
import { Smartphone, Package } from "lucide-react";

interface ProductImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  containerClassName?: string;
  aspectRatio?: "square" | "video" | "auto";
  priority?: boolean;
}

export default function ProductImage({
  src,
  alt,
  className = "",
  containerClassName = "",
  aspectRatio = "square",
  priority = false,
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const aspectClass =
    aspectRatio === "square"
      ? "aspect-square"
      : aspectRatio === "video"
      ? "aspect-video"
      : "";

  // Older inventory records store only the Unsplash photo identifier.
  // Restore the image host so these products do not render broken images.
  const imageSrc =
    src && /^photo-[a-zA-Z0-9-]+$/.test(src.trim())
      ? `https://images.unsplash.com/${src.trim()}?auto=format&fit=crop&w=900&q=85`
      : src;

  if (!imageSrc || hasError) {
    return (
      <div
        className={`w-full ${aspectClass} bg-gradient-to-br from-slate-100 to-slate-200/80 rounded-2xl flex flex-col items-center justify-center p-4 text-slate-400 select-none border border-slate-200/60 ${containerClassName}`}
      >
        <div className="h-12 w-12 rounded-2xl bg-white/80 shadow-sm border border-slate-200/50 flex items-center justify-center text-blue-600 mb-2">
          <Smartphone className="h-6 w-6 stroke-[1.5]" />
        </div>
        <span className="text-[10px] font-bold tracking-tight text-slate-500 uppercase text-center line-clamp-1 max-w-[90%]">
          {alt || "Fabiano Telecom"}
        </span>
        <span className="text-[9px] text-slate-400 mt-0.5">Photo à confirmer</span>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full ${aspectClass} overflow-hidden bg-white flex items-center justify-center ${containerClassName}`}
    >
      {isLoading && (
        <div className="absolute inset-0 bg-slate-100 animate-pulse flex items-center justify-center">
          <Package className="h-6 w-6 text-slate-300 animate-bounce" />
        </div>
      )}
      <img
        src={imageSrc}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
        className={`w-full h-full object-contain transition-transform duration-300 ${
          isLoading ? "opacity-0 scale-95" : "opacity-100 scale-100"
        } ${className}`}
      />
    </div>
  );
}
