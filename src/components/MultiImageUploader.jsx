import { useRef, useState } from "react";
import { api } from "../services/api";

export function resolveUploadedImageUrl(rawUrl) {
  if (!rawUrl) return "";
  if (rawUrl.startsWith("http") || rawUrl.startsWith("data:")) return rawUrl;
  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";
  const originBase = apiBase.startsWith("http")
    ? new URL(apiBase).origin
    : window.location.origin;
  return new URL(rawUrl, originBase).toString();
}

export async function uploadMultiImages(items) {
  const results = [];
  for (const item of items) {
    let url = (item.url || "").trim();
    if (item.file) {
      const uploadRes = await api.uploads.uploadImage(item.file);
      if (!uploadRes?.url) {
        throw new Error(`Máy chủ không trả về đường dẫn cho ảnh "${item.file.name}".`);
      }
      url = resolveUploadedImageUrl(uploadRes.url);
    }
    if (url) {
      results.push({
        url,
        caption: (item.caption || "").trim(),
        paragraph: (item.paragraph || "").trim(),
      });
    }
  }
  return results;
}

export function formatImagesToMarkdown(uploadedItems, fallbackTitle = "Ảnh") {
  return uploadedItems
    .map((img, idx) => {
      const alt = (img.caption || `${fallbackTitle} - Ảnh ${idx + 1}`).replace(/[[\]]/g, "");
      const imgMd = `![${alt}](${img.url})`;
      return img.paragraph ? `${img.paragraph}\n\n${imgMd}` : imgMd;
    })
    .join("\n\n");
}

export function extractImagesFromPost(post) {
  if (!post) return [];
  const content = String(post.content || "");
  const regex = /!\[([^\]]*)\]\(([^)\s]+)\)(?:\s*\r?\n\s*\*([^*]+)\*)?/g;
  const items = [];
  let match;
  while ((match = regex.exec(content)) !== null) {
    items.push({
      url: match[2],
      caption: (match[3] || match[1] || "").trim(),
    });
  }
  if (items.length === 0) {
    const cover = post.coverImage || post.cover_image;
    if (cover) items.push({ url: cover, caption: post.title || "" });
  }
  return items;
}

export default function MultiImageUploader({
  items,
  onChange,
  onError,
  disabled = false,
  maxFiles = 20,
}) {
  const fileInputRef = useRef(null);
  const [urlDraft, setUrlDraft] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const addFiles = (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const valid = [];
    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        onError && onError(`"${file.name}" không phải là tệp hình ảnh.`);
        continue;
      }
      if (file.size > 8 * 1024 * 1024) {
        onError && onError(`Ảnh "${file.name}" vượt quá 8MB.`);
        continue;
      }
      valid.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        preview: URL.createObjectURL(file),
        url: "",
        caption: "",
        paragraph: "",
      });
    }

    if (valid.length === 0) return;
    const next = [...items, ...valid].slice(0, maxFiles);
    if (items.length + valid.length > maxFiles && onError) {
      onError(`Tối đa ${maxFiles} ảnh cho mỗi lần đăng.`);
    }
    onChange(next);
  };

  const addUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith("/")) {
      onError && onError("Vui lòng nhập đường dẫn URL ảnh hợp lệ (http/https).");
      return;
    }
    if (items.length >= maxFiles) {
      onError && onError(`Tối đa ${maxFiles} ảnh cho mỗi lần đăng.`);
      return;
    }
    onChange([
      ...items,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file: null,
        preview: trimmed,
        url: trimmed,
        caption: "",
        paragraph: "",
      },
    ]);
    setUrlDraft("");
  };

  const updateField = (id, field, value) => {
    onChange(items.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
  };

  const removeItem = (id) => {
    const target = items.find((it) => it.id === id);
    if (target?.file && target.preview?.startsWith("blob:")) {
      URL.revokeObjectURL(target.preview);
    }
    onChange(items.filter((it) => it.id !== id));
  };

  const moveItem = (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        disabled={disabled}
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = "";
        }}
        className="hidden"
      />

      <div
        onClick={() => !disabled && fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!disabled) addFiles(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1.5 ${
          isDragging
            ? "border-primary bg-primary/10"
            : "border-base-300 hover:border-primary/60 bg-base-200/30 hover:bg-base-200/60"
        }`}
      >
        <span className="text-xl">📷</span>
        <p className="text-xs font-bold text-base-content">
          Kéo thả nhiều ảnh vào đây hoặc <span className="text-primary underline">bấm để chọn ảnh</span>
        </p>
        <p className="text-[11px] text-base-content/50">
          JPG, PNG, GIF, WebP (tối đa 8MB/ảnh, tối đa {maxFiles} ảnh)
        </p>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={urlDraft}
          disabled={disabled}
          onChange={(e) => setUrlDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addUrl();
            }
          }}
          placeholder="Hoặc dán link ảnh online (https://...) rồi bấm Thêm"
          className="input input-bordered input-xs sm:input-sm flex-1 rounded-xl text-xs"
        />
        <button
          type="button"
          disabled={disabled || !urlDraft.trim()}
          onClick={addUrl}
          className="btn btn-xs sm:btn-sm btn-outline btn-primary rounded-xl font-bold shrink-0"
        >
          + Thêm URL
        </button>
      </div>

      {items.length > 0 && (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="flex gap-3 items-start p-2.5 rounded-2xl bg-base-200/50 border border-base-300"
            >
              <img
                src={item.preview}
                alt={`Ảnh ${idx + 1}`}
                className="w-16 h-16 rounded-xl object-cover border border-base-300 shrink-0 bg-base-300"
              />
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-base-content/70">
                    Ảnh #{idx + 1} {idx === 0 && <span className="badge badge-xs badge-primary text-white ml-1">Bìa</span>}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={disabled || idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      className="btn btn-xs btn-ghost px-1.5"
                      title="Di chuyển lên"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={disabled || idx === items.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      className="btn btn-xs btn-ghost px-1.5"
                      title="Di chuyển xuống"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => removeItem(item.id)}
                      className="btn btn-xs btn-ghost text-error px-1.5"
                      title="Xóa ảnh"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  disabled={disabled}
                  value={item.paragraph || ""}
                  onChange={(e) => updateField(item.id, "paragraph", e.target.value)}
                  placeholder={`Đoạn văn hiển thị TRƯỚC ảnh #${idx + 1} (tùy chọn — bỏ trống nếu ảnh thuộc đoạn trên)...`}
                  className="textarea textarea-bordered textarea-xs w-full rounded-lg text-xs leading-snug"
                />
                <input
                  type="text"
                  disabled={disabled}
                  value={item.caption}
                  onChange={(e) => updateField(item.id, "caption", e.target.value)}
                  placeholder={`Chú thích ngắn dưới ảnh #${idx + 1}...`}
                  className="input input-bordered input-xs w-full rounded-lg text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
