import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { actresses } from "../data/actressData";
import "../styles/ActressStyle.css";

const ITEMS_PER_PAGE = 12;

const GalleryPage = () => {
  const { slug } = useParams();
  const [actress, setActress] = useState(null);
  const [activeTab, setActiveTab] = useState("photos");
  const [favorites, setFavorites] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);   // NEW
  const [error, setError] = useState(null);       // NEW

  const norm = (s) => (s || "").toLowerCase();
  const safeSlug = norm(slug);

  // Load actress data: try /public/data/<slug>.json, fallback to in-bundle list
  useEffect(() => {
    let mounted = true;
    const controller = new AbortController();

    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/data/${encodeURIComponent(safeSlug)}.json`, {
          signal: controller.signal,
          cache: "force-cache",
        });
        if (!res.ok) throw new Error(`JSON not found for ${safeSlug}`);
        const json = await res.json();
        if (mounted) setActress(json);
      } catch {
        const found = actresses.find((a) => norm(a.slug) === safeSlug) || null;
        if (mounted) setActress(found);
        if (!found) setError("Not found");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    run();
    setPage(1); // reset when slug changes

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [safeSlug]);

  // Load favorites
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("favorites") || "[]");
    setFavorites(Array.isArray(stored) ? stored : []);
  }, []);

  // Persist favorites
  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  const isFavorited = (url) => favorites.includes(url);
  const toggleFavorite = (url) =>
    setFavorites((prev) => (prev.includes(url) ? prev.filter((f) => f !== url) : [...prev, url]));

  // Pick dataset per tab + dedup
  const data = useMemo(() => {
    if (!actress) return [];
    let arr = [];
    if (activeTab === "photos") arr = actress.gallery || actress.images || [];
    else if (activeTab === "videos") arr = actress.videos || [];
    else if (activeTab === "favorites") arr = favorites || [];
    return [...new Set(arr)]; // dedup
  }, [actress, activeTab, favorites]);

  const totalPages = Math.max(1, Math.ceil(data.length / ITEMS_PER_PAGE));

  // Reset to page 1 if tab changes or page goes out of range
  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [activeTab, totalPages, page]);

  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const paginatedData = data.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Loading & error states (prevents “white page”)
  if (loading) {
    return (
      <div className="container">
        <h1 className="title skeleton-title">Loading…</h1>
        <div className="grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div className="card skeleton" key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error || !actress) {
    return (
      <div className="container">
        <h1 className="title">Actress not found.</h1>
        <Link to="/" style={{ color: "#4b0082", textDecoration: "none" }}>
          ← Back
        </Link>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="title">{actress.name}'s Gallery</h1>

      <Link
        to="/"
        style={{
          marginBottom: 20,
          display: "inline-block",
          color: "#4b0082",
          textDecoration: "none",
        }}
      >
        ← Back
      </Link>

      {/* Tabs */}
      <div className="tab-buttons">
        {["photos", "videos", "favorites"].map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? "tab active" : "tab"}
            onClick={() => {
              setActiveTab(tab);
              setPage(1);
            }}
          >
            {tab === "photos" && "📸 Photos"}
            {tab === "videos" && "🎥 Videos"}
            {tab === "favorites" && "❤️ Favorites"}
          </button>
        ))}
      </div>

      {/* Photos */}
      {activeTab === "photos" && (
        <div className="grid">
          {paginatedData.map((img, i) => (
            <div className="card gallery-item-card" key={`${img}-${i}`}>
              <a href={img} target="_blank" rel="noopener noreferrer" className="images">
                <img src={img} alt={`Gallery ${startIndex + i + 1}`} loading="lazy" />
              </a>
              <button
                className={`fav-button ${isFavorited(img) ? "favorited" : ""}`}
                onClick={() => toggleFavorite(img)}
              >
                {isFavorited(img) ? "❤️" : "🤍"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Videos */}
      {activeTab === "videos" && (
        <div className="video-section">
          {paginatedData.map((video, i) => (
            <div className="video-wrapper" key={`${video}-${i}`}>
              <video controls preload="metadata">
                <source src={video} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
              <button
                className={`fav-button ${isFavorited(video) ? "favorited" : ""}`}
                onClick={() => toggleFavorite(video)}
              >
                {isFavorited(video) ? "❤️" : "🤍"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Favorites */}
      {activeTab === "favorites" && (
        <div className="favorites-grid">
          {favorites.length === 0 ? (
            <p>No favorites added yet.</p>
          ) : (
            paginatedData.map((favUrl, i) => {
              const isImage = /\.(jpeg|jpg|gif|png|heic|webp)$/i.test(favUrl);
              return (
                <div className="card gallery-item-card" key={`${favUrl}-${i}`}>
                  {isImage ? (
                    <a href={favUrl} target="_blank" rel="noopener noreferrer" className="images">
                      <img src={favUrl} alt={`Favorite ${startIndex + i + 1}`} loading="lazy" />
                    </a>
                  ) : (
                    <div className="video-wrapper">
                      <video controls preload="metadata">
                        <source src={favUrl} type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  )}
                  <button
                    className={`fav-button ${isFavorited(favUrl) ? "favorited" : ""}`}
                    onClick={() => toggleFavorite(favUrl)}
                  >
                    {isFavorited(favUrl) ? "❤️" : "🤍"}
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Pagination */}
      {data.length > 0 && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            ◀ Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              className={page === i + 1 ? "tab active" : "tab"}
              onClick={() => setPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
            Next ▶
          </button>
        </div>
      )}
    </div>
  );
};

export default GalleryPage;
