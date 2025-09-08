import React from "react";
import { Link } from "react-router-dom";
import "../styles/ActressStyle.css";

const ActressCard = ({ name, imageSrc, slug }) => {
  const safeSlug = String(slug || "").trim().toLowerCase();

  const prefetchProfile = () => {
    // Warm the cache; file should live in public/data/<slug>.json
    fetch(`/data/${encodeURIComponent(safeSlug)}.json`, { cache: "force-cache" }).catch(() => {});
  };

  const onImgError = (e) => {
    e.currentTarget.src = "/placeholder-thumb.jpg"; // fallback image
  };

  return (
    <Link
      to={`/gallery/${encodeURIComponent(safeSlug)}`}
      className="card"
      onMouseEnter={prefetchProfile}
    >
      <img
        src={imageSrc}
        alt={name}
        loading="lazy"   // ✅ native lazy loading
        onError={onImgError}
      />
      <div className="card-name">{name}</div>
    </Link>
  );
};

export default ActressCard;
