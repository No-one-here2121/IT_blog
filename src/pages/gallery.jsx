import { useState, useMemo } from "react";
import { useBlog } from "../context/BlogContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import MultiImageUploader, {
  uploadMultiImages,
  formatImagesToMarkdown,
  extractImagesFromPost,
} from "../components/MultiImageUploader";

const GALLERY_TAGS = [
  { id: "all", label: "✨ Tất cả" },
  { id: "desksetup", label: "🖥️ Góc làm việc (#desksetup)" },
  { id: "goclaptrinh", label: "⌨️ Góc lập trình (#goclaptrinh)" },
  { id: "devlife", label: "☕ Đời sống Dev (#devlife)" },
  { id: "chiaseanh", label: "📸 Nhiếp ảnh (#chiaseanh)" },
  { id: "meme", label: "🎭 Meme công nghệ (#meme)" }
];

export default function GalleryPage({ onNavigate }) {
  const { posts, toggleLike, createPost } = useBlog();
  const { currentUser, requireAuth } = useAuth();
  const { addToast } = useToast();

  const [activeTag, setActiveTag] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Modal Đăng ảnh riêng cho Góc Ngoài Lề (Flickr-style, hỗ trợ nhiều ảnh + mô tả từng ảnh)
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [photoTitle, setPhotoTitle] = useState("");
  const [photoCategory, setPhotoCategory] = useState("desksetup");
  const [photoDescription, setPhotoDescription] = useState("");
  const [gearSetup, setGearSetup] = useState("");
  const [galleryItems, setGalleryItems] = useState([]);
  const [uploading, setUploading] = useState(false);

  const getCatName = (post) =>
    typeof post?.category === "string" ? post.category : (post?.category?.name || "");
  const getTagName = (tag) =>
    typeof tag === "string" ? tag : (tag?.name || "");

  // Lọc các bài viết thuộc chuyên mục "Ngoài Lề" hoặc có hình ảnh / tag ngoài lề
  const offTopicPosts = useMemo(() => {
    return posts.filter((p) => {
      const catLower = getCatName(p).toLowerCase();
      const isOffTopicCat = catLower.includes("ngoài lề") || catLower.includes("ngoai le");
      const hasOffTopicTag = (p.tags || []).some((t) =>
        ["ngoàilề", "ngoai-le", "desksetup", "goclaptrinh", "chiaseanh", "devlife", "meme"].includes(getTagName(t).toLowerCase().replace("#", ""))
      );
      // Hoặc bài viết có ảnh cover đẹp
      const hasCover = Boolean(p.coverImage || p.cover_image);
      return (isOffTopicCat || hasOffTopicTag) && hasCover;
    });
  }, [posts]);

  // Bộ lọc theo tag và từ khóa tìm kiếm
  const filteredItems = useMemo(() => {
    return offTopicPosts.filter((item) => {
      if (activeTag !== "all") {
        const hasTag = (item.tags || []).some((t) =>
          getTagName(t).toLowerCase().replace("#", "") === activeTag.toLowerCase()
        );
        if (!hasTag) return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const titleMatch = (item.title || "").toLowerCase().includes(q);
        const excerptMatch = (item.excerpt || "").toLowerCase().includes(q);
        const authorMatch = (item.author?.name || "").toLowerCase().includes(q);
        if (!titleMatch && !excerptMatch && !authorMatch) return false;
      }
      return true;
    });
  }, [offTopicPosts, activeTag, search]);

  const handleLikePost = (e, postId) => {
    e.stopPropagation();
    requireAuth(
      () => {
        toggleLike(postId);
        addToast("Đã thả tim cho bức ảnh! ❤️", "success");
      },
      "Vui lòng đăng nhập để thích bài viết!"
    );
  };

  const handleShareYourPhoto = () => {
    requireAuth(() => {
      setShowUploadModal(true);
    }, "Vui lòng đăng nhập để đăng ảnh lên Góc ngoài lề!");
  };

  const handleSubmitPhoto = async (e) => {
    e.preventDefault();
    if (!photoTitle.trim()) {
      addToast("Vui lòng nhập tiêu đề bức ảnh hoặc bộ ảnh!", "warning");
      return;
    }
    if (galleryItems.length === 0) {
      addToast("Vui lòng chọn ít nhất 1 ảnh (hoặc dán link ảnh)!", "warning");
      return;
    }

    setUploading(true);
    try {
      const uploadedImages = await uploadMultiImages(galleryItems);
      if (uploadedImages.length === 0) {
        addToast("Chưa có hình ảnh hợp lệ để đăng tải!", "warning");
        setUploading(false);
        return;
      }

      const finalCoverUrl = uploadedImages[0].url;
      const tagsList = ["ngoàilề", photoCategory];
      if (gearSetup.trim()) {
        tagsList.push("setup", "gear");
      }

      let markdownContent = "";
      if (photoDescription.trim()) {
        markdownContent += `${photoDescription.trim()}\n\n`;
      }
      markdownContent += `${formatImagesToMarkdown(uploadedImages, photoTitle.trim())}\n\n`;
      if (gearSetup.trim()) {
        markdownContent += `### ⚙️ Thông số & Trang thiết bị (Gear / Setup)\n${gearSetup.trim()}\n`;
      }

      const postPayload = {
        title: photoTitle.trim(),
        category: "Ngoài Lề",
        tags: tagsList,
        coverImage: finalCoverUrl,
        cover_image: finalCoverUrl,
        excerpt: photoDescription.trim().slice(0, 160) || uploadedImages[0].caption || photoTitle.trim(),
        content: markdownContent,
        status: "approved"
      };

      const created = await createPost(postPayload);
      if (created) {
        addToast(`Đã đăng tải ${uploadedImages.length} ảnh lên Góc ngoài lề thành công! 📸🎉`, "success");
        setPhotoTitle("");
        setPhotoDescription("");
        setGearSetup("");
        setGalleryItems([]);
        setShowUploadModal(false);
        setActiveTag(photoCategory);
      }
    } catch (err) {
      console.error("Lỗi khi đăng ảnh:", err);
      addToast(err?.message || "Không thể đăng ảnh lúc này. Vui lòng thử lại sau!", "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      {/* Header Banner phong cách Flickr / Gallery */}
      <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-amber-500/10 via-base-100 to-rose-500/10 border border-base-300 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
            <span>📸</span> Flickr Dev & Góc Ngoài Lề (#ngoài-lề)
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-base-content tracking-tight">
            Góc Chia Sẻ Ngoài Lề & Thư Viện Ảnh
          </h1>
          <p className="text-xs sm:text-sm text-base-content/70 max-w-xl">
            Không gian thư giãn dành riêng cho cộng đồng lập trình viên: Khoe góc làm việc (desk setup), bàn phím cơ, góc cà phê săn bug, những bức ảnh đời sống và meme vui vẻ bên ngoài dòng code khô khan!
          </p>
        </div>

        <button
          type="button"
          onClick={handleShareYourPhoto}
          className="btn btn-primary text-white font-bold rounded-2xl shadow-md hover:scale-105 active:scale-95 transition-all text-xs sm:text-sm gap-2 shrink-0 px-6"
        >
          <span>📸</span>
          <span>Đăng ảnh góc làm việc ngay</span>
        </button>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-base-200">
        <div className="flex flex-wrap items-center gap-2">
          {GALLERY_TAGS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTag(t.id)}
              className={`btn btn-xs sm:btn-sm rounded-xl font-bold transition-all ${
                activeTag === t.id
                  ? "btn-primary text-white shadow-xs"
                  : "btn-ghost text-base-content/70 hover:text-base-content"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-60">
          <input
            type="text"
            placeholder="Tìm ảnh hoặc tác giả..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input input-sm input-bordered w-full rounded-xl pl-8 text-xs"
          />
          <span className="absolute left-2.5 top-2 text-xs text-base-content/50">🔍</span>
        </div>
      </div>

      {/* Flickr-Style Masonry Photo Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-base-100 rounded-3xl border border-dashed border-base-300 p-8 space-y-3">
          <span className="text-5xl">📷</span>
          <h3 className="font-bold text-base text-base-content">Chưa có bài viết ảnh nào trong mục này</h3>
          <p className="text-xs text-base-content/60 max-w-sm mx-auto">
            Hãy là người đầu tiên đăng tải bộ ảnh góc làm việc hoặc chia sẻ khoảnh khắc đời sống lập trình viên!
          </p>
          <button
            type="button"
            onClick={handleShareYourPhoto}
            className="btn btn-sm btn-primary text-white font-bold rounded-xl"
          >
            📸 Đăng ảnh đầu tiên
          </button>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {filteredItems.map((item) => {
            const cover = item.coverImage || item.cover_image;
            const likesCount = Array.isArray(item.likes) ? item.likes.length : (item.likes_count || 0);
            const isLiked = currentUser && Array.isArray(item.likes) && item.likes.some((u) => String(u) === String(currentUser.id));

            return (
              <div
                key={item.id}
                onClick={() => { setSelectedItem(item); setLightboxIndex(0); }}
                className="break-inside-avoid card bg-base-100 border border-base-300 rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-xl transition-all duration-300 cursor-pointer group relative"
              >
                {/* Photo with hover vignette overlay */}
                <div className="relative overflow-hidden bg-base-300">
                  <img
                    src={cover}
                    alt={item.title}
                    className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4 flex flex-col justify-between">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={(e) => handleLikePost(e, item.id)}
                        className={`btn btn-circle btn-xs ${isLiked ? "btn-error text-white" : "btn-ghost bg-black/40 text-white hover:bg-black/60"}`}
                        title="Thả tim"
                      >
                        ❤️
                      </button>
                    </div>

                    <div className="space-y-1 text-white">
                      <div className="flex items-center gap-1.5 text-xs text-white/80">
                        <span className="badge badge-xs badge-primary text-white font-bold">
                          {getCatName(item) || "Ngoài Lề"}
                        </span>
                        <span>•</span>
                        <span>{item.readTime || "3 phút"}</span>
                      </div>
                      <h3 className="font-bold text-sm leading-snug line-clamp-2 drop-shadow-sm">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Info Bar dưới ảnh */}
                <div className="p-3.5 flex items-center justify-between text-xs border-t border-base-200">
                  <div className="flex items-center gap-2 truncate">
                    <img
                      src={item.author?.avatar || "https://api.dicebear.com/7.x/bottts/svg?seed=dev"}
                      alt={item.author?.name}
                      className="w-6 h-6 rounded-full bg-base-300 object-cover"
                    />
                    <span className="font-semibold text-base-content/80 text-[11px] truncate">
                      {item.author?.name || "Tác giả"}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-base-content/60">
                    <span className="flex items-center gap-1">
                      <span>❤️</span>
                      <span>{likesCount}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <span>💬</span>
                      <span>{item.comments_count || item.comments?.length || 0}</span>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Flickr Quick-View Lightbox Modal (supports multi-photo albums with captions) */}
      {selectedItem && (() => {
        const albumImages = extractImagesFromPost(selectedItem);
        const safeIdx = Math.min(lightboxIndex, Math.max(0, albumImages.length - 1));
        const activePhoto = albumImages[safeIdx] || { url: selectedItem.coverImage || selectedItem.cover_image, caption: selectedItem.title };

        return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-fade-in"
          onClick={(e) => { if (e.target === e.currentTarget) { setSelectedItem(null); setLightboxIndex(0); } }}
        >
          <div className="relative w-full max-w-4xl bg-base-100 rounded-3xl shadow-2xl border border-base-300 overflow-hidden flex flex-col lg:flex-row max-h-[92vh]">
            {/* Cột hiển thị ảnh lớn */}
            <div className="lg:w-3/5 bg-black/95 flex flex-col items-center justify-center p-4 relative min-h-[300px]">
              <img
                src={activePhoto.url}
                alt={activePhoto.caption || selectedItem.title}
                className="max-h-[72vh] w-auto max-w-full object-contain rounded-xl"
              />
              {albumImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((i) => (i - 1 + albumImages.length) % albumImages.length)}
                    className="btn btn-sm btn-circle bg-black/60 border-white/20 text-white hover:bg-black/80 absolute left-3 top-1/2 -translate-y-1/2"
                    title="Ảnh trước"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((i) => (i + 1) % albumImages.length)}
                    className="btn btn-sm btn-circle bg-black/60 border-white/20 text-white hover:bg-black/80 absolute right-3 top-1/2 -translate-y-1/2"
                    title="Ảnh tiếp"
                  >
                    ›
                  </button>
                  <span className="badge badge-sm bg-black/70 text-white border-white/20 font-bold absolute top-3 left-3">
                    {safeIdx + 1} / {albumImages.length}
                  </span>
                </>
              )}
              {activePhoto.caption && (
                <p className="text-xs text-white/85 text-center mt-2 px-3 italic max-w-full line-clamp-2">
                  {activePhoto.caption}
                </p>
              )}
            </div>

            {/* Cột thông tin & bình luận nhanh */}
            <div className="lg:w-2/5 p-6 flex flex-col justify-between space-y-4 overflow-y-auto">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-base-200">
                  <div className="flex items-center gap-2">
                    <img
                      src={selectedItem.author?.avatar || "https://api.dicebear.com/7.x/bottts/svg?seed=author"}
                      alt={selectedItem.author?.name}
                      className="w-9 h-9 rounded-full bg-base-300 object-cover border border-base-300"
                    />
                    <div>
                      <h4 className="font-bold text-xs text-base-content">{selectedItem.author?.name || "Tác giả"}</h4>
                      <p className="text-[10px] text-base-content/50">@{selectedItem.author?.username || "dev"}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedItem(null)}
                    className="btn btn-sm btn-circle btn-ghost"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3 pt-3">
                  <span className="badge badge-primary text-white font-bold text-xs">
                    {getCatName(selectedItem) || "Ngoài Lề"}
                  </span>
                  <h2 className="text-lg font-black text-base-content leading-snug">
                    {selectedItem.title}
                  </h2>
                  <p className="text-xs text-base-content/75 leading-relaxed whitespace-pre-wrap">
                    {selectedItem.excerpt || selectedItem.content?.slice(0, 200) || "Khoảnh khắc tuyệt vời được chia sẻ trong cộng đồng ngoài lề IT Blog."}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {(selectedItem.tags || []).map((t, idx) => {
                      const tagLabel = getTagName(t);
                      return (
                        <span key={`${tagLabel}-${idx}`} className="badge badge-xs badge-outline">
                          #{tagLabel}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-base-200 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={(e) => handleLikePost(e, selectedItem.id)}
                  className="btn btn-sm btn-outline gap-1.5 text-xs font-bold"
                >
                  <span>❤️</span>
                  <span>{Array.isArray(selectedItem.likes) ? selectedItem.likes.length : (selectedItem.likes_count || 0)} Thích</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedItem(null);
                    onNavigate && onNavigate("post_detail", { postId: selectedItem.id });
                  }}
                  className="btn btn-sm btn-primary text-white font-bold text-xs px-4 rounded-xl"
                >
                  Xem toàn bộ bài viết →
                </button>
              </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* Flickr-Style Dedicated Photo Upload Modal */}
      {showUploadModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-fade-in"
          onClick={(e) => {
            if (!uploading && e.target === e.currentTarget) setShowUploadModal(false);
          }}
        >
          <div className="relative w-full max-w-2xl bg-base-100 rounded-3xl shadow-2xl border border-base-300 overflow-hidden flex flex-col max-h-[92vh]">
            {/* Header Modal */}
            <div className="p-5 border-b border-base-200 flex items-center justify-between bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-transparent">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-rose-500 text-white flex items-center justify-center text-xl font-bold shadow-xs">
                  📸
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-base sm:text-lg text-base-content">
                      Đăng Ảnh Lên Góc Ngoài Lề
                    </h3>
                    <span className="badge badge-sm badge-warning text-amber-950 font-bold">
                      Flickr Dev
                    </span>
                  </div>
                  <p className="text-[11px] text-base-content/60">
                    Khoe góc setup, bàn phím cơ, đời sống lập trình hoặc meme vui vẻ
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !uploading && setShowUploadModal(false)}
                disabled={uploading}
                className="btn btn-sm btn-circle btn-ghost"
              >
                ✕
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={handleSubmitPhoto} className="p-5 space-y-4 overflow-y-auto">
              {/* Bộ ảnh (hỗ trợ tải nhiều ảnh + mô tả cho từng ảnh) */}
              <div>
                <label className="block text-xs font-bold text-base-content/80 mb-1.5">
                  Hình ảnh bài đăng ({galleryItems.length} ảnh) <span className="text-error">*</span>
                </label>
                <MultiImageUploader
                  items={galleryItems}
                  onChange={setGalleryItems}
                  onError={(msg) => addToast(msg, "warning")}
                  disabled={uploading}
                />
              </div>

              {/* Tiêu đề bài đăng ảnh */}
              <div>
                <label className="block text-xs font-bold text-base-content/80 mb-1">
                  Tiêu đề bức ảnh / Bộ ảnh <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={photoTitle}
                  onChange={(e) => setPhotoTitle(e.target.value)}
                  placeholder="Ví dụ: Góc làm việc tối giản đón năm mới 2026, Phím cơ custom 75%..."
                  className="input input-sm input-bordered w-full text-xs rounded-xl focus:input-primary font-semibold"
                  required
                />
              </div>

              {/* Chọn chủ đề ngoài lề (Pill options) */}
              <div>
                <label className="block text-xs font-bold text-base-content/80 mb-1.5">
                  Chủ đề góc ngoài lề:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {GALLERY_TAGS.filter((t) => t.id !== "all").map((tag) => (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => setPhotoCategory(tag.id)}
                      className={`btn btn-xs sm:btn-sm rounded-xl font-bold transition-all text-[11px] sm:text-xs justify-start ${
                        photoCategory === tag.id
                          ? "btn-primary text-white shadow-xs"
                          : "btn-outline border-base-300 text-base-content/80"
                      }`}
                    >
                      {tag.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mô tả / Cảm nghĩ */}
              <div>
                <label className="block text-xs font-bold text-base-content/80 mb-1">
                  Mô tả & Câu chuyện đằng sau bức ảnh (Tùy chọn)
                </label>
                <textarea
                  value={photoDescription}
                  onChange={(e) => setPhotoDescription(e.target.value)}
                  placeholder="Chia sẻ một chút về cảm xúc, góc setup này đã giúp bạn hoàn thành dự án nào, hoặc mẹo sắp xếp góc làm việc..."
                  className="textarea textarea-bordered textarea-sm w-full text-xs rounded-xl focus:textarea-primary"
                  rows={2}
                />
              </div>

              {/* Thông số Gear / Thiết bị góc setup */}
              <div>
                <label className="block text-xs font-bold text-base-content/80 mb-1">
                  ⚙️ Thông số thiết bị / Gear (Dành cho góc làm việc & phím cơ)
                </label>
                <input
                  type="text"
                  value={gearSetup}
                  onChange={(e) => setGearSetup(e.target.value)}
                  placeholder="Ví dụ: Màn Dell U2723QE, Keychron Q1, Chuột MX Master 3S, Bàn nâng hạ..."
                  className="input input-sm input-bordered w-full text-xs rounded-xl focus:input-primary"
                />
              </div>

              {/* Buttons footer */}
              <div className="pt-3 border-t border-base-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  disabled={uploading}
                  className="btn btn-sm btn-ghost rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={uploading || !photoTitle.trim() || galleryItems.length === 0}
                  className="btn btn-sm btn-primary text-white font-bold gap-1.5 rounded-xl shadow-md px-5"
                >
                  {uploading ? (
                    <>
                      <span className="loading loading-spinner loading-xs"></span>
                      <span>Đang đăng ảnh...</span>
                    </>
                  ) : (
                    <>
                      <span>📸</span>
                      <span>Đăng ảnh lên Góc Ngoài Lề</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
