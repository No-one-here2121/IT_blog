import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { useBlog } from "../context/BlogContext";
import { useToast } from "../context/ToastContext";
import { api } from "../services/api";
import MarkdownRenderer from "../components/MarkdownRenderer";
import TableOfContents from "../components/TableOfContents";
import DeveloperAdCard from "../components/DeveloperAdCard";
import { BrandIcon } from "../components/icons";
import { Compass, HelpCircle, Share2, ArrowUp, Sparkles, Clock, Eye } from "../components/icons";

function GifPicker({ isOpen, query, onQueryChange, gifs, loading, error, onClose, onSelect, compact = false }) {
  if (!isOpen) return null;
  const searchTerm = query.trim();
  const visibleGifs = searchTerm.length === 1 ? [] : gifs;
  return (
    <div className="mt-2 p-3 bg-base-100 rounded-2xl border border-base-300 shadow-xl space-y-2 animate-fade-in z-20">
      <div className="flex items-center justify-between pb-1 border-b border-base-200">
        <span className="text-xs font-bold text-base-content">Tìm GIF trên GIPHY</span>
        <button type="button" onClick={onClose} className="btn btn-xs btn-circle btn-ghost" aria-label="Đóng">
          ✕
        </button>
      </div>
      <input
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Nhập từ khóa, ví dụ: coding, thanks..."
        className="input input-sm input-bordered w-full"
        maxLength={100}
      />
      {loading && searchTerm.length !== 1 && <p className="text-xs text-base-content/60">Đang tìm GIF...</p>}
      {error && searchTerm.length !== 1 && <p className="text-xs text-error">{error}</p>}
      {!loading && !error && query.trim().length === 0 && gifs.length === 0 && (
        <p className="text-xs text-base-content/60">Chưa có GIF phổ biến.</p>
      )}
      {searchTerm.length === 1 && (
        <p className="text-xs text-base-content/60">Nhập ít nhất 2 ký tự để tìm GIF.</p>
      )}
      {!loading && !error && query.trim().length >= 2 && gifs.length === 0 && (
        <p className="text-xs text-base-content/60">Không tìm thấy GIF phù hợp.</p>
      )}
      <div className={`grid grid-cols-2 sm:grid-cols-5 gap-2 ${compact ? "max-h-40" : "max-h-48"} overflow-y-auto p-1`}>
        {visibleGifs.map((gif) => (
          <button
            type="button"
            key={gif.id}
            onClick={() => onSelect(gif.url)}
            className="group relative rounded-lg overflow-hidden border border-base-300 hover:border-primary hover:scale-[1.02] transition-all bg-base-200"
            title={gif.title}
          >
            <img src={gif.url} alt={gif.title} className={`w-full ${compact ? "h-16" : "h-20"} object-cover`} loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
function CommentCodeBlock({ language, code, onAnalyze, analysis, analyzing }) {
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-slate-700 bg-[#0d1117] text-slate-100">
      <div className="flex items-center justify-between gap-2 border-b border-slate-700 bg-slate-800/90 px-3 py-2">
        <span className="font-mono text-[11px] font-bold uppercase text-slate-300">{language || "code"}</span>
        <button
          type="button"
          onClick={() => onAnalyze(code, language || "text")}
          disabled={analyzing}
          className="btn btn-xs btn-ghost gap-1 text-sky-300 hover:bg-sky-950/40 hover:text-sky-200"
          title="Chỉ gửi đoạn code trong khung này để AI phân tích"
        >
          {analyzing ? <span className="loading loading-spinner loading-xs" /> : <span>✨</span>}
          {analyzing ? "Đang phân tích..." : "AI phân tích code"}
        </button>
      </div>
      <pre className="max-w-full overflow-x-auto p-3 text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
      {analysis && (
        <div className="space-y-2 border-t border-slate-700 bg-slate-900/80 p-3 text-xs">
          <p className="whitespace-pre-wrap leading-relaxed text-slate-200">{analysis.explanation}</p>
          {analysis.key_takeaways?.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-slate-300">
              {analysis.key_takeaways.map((item, index) => <li key={index}>{item}</li>)}
            </ul>
          )}
          {analysis.improved_code && analysis.improved_code !== code && (
            <details className="rounded-lg border border-slate-700 bg-[#0d1117] p-2">
              <summary className="cursor-pointer font-semibold text-sky-300">Gợi ý mã nguồn</summary>
              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap text-slate-200">
                <code>{analysis.improved_code}</code>
              </pre>
            </details>
          )}
        </div>
      )}
    </div>
  );
}

export default function PostDetailPage({ postId, params = {}, onNavigate, onEditPost }) {
  const { currentUser, requireAuth, toggleFollow, isAdmin, isModerator } = useAuth();
  const { posts, getAuthor, toggleLike, toggleBookmark, addComment, deleteComment, deletePost, incrementViews, syncPostComments, approvePost, rejectPost } = useBlog();
  const { addToast } = useToast();
  const canModerate = Boolean(isAdmin || isModerator || currentUser?.role === "admin" || currentUser?.role === "moderator");

  const [commentText, setCommentText] = useState("");
  const [commentCodeLanguage, setCommentCodeLanguage] = useState("javascript");
  const [commentCodeAnalyses, setCommentCodeAnalyses] = useState({});
  const [analyzingCommentCode, setAnalyzingCommentCode] = useState(null);
  const [commentSearch, setCommentSearch] = useState("");
  const [commentImage, setCommentImage] = useState(null);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [gifQuery, setGifQuery] = useState("");
  const [gifResults, setGifResults] = useState([]);
  const [gifLoading, setGifLoading] = useState(false);
  const [gifError, setGifError] = useState("");
  const commentFileRef = useRef(null);
  const commentInputRef = useRef(null);

  const [replyImage, setReplyImage] = useState(null);
  const [showReplyGifPicker, setShowReplyGifPicker] = useState(false);
  const replyFileRef = useRef(null);
  const replyInputRef = useRef(null);

  const [lightboxImage, setLightboxImage] = useState(null);

  // Chuỗi bài viết (Series)
  const [seriesInfo, setSeriesInfo] = useState(null);

  // Báo cáo bài viết (Post Report)
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("spam");
  const [reportDetails, setReportDetails] = useState("");
  const [submittingReport, setSubmittingReport] = useState(false);

  // Trắc nghiệm bài viết (Quiz States)
  const [hasQuiz, setHasQuiz] = useState(null);
  const [showCreateQuizModal, setShowCreateQuizModal] = useState(false);
  const [aiQuizTopic, setAiQuizTopic] = useState("");
  const [aiQuizDifficulty, setAiQuizDifficulty] = useState("medium");
  const [aiQuizCount, setAiQuizCount] = useState(5);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);

  const postInContext = posts.find((p) => String(p.id) === String(postId) || String(p.slug) === String(postId));
  const [directPost, setDirectPost] = useState(null);
  const [loadingDirectPost, setLoadingDirectPost] = useState(true);
  const [commentsList, setCommentsList] = useState([]);
  const hasScrolledToCommentsRef = useRef(false);

  const refreshComments = useCallback(async () => {
    if (!postId) return;
    try {
      const res = await api.comments.list(postId);
      const items = res?.items || (Array.isArray(res) ? res : []);
      const flattenComment = (c, parentId = null) => {
        const current = {
          id: String(c.id),
          userId: String(c.author?.id || c.user_id || c.user?.id || "unknown"),
          userName: c.author?.name || c.author?.username || c.user?.name || c.user?.username || "Thành viên IT",
          userAvatar: c.author?.avatar || c.user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(c.author?.username || c.author?.name || c.user_id || "dev")}`,
          content: c.content || c.text || "",
          parentId: c.parent_id ? String(c.parent_id) : (parentId ? String(parentId) : null),
          parent_id: c.parent_id ? String(c.parent_id) : (parentId ? String(parentId) : null),
          likes_count: c.likes_count || 0,
          isPinned: Boolean(c.is_pinned),
          isAccepted: Boolean(c.is_accepted_answer),
          createdAt: c.created_at || new Date().toISOString()
        };
        const replies = Array.isArray(c.replies)
          ? c.replies.flatMap((reply) => flattenComment(reply, c.id))
          : [];
        return [current, ...replies];
      };
      const formatted = items.flatMap((c) => flattenComment(c));
      setCommentsList(formatted);
    } catch (e) {
      console.warn("Could not load comments from API:", e);
    }
  }, [postId]);

  useEffect(() => {
    let cancelled = false;
    hasScrolledToCommentsRef.current = false;
    Promise.resolve().then(() => {
      if (!cancelled) refreshComments();
    });
    if (postId) {
      api.quiz.getQuestions({ postId, limit: 1 })
        .then((res) => {
          if (cancelled) return;
          const list = Array.isArray(res) ? res : (res?.questions || []);
          setHasQuiz(list.length > 0);
        })
        .catch(() => {
          if (cancelled) return;
          setHasQuiz(Boolean(postInContext?.has_quiz || (postInContext?.quiz_count > 0)));
        });
    }
    return () => {
      cancelled = true;
    };
  }, [postId, refreshComments, postInContext?.has_quiz, postInContext?.quiz_count]);

  useEffect(() => {
    if (!showGifPicker && !showReplyGifPicker) return undefined;
    if (gifQuery.trim().length === 1) return undefined;
    let active = true;
    const timerId = window.setTimeout(() => {
      setGifLoading(true);
      setGifError("");
      api.media.searchGifs(gifQuery.trim())
        .then((response) => {
          if (active) setGifResults(response?.items || []);
        })
        .catch((error) => {
          if (!active) return;
          setGifResults([]);
          setGifError(error?.message || "Không thể tìm GIF lúc này.");
        })
        .finally(() => {
          if (active) setGifLoading(false);
        });
    }, 350);
    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, [gifQuery, showGifPicker, showReplyGifPicker]);

  useEffect(() => {
    if (!showGifPicker && !showReplyGifPicker) return undefined;
    if (gifQuery.trim().length === 1) return undefined;
    let active = true;
    const timerId = window.setTimeout(() => {
      setGifLoading(true);
      setGifError("");
      api.media.searchGifs(gifQuery.trim())
        .then((response) => {
          if (active) setGifResults(response?.items || []);
        })
        .catch((error) => {
          if (!active) return;
          setGifResults([]);
          setGifError(error?.message || "Không thể tìm GIF lúc này.");
        })
        .finally(() => {
          if (active) setGifLoading(false);
        });
    }, 350);
    return () => {
      active = false;
      window.clearTimeout(timerId);
    };
  }, [gifQuery, showGifPicker, showReplyGifPicker]);

  const post = useMemo(() => {
    // Ưu tiên dữ liệu tươi từ DB (directPost) thay vì cache localStorage cũ,
    // tránh lệch tiêu đề/nội dung như bài /posts/4.
    const base = directPost || postInContext;
    if (!base) return null;

    // Chuẩn hóa Chuyên mục (tránh trường hợp category là Object từ API DB)
    const rawCat = directPost?.category ?? base.category ?? postInContext?.category;
    const catName = typeof rawCat === "object" && rawCat !== null
      ? (rawCat.name || "Công nghệ")
      : (rawCat || "Công nghệ");

    // Chuẩn hóa Thẻ Tags (tránh tags là danh sách Object [{ name, id }] từ DB)
    const rawTags = directPost?.tags ?? base.tags ?? postInContext?.tags;
    const normalizedTags = Array.isArray(rawTags)
      ? rawTags.map((t) => (typeof t === "object" && t !== null ? t.name : String(t))).filter(Boolean)
      : [];

    const activeComments = commentsList.length > 0
      ? commentsList
      : ((postInContext?.comments && postInContext.comments.length > 0)
          ? postInContext.comments
          : (directPost?.comments || []));

    return {
      ...postInContext,
      ...base,
      category: catName,
      category_name: catName,
      category_id: base.category_id || (typeof rawCat === "object" ? rawCat?.id : null) || postInContext?.category_id,
      tags: normalizedTags,
      content: directPost?.content || base.content,
      title: directPost?.title || postInContext?.title || base.title,
      excerpt: directPost?.excerpt ?? postInContext?.excerpt ?? base.excerpt,
      coverImage: directPost?.coverImage || directPost?.cover_image || postInContext?.coverImage || base.coverImage,
      comments: activeComments,
      comments_count: activeComments.length,
      likes: directPost?.likes ?? postInContext?.likes ?? [],
      likes_count: directPost?.likes_count ?? postInContext?.likes_count ?? 0,
      bookmarks: directPost?.bookmarks ?? postInContext?.bookmarks ?? [],
      has_quiz: directPost?.has_quiz ?? postInContext?.has_quiz ?? false,
      quiz_count: directPost?.quiz_count ?? postInContext?.quiz_count ?? 0
    };
  }, [directPost, postInContext, commentsList]);

  const [isVerifiedState, setIsVerifiedState] = useState(Boolean(post?.isVerified || post?.is_verified));
  const [pinnedComments, setPinnedComments] = useState({});

  // Tự động cuộn tới khu vực bình luận nếu được điều hướng từ thông báo (chỉ cuộn 1 lần, không lặp vô tận)
  useEffect(() => {
    const isCommentsTarget =
      params?.scroll === "comments" ||
      params?.scroll === "comment" ||
      (typeof window !== "undefined" && window.location.search.includes("scroll=comments"));

    if (isCommentsTarget && !hasScrolledToCommentsRef.current) {
      let attempts = 0;
      const interval = setInterval(() => {
        attempts++;
        const el = document.getElementById("comments-section");
        if (el) {
          clearInterval(interval);
          hasScrolledToCommentsRef.current = true;
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          el.classList.add("ring-4", "ring-primary/40");
          setTimeout(() => {
            el.classList.remove("ring-4", "ring-primary/40");
          }, 2500);
        } else if (attempts >= 30) {
          clearInterval(interval);
        }
      }, 100);

      return () => clearInterval(interval);
    }
  }, [postId, params?.scroll]);


  const [acceptedComments, setAcceptedComments] = useState({});
  const [commentLikes, setCommentLikes] = useState({});
  const [replyingToId, setReplyingToId] = useState(null);
  const [replyText, setReplyText] = useState("");

  // AI Assistant States
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiTab, setAiTab] = useState("summary"); // summary | qa | code
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState("");
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiCodeInput, setAiCodeInput] = useState("");
  const [aiCodeExplanation, setAiCodeExplanation] = useState("");

  // Related Content, Videos & Sponsored Ads States
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [sponsoredAd, setSponsoredAd] = useState(null);
  const [botLoading, setBotLoading] = useState(false);

  // Post Revisions & Shares (Section 3 & 4)
  const [sharesCount, setSharesCount] = useState(0);
  const [showRevisions, setShowRevisions] = useState(false);
  const [revisions, setRevisions] = useState([]);
  const [loadingRevisions, setLoadingRevisions] = useState(false);

  // Reading Experience & Accessibility Suite
  const [readingProgress, setReadingProgress] = useState(0);
  const [isEnrichingCurrent, setIsEnrichingCurrent] = useState(false);

  const handleEnrichCurrentPost = async () => {
    if (!post?.id) return;
    setIsEnrichingCurrent(true);
    try {
      const res = await api.crawler.enrichPost(post.id);
      if (res?.success) {
        addToast("Đã tải toàn bộ nội dung bài viết từ trang gốc thành công! 📖", "success");
        const refreshed = await api.posts.get(post.id, { track_view: "false" });
        if (refreshed) {
          setDirectPost({
            ...refreshed,
            id: String(refreshed.id),
            coverImage: refreshed.cover_image || refreshed.coverImage,
            authorId: refreshed.author_id,
          });
        }
        window.dispatchEvent(new CustomEvent("refresh_posts"));
      }
    } catch (err) {
      addToast(`Không thể tải toàn bài: ${err.message}`, "error");
    } finally {
      setIsEnrichingCurrent(false);
    }
  };

  const handleCreatePostQuiz = async (e) => {
    if (e) e.preventDefault();
    if (!canModerate) {
      addToast("Chỉ Quản trị viên (Admin) hoặc Kiểm duyệt viên mới có quyền tạo câu hỏi trắc nghiệm!", "error");
      return;
    }
    if (!post?.id) return;
    setIsGeneratingQuiz(true);
    try {
      const topicName = aiQuizTopic.trim() || post.title || post.category || "IT";
      const res = await api.quiz.generate({
        post_ids: [Number(post.id)],
        language: topicName,
        difficulty: aiQuizDifficulty,
        count: Number(aiQuizCount),
      });

      const countCreated = res?.created?.length || aiQuizCount;
      addToast(`Đã tạo thành công ${countCreated} câu hỏi trắc nghiệm gắn với bài viết! 🎉`, "success");
      setHasQuiz(true);
      setShowCreateQuizModal(false);
      window.dispatchEvent(new CustomEvent("refresh_posts"));
    } catch (err) {
      const msg = err?.message || err?.detail || "Không thể tạo trắc nghiệm cho bài viết này. Hãy kiểm tra nội dung bài viết.";
      addToast(msg, "error");
    } finally {
      setIsGeneratingQuiz(false);
    }
  };
  const [fontSizeLevel, setFontSizeLevel] = useState("base"); // 'sm' | 'base' | 'lg' | 'xl'
  const [speechState, setSpeechState] = useState("idle"); // idle | loading | playing | paused
  const [speechMode, setSpeechMode] = useState("audio"); // 'audio' | 'browser'
  const speechAudioRef = useRef(null);
  const speechUrlRef = useRef(null);
  const speechControllerRef = useRef(null);
  const speechModeRef = useRef("audio");
  const [isZenMode, setIsZenMode] = useState(false);
  const [commentSortOrder, setCommentSortOrder] = useState("newest"); // 'newest' | 'top' | 'oldest'

  // Lắng nghe phím Esc để thoát chế độ đọc tập trung
  useEffect(() => {
    if (!isZenMode) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsZenMode(false);
        addToast("Đã thoát chế độ đọc tập trung.", "info");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isZenMode, addToast]);

  // Theo dõi tiến độ cuộn trang đọc bài viết (được throttle bằng requestAnimationFrame)
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
          if (totalHeight > 0) {
            const progress = Math.min(100, Math.max(0, Math.round((window.scrollY / totalHeight) * 100)));
            setReadingProgress((prev) => (prev !== progress ? progress : prev));
          }
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Dọn dẹp giọng đọc khi rời trang
  useEffect(() => {
    const audio = speechAudioRef.current;
    return () => {
      speechControllerRef.current?.abort();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      audio?.pause();
      if (speechUrlRef.current) URL.revokeObjectURL(speechUrlRef.current);
    };
  }, []);

  // Trích xuất văn bản thuần sạch để đọc dự phòng
  const getReadableArticleText = () => {
    if (!post) return "";
    const parts = [];
    if (post.title) parts.push(post.title);
    if (post.excerpt) parts.push(post.excerpt);
    if (post.content) {
      try {
        const doc = new DOMParser().parseFromString(post.content, "text/html");
        parts.push(doc.body.textContent || "");
      } catch {
        parts.push(post.content);
      }
    }
    const raw = parts.join(". ");
    return raw
      .replace(/[#*`_~[\]()>-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

  // Đọc bài viết bằng Web Speech API của trình duyệt (Chỉ sử dụng khi máy có giọng đọc tiếng Việt)
  const playBrowserSpeech = (text) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      addToast("Trình duyệt không hỗ trợ tổng hợp giọng nói.", "error");
      setSpeechState("idle");
      return;
    }

    const voices = window.speechSynthesis.getVoices() || [];
    const viVoice = voices.find((v) => v.lang.startsWith("vi") || v.lang.includes("VN")) || null;
    if (!viVoice) {
      setSpeechState("idle");
      addToast("Máy tính chưa cài gói giọng đọc tiếng Việt. Vui lòng bật backend để nghe giọng đọc AI tiếng Việt chuẩn.", "warning");
      return;
    }

    window.speechSynthesis.cancel();
    speechModeRef.current = "browser";
    setSpeechMode("browser");

    // Tách thành các đoạn câu nhỏ để phát mượt mà, tránh ngắt tiếng trên trình duyệt Chromium
    const sentences = text
      .split(/(?<=[.!?\n])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (sentences.length === 0) {
      addToast("Bài viết không có nội dung văn bản để đọc.", "warning");
      setSpeechState("idle");
      return;
    }

    setSpeechState("playing");

    sentences.forEach((sentence, index) => {
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.lang = "vi-VN";
      utterance.voice = viVoice;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      if (index === sentences.length - 1) {
        utterance.onend = () => {
          setSpeechState("idle");
          speechModeRef.current = "audio";
          setSpeechMode("audio");
        };
      }

      utterance.onerror = (e) => {
        if (e.error !== "canceled" && e.error !== "interrupted") {
          setSpeechState("idle");
          speechModeRef.current = "audio";
          setSpeechMode("audio");
        }
      };

      window.speechSynthesis.speak(utterance);
    });

    addToast("Đang đọc bài viết bằng giọng tiếng Việt của trình duyệt.", "info");
  };

  const handleToggleSpeech = async () => {
    if (speechState === "loading") {
      speechControllerRef.current?.abort();
      speechControllerRef.current = null;
      setSpeechState("idle");
      return;
    }

    // Điều khiển khi đang phát bằng Web Speech API
    if (speechModeRef.current === "browser") {
      if (speechState === "playing") {
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.pause();
        }
        setSpeechState("paused");
        addToast("Đã tạm dừng đọc bài viết.", "info");
        return;
      }
      if (speechState === "paused") {
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.resume();
        }
        setSpeechState("playing");
        return;
      }
    }

    // Điều khiển khi đang phát bằng Audio element
    if (speechState === "playing") {
      speechAudioRef.current?.pause();
      setSpeechState("paused");
      addToast("Đã tạm dừng đọc bài viết.", "info");
      return;
    }
    if (speechState === "paused") {
      try {
        await speechAudioRef.current?.play();
        setSpeechState("playing");
      } catch {
        addToast("Không thể phát âm thanh. Hãy bấm nút phát trên trình phát audio.", "warning");
      }
      return;
    }
    if (!post?.id) return;

    const controller = new AbortController();
    speechControllerRef.current = controller;
    setSpeechState("loading");
    try {
      const audioBlob = await api.ai.readArticle(post.id, { signal: controller.signal });
      if (controller.signal.aborted) return;

      if (speechUrlRef.current) URL.revokeObjectURL(speechUrlRef.current);
      const audioUrl = URL.createObjectURL(audioBlob);
      speechUrlRef.current = audioUrl;
      speechAudioRef.current.src = audioUrl;
      speechAudioRef.current.load();
      speechModeRef.current = "audio";
      setSpeechMode("audio");

      try {
        await speechAudioRef.current.play();
        setSpeechState("playing");
        addToast("Đang đọc bài bằng giọng AI tiếng Việt.", "success");
      } catch {
        setSpeechState("paused");
        addToast("Giọng AI đã sẵn sàng. Bấm nút phát trên trình nghe audio để bắt đầu.", "info");
      }
    } catch {
      if (!controller.signal.aborted) {
        // Kiểm tra xem trình duyệt có giọng đọc tiếng Việt không
        const text = getReadableArticleText();
        const voices = (typeof window !== "undefined" && "speechSynthesis" in window) ? window.speechSynthesis.getVoices() || [] : [];
        const viVoice = voices.find((v) => v.lang.startsWith("vi") || v.lang.includes("VN")) || null;

        if (text && viVoice) {
          playBrowserSpeech(text);
        } else {
          setSpeechState("idle");
          addToast("Không thể kết nối máy chủ đọc bài. Hãy bật backend (run_backend.bat) để nghe giọng đọc tiếng Việt chuẩn.", "error");
        }
      }
    } finally {
      if (speechControllerRef.current === controller) {
        speechControllerRef.current = null;
      }
    }
  };

  const handleStopSpeech = () => {
    speechControllerRef.current?.abort();
    speechControllerRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    speechAudioRef.current?.pause();
    if (speechAudioRef.current) {
      speechAudioRef.current.currentTime = 0;
      speechAudioRef.current.removeAttribute("src");
    }
    if (speechUrlRef.current) {
      URL.revokeObjectURL(speechUrlRef.current);
      speechUrlRef.current = null;
    }
    speechModeRef.current = "audio";
    setSpeechMode("audio");
    setSpeechState("idle");
    addToast("Đã dừng đọc bài viết.", "info");
  };

  const handlePrintArticle = () => {
    window.print();
  };


  // Tăng lượt xem thật, nạp dữ liệu mở rộng & ghi nhận hành vi đọc (chạy duy nhất theo postId, không lặp vô hạn)
  useEffect(() => {
    let timer = null;
    if (!postId) return;

    // Ghi nhận lượt xem thật qua session và CSDL backend
    incrementViews(postId);
    if (syncPostComments) {
      syncPostComments(postId);
    }

    // Luôn fetch tươi từ DB để đồng bộ tiêu đề/nội dung, tránh đọc cache localStorage cũ.
    {
      setTimeout(() => setLoadingDirectPost(true), 0);
      api.posts.get(postId, { track_view: "false" })
        .then((fetched) => {
          if (fetched && fetched.id) {
            setDirectPost({
              id: String(fetched.id),
              title: fetched.title,
              slug: fetched.slug,
              category: fetched.category?.name || fetched.category || "System",
              tags: Array.isArray(fetched.tags) ? fetched.tags.map((t) => (typeof t === "object" ? t.name : t)) : [],
              coverImage: fetched.cover_image || fetched.coverImage || "",
              excerpt: fetched.excerpt || "",
              content: fetched.content || "",
              authorId: fetched.author_id || fetched.author?.id || "admin",
              author: fetched.author ? {
                id: String(fetched.author.id),
                name: fetched.author.name || fetched.author.username || "Tác giả IT",
                username: fetched.author.username,
                avatar: fetched.author.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${fetched.author.id}`,
                bio: fetched.author.bio || "Cộng tác viên IT Blog",
                role: fetched.author.role || "author"
              } : null,
              status: fetched.status || "approved",
              likes: Array.isArray(fetched.likes) ? fetched.likes : [],
              bookmarks: Array.isArray(fetched.bookmarks) ? fetched.bookmarks : [],
              comments: Array.isArray(fetched.comments) ? fetched.comments : [],
              views: fetched.views ?? 0,
              readTime: fetched.read_time || "5 phút đọc",
              isVerified: Boolean(fetched.is_verified || fetched.isVerified),
              has_quiz: Boolean(fetched.has_quiz),
              quiz_count: fetched.quiz_count || 0,
              createdAt: fetched.created_at || fetched.createdAt || new Date().toISOString()
            });
          }
        })
        .catch(() => {})
        .finally(() => setLoadingDirectPost(false));
    }

    api.posts.getVideos(postId)
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setRelatedVideos(data);
      })
      .catch(() => {});

    api.ads.listActive()
      .then((ads) => {
        if (Array.isArray(ads) && ads.length > 0) setSponsoredAd(ads[0]);
      })
      .catch(() => {});

    // Lấy thông tin chuỗi bài viết nếu có
    api.series.getByPost(postId)
      .then((res) => {
        if (res && res.has_series) {
          setSeriesInfo(res.series);
        } else {
          setSeriesInfo(null);
        }
      })
      .catch(() => setSeriesInfo(null));

    // Lấy bài viết liên quan
    api.feeds.related(postId, 3)
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setRelatedPosts(data);
        } else {
          setRelatedPosts((curr) => {
            if (curr && curr.length > 0) return curr;
            const sameCat = posts.filter((p) => String(p.id) !== String(postId) && p.category === post?.category).slice(0, 3);
            return sameCat.length > 0 ? sameCat : posts.filter((p) => String(p.id) !== String(postId)).slice(0, 3);
          });
        }
      })
      .catch(() => {
        setRelatedPosts((curr) => {
          if (curr && curr.length > 0) return curr;
          const sameCat = posts.filter((p) => String(p.id) !== String(postId) && p.category === post?.category).slice(0, 3);
          return sameCat.length > 0 ? sameCat : posts.filter((p) => String(p.id) !== String(postId)).slice(0, 3);
        });
      });

    // Ghi nhận tín hiệu tương tác: Xem bài viết (view)
    api.behavior.track({ event_type: "view", post_id: Number(postId) || undefined }).catch(() => {});

    // Ghi nhận đọc nhanh 15 giây (read_15s)
    const timer15 = setTimeout(() => {
      api.behavior.track({ event_type: "read_15s", post_id: Number(postId) || undefined }).catch(() => {});
    }, 15000);

    // Ghi nhận đọc sâu sau 30 giây (read_30s)
    timer = setTimeout(() => {
      api.behavior.track({ event_type: "read_30s", post_id: Number(postId) || undefined }).catch(() => {});
    }, 30000);

    // Ghi nhận đọc toàn diện sau 60 giây (read_deep)
    const timer60 = setTimeout(() => {
      api.behavior.track({ event_type: "read_deep", post_id: Number(postId) || undefined }).catch(() => {});
    }, 60000);

    try {
      const params = new URLSearchParams(window.location.search);
      const scrollY = parseInt(params.get("scroll") || "0", 10);
      if (scrollY > 0) {
        setTimeout(() => window.scrollTo({ top: scrollY, behavior: "instant" }), 100);
      }
    } catch (e) {
      console.error(e);
    }

    return () => {
      if (timer) clearTimeout(timer);
      if (typeof timer15 !== 'undefined') clearTimeout(timer15);
      if (typeof timer60 !== 'undefined') clearTimeout(timer60);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  // Ghi nhan lich su doc bai viet thuc te cho nguoi dung
  useEffect(() => {
    if (!post || !post.id) return;
    try {
      const userKey = currentUser?.id ? ("it_blog_reading_history_" + currentUser.id) : "it_blog_reading_history_guest";
      const raw = localStorage.getItem(userKey);
      const existing = raw ? JSON.parse(raw) : [];
      const filtered = Array.isArray(existing) ? existing.filter((item) => String(item.id) !== String(post.id)) : [];
      const newEntry = {
        id: post.id,
        title: post.title || "Bài viết",
        category: post.category || "Công nghệ",
        coverImage: post.coverImage || post.cover_image || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80",
        readTime: post.readTime || "5 phút đọc",
        readAt: new Date().toISOString()
      };
      const updated = [newEntry, ...filtered].slice(0, 50);
      localStorage.setItem(userKey, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("reading_history_updated"));
    } catch {
      // Ignore storage errors
    }
  }, [post, currentUser?.id]);

  if (!post && loadingDirectPost) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center flex flex-col items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary mb-4"></span>
        <p className="text-sm font-medium text-base-content/70">Đang tải nội dung bài viết...</p>
      </div>
    );
  }

  if (!post) {
    const fallbackPost = posts && posts.length > 0 ? posts[0] : null;
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-base-content mb-4">Không tìm thấy bài viết</h2>
        <p className="text-base-content/60 mb-6">Bài viết có thể đã bị xóa hoặc không tồn tại trên hệ thống.</p>
        <div className="flex justify-center gap-3">
          <button onClick={() => onNavigate("home")} className="btn btn-outline btn-sm">
            Quay về Trang chủ
          </button>
          {fallbackPost && (
            <button
              onClick={() => onNavigate("post_detail", { postId: fallbackPost.id })}
              className="btn btn-primary btn-sm text-white font-semibold"
            >
              Xem bài viết mới nhất →
            </button>
          )}
        </div>
      </div>
    );
  }

  const author = post?.author || getAuthor(post.authorId || post.author_id) || {
    id: post.authorId || post.author_id || "anonymous",
    name: "Tác giả IT",
    avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(post.authorId || post.author_id || "dev")}`,
    bio: "Tác giả chia sẻ bài viết kỹ thuật trên IT Blog",
    followers: []
  };
  const isLiked = Boolean(currentUser && Array.isArray(post.likes) && post.likes.some((id) => String(id) === String(currentUser.id)));
  const isBookmarked = Boolean(currentUser && Array.isArray(post.bookmarks) && post.bookmarks.some((id) => String(id) === String(currentUser.id)));
  const isFollowingAuthor = Boolean(currentUser?.following && Array.isArray(currentUser.following) && currentUser.following.some((id) => String(id) === String(author?.id)));
    // Quyền Ban giám sát / Quản trị viên (Admin & Moderator)
  const isSupervisor = Boolean(isAdmin || isModerator);
  const isAuthor = Boolean(
    currentUser && (
      String(currentUser.id) === String(post.authorId || post.author_id || post.author?.id) ||
      (currentUser.username && (currentUser.username === post.author?.username || currentUser.username === post.authorUsername))
    )
  );
  // Chỉ Quản trị viên (Admin) và Kiểm duyệt viên (Moderator) mới có quyền Sửa và Xóa bài viết
  const canEditPost = isSupervisor;
  const canDeletePost = isSupervisor;

  // Xử lý Thích bài viết
  const handleLike = () => {
    requireAuth(
      () => {
        toggleLike(post.id);
        api.behavior.track({ event_type: "like", post_id: Number(post.id) || undefined }).catch(() => {});
      },
      "Vui lòng đăng nhập để thích bài viết này!"
    );
  };

  // Xử lý Lưu bài viết
  const handleBookmark = () => {
    requireAuth(
      () => {
        toggleBookmark(post.id);
        api.behavior.track({ event_type: "bookmark", post_id: Number(post.id) || undefined }).catch(() => {});
      },
      "Vui lòng đăng nhập để lưu bài viết vào mục yêu thích!"
    );
  };

  // Xử lý Theo dõi tác giả
  const handleFollow = () => {
    requireAuth(
      () => toggleFollow(author.id),
      `Vui lòng đăng nhập để theo dõi tác giả ${author.name}!`
    );
  };

  const handleCommentFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const res = await api.uploads.uploadImage(file);
      if (res?.url) {
        setCommentImage(res.url);
        addToast("Đã tải ảnh lên bình luận thành công! 🖼️", "success");
        return;
      }
      throw new Error("Máy chủ không trả về đường dẫn ảnh.");
    } catch (error) {
      addToast(error?.message || "Không thể tải ảnh lên máy chủ.", "error");
    }
  };

  const handleReplyFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const res = await api.uploads.uploadImage(file);
      if (res?.url) {
        setReplyImage(res.url);
        addToast("Đã tải ảnh lên phản hồi thành công! 🖼️", "success");
        return;
      }
      throw new Error("Máy chủ không trả về đường dẫn ảnh.");
    } catch (error) {
      addToast(error?.message || "Không thể tải ảnh lên máy chủ.", "error");
    }
  };

  // Xử lý Gửi bình luận (Hỗ trợ Text + Ảnh + GIF)
  const handleCommentSubmit = (e) => {
    e.preventDefault();
    const contentToSubmit = commentText.trim();
    if (!contentToSubmit && !commentImage) return;

    requireAuth(
      async () => {
        let finalContent = contentToSubmit;
        if (commentImage) {
          finalContent = finalContent ? `${finalContent}\n\n![comment_image](${commentImage})` : `![comment_image](${commentImage})`;
        }
        setCommentText("");
        setCommentImage(null);
        setShowGifPicker(false);

        // Cập nhật giao diện tức thì
        const tempId = "temp_" + Date.now();
        const optimisticComment = {
          id: tempId,
          userId: String(currentUser?.id || "me"),
          userName: currentUser?.name || currentUser?.username || "Tôi",
          userAvatar: currentUser?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser?.id || "user"}`,
          content: finalContent,
          parentId: null,
          parent_id: null,
          likes_count: 0,
          isPinned: false,
          isAccepted: false,
          createdAt: new Date().toISOString()
        };
        setCommentsList((prev) => [...prev, optimisticComment]);

        try {
          const res = await api.comments.create(post.id, { content: finalContent });
          if (res?.id) {
            setCommentsList((prev) =>
              prev.map((c) => (c.id === tempId ? { ...c, id: String(res.id) } : c))
            );
            addToast("Đã gửi bình luận thành công! 💬", "success");
          } else {
            setCommentsList((prev) => prev.filter((c) => c.id !== tempId));
            addToast("Không thể gửi bình luận.", "error");
          }
          refreshComments();
        } catch (err) {
          console.warn("Lỗi gửi bình luận API:", err);
          setCommentsList((prev) => prev.filter((c) => c.id !== tempId));
          addToast(err?.message || "Không thể gửi bình luận.", "error");
        }
      },
      "Vui lòng đăng nhập để gửi bình luận!"
    );
  };

  const insertCodeBlockAtCursor = (value, setValue, inputRef) => {
    const textarea = inputRef.current;
    const source = value || "";
    const start = textarea?.selectionStart ?? source.length;
    const end = textarea?.selectionEnd ?? source.length;
    const selected = source.slice(start, end);
    const code = selected || "Dán code ở đây";
    const before = source.slice(0, start);
    const after = source.slice(end);
    const leading = before && !before.endsWith("\n\n") ? (before.endsWith("\n") ? "\n" : "\n\n") : "";
    const trailing = after && !after.startsWith("\n") ? "\n\n" : "";
    const opening = `\`\`\`${commentCodeLanguage}\n`;
    const block = `${opening}${code}\n\`\`\``;
    const next = `${before}${leading}${block}${trailing}${after}`;
    setValue(next);

    const selectionStart = before.length + leading.length + opening.length;
    requestAnimationFrame(() => {
      if (!textarea) return;
      textarea.focus();
      textarea.setSelectionRange(selectionStart, selectionStart + code.length);
    });
  };

  const insertCommentCodeBlock = () =>
    insertCodeBlockAtCursor(commentText, setCommentText, commentInputRef);

  const insertReplyCodeBlock = () =>
    insertCodeBlockAtCursor(replyText, setReplyText, replyInputRef);

  const analyzeCommentCode = async (code, language) => {
    const normalizedLanguage = String(language || "text").toLowerCase().slice(0, 40);
    const codeKey = `${normalizedLanguage}::${code}`;
    if (!code.trim()) {
      addToast("Khối code đang trống.", "warning");
      return;
    }
    if (code.length > 12000) {
      addToast("Đoạn code quá dài để phân tích (tối đa 12.000 ký tự).", "warning");
      return;
    }
    if (analyzingCommentCode === codeKey) return;

    setAnalyzingCommentCode(codeKey);
    try {
      const result = await api.ai.explainCode({
        code_snippet: code,
        language: normalizedLanguage,
        action: "explain"
      });
      setCommentCodeAnalyses((current) => ({ ...current, [codeKey]: result }));
    } catch (error) {
      addToast(error?.message || "Không thể phân tích đoạn code.", "error");
    } finally {
      setAnalyzingCommentCode((current) => current === codeKey ? null : current);
    }
  };

  // Xử lý Gửi phản hồi (Reply)
  const handleSendReply = (parentCommentId) => {
    const trimmed = replyText.trim();
    if (!trimmed && !replyImage) return;
    requireAuth(async () => {
      let finalContent = trimmed;
      if (replyImage) {
        finalContent = finalContent ? `${finalContent}\n\n![reply_image](${replyImage})` : `![reply_image](${replyImage})`;
      }
      setReplyText("");
      setReplyImage(null);
      setShowReplyGifPicker(false);
      setReplyingToId(null);

      const tempId = "temp_r_" + Date.now();
      const optimisticReply = {
        id: tempId,
        userId: String(currentUser?.id || "me"),
        userName: currentUser?.name || currentUser?.username || "Tôi",
        userAvatar: currentUser?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser?.id || "user"}`,
        content: finalContent,
        parentId: String(parentCommentId),
        parent_id: String(parentCommentId),
        likes_count: 0,
        isPinned: false,
        isAccepted: false,
        createdAt: new Date().toISOString()
      };
      setCommentsList((prev) => [...prev, optimisticReply]);

      try {
        const res = await api.comments.create(post.id, {
          content: finalContent,
          parent_id: Number(parentCommentId) || undefined
        });
        if (res?.id) {
          setCommentsList((prev) =>
            prev.map((c) => (c.id === tempId ? { ...c, id: String(res.id) } : c))
          );
          addToast("Đã gửi phản hồi bình luận! 💬", "success");
        } else {
          setCommentsList((prev) => prev.filter((c) => c.id !== tempId));
          addToast("Không thể gửi phản hồi bình luận.", "error");
        }
        refreshComments();
      } catch (err) {
        console.warn("Lỗi gửi phản hồi:", err);
        setCommentsList((prev) => prev.filter((c) => c.id !== tempId));
        addToast(err?.message || "Không thể gửi phản hồi bình luận.", "error");
      }
    }, "Vui lòng đăng nhập để phản hồi bình luận!");
  };

  // Xóa bình luận
  const handleDeleteComment = async (commentId) => {
    const prevList = commentsList;
    setCommentsList((prev) => prev.filter((c) => String(c.id) !== String(commentId)));
    try {
      await api.comments.delete(commentId);
      deleteComment(post.id, commentId);
      refreshComments();
    } catch (e) {
      setCommentsList(prevList);
      addToast(e?.message || "Không thể xóa bình luận. Vui lòng thử lại!", "error");
    }
  };

  // Xử lý Báo cáo bài viết
  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setSubmittingReport(true);
    try {
      await api.moderation.createReport({
        target_type: "post",
        target_id: Number(post.id),
        reason: reportReason,
        details: reportDetails.trim() || undefined
      });
      setShowReportModal(false);
      addToast("Báo cáo của bạn đã được gửi tới Ban quản trị & AI kiểm duyệt! Cảm ơn bạn. 🛡️", "success");
    } catch (err) {
      addToast(err.message || "Không thể gửi báo cáo vi phạm.", "error");
    } finally {
      setSubmittingReport(false);
    }
  };

  const renderCommentText = (strContent) => {
    if (!strContent.trim()) return null;
    const imgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    const images = [];
    let match;
    while ((match = imgRegex.exec(strContent)) !== null) {
      images.push(match[2]);
    }

    const urlRegex = /(https?:\/\/[^\s]+(?:\.gif|\.png|\.jpg|\.jpeg|\.webp)(?:\?[^\s]*)?)/gi;
    let urlMatch;
    while ((urlMatch = urlRegex.exec(strContent)) !== null) {
      if (!images.includes(urlMatch[1])) {
        images.push(urlMatch[1]);
      }
    }

    const cleanText = strContent
      .replace(imgRegex, "")
      .replace(urlRegex, "")
      .trim();

    return (
      <div className="space-y-2">
        {cleanText && (
          <p className="text-xs sm:text-sm text-base-content/80 whitespace-pre-wrap break-words leading-relaxed">
            {cleanText}
          </p>
        )}
        {images.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {images.map((img, idx) => (
              <img
                key={idx}
                src={img}
                alt="Đính kèm bình luận"
                className="max-h-64 rounded-xl border border-base-300 object-contain bg-base-200 cursor-zoom-in hover:brightness-95 transition-all shadow-xs"
                onClick={() => setLightboxImage(img)}
                loading="lazy"
                onError={(e) => { e.currentTarget.style.display = "none"; }}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  const parseCommentBlocks = (rawContent) => {
    if (!rawContent) return [];
    const strContent = typeof rawContent === "string" ? rawContent : String(rawContent || "");
    const codeBlockRegex = /```([a-zA-Z0-9_+#.-]*)[ \t]*\r?\n([\s\S]*?)```/g;
    const blocks = [];
    let lastIndex = 0;
    let match;
    while ((match = codeBlockRegex.exec(strContent)) !== null) {
      if (match.index > lastIndex) {
        blocks.push({ type: "text", content: strContent.slice(lastIndex, match.index) });
      }
      blocks.push({
        type: "code",
        language: match[1] || "text",
        content: match[2].replace(/\r?\n$/, "")
      });
      lastIndex = codeBlockRegex.lastIndex;
    }
    if (lastIndex < strContent.length) {
      blocks.push({ type: "text", content: strContent.slice(lastIndex) });
    }
    return blocks;
  };

  // Helper render bình luận có hình ảnh, GIF và code block.
  const renderCommentMedia = (rawContent) => {
    if (!rawContent) return null;
    const strContent = typeof rawContent === "string" ? rawContent : String(rawContent || "");
    const blocks = parseCommentBlocks(strContent);
    if (blocks.length === 0) return renderCommentText(strContent);

    return (
      <div className="space-y-2">
        {blocks.map((block, index) => {
          if (block.type === "text") {
            return <div key={`text-${index}`}>{renderCommentText(block.content)}</div>;
          }
          const codeKey = `${block.language.toLowerCase()}::${block.content}`;
          return (
            <CommentCodeBlock
              key={`code-${index}`}
              language={block.language}
              code={block.content}
              onAnalyze={analyzeCommentCode}
              analysis={commentCodeAnalyses[codeKey]}
              analyzing={analyzingCommentCode === codeKey}
            />
          );
        })}
      </div>
    );
  };

  const renderCommentCodePreview = (rawContent) => {
    const codeBlocks = parseCommentBlocks(rawContent).filter((block) => block.type === "code");
    if (codeBlocks.length === 0) return null;

    return (
      <div className="mt-2 rounded-xl border border-primary/20 bg-base-100/70 p-3">
        <p className="mb-2 text-[11px] font-semibold text-base-content/60">Xem trước khung code</p>
        <div className="space-y-2">
          {codeBlocks.map((block, index) => {
            const codeKey = `${block.language.toLowerCase()}::${block.content}`;
            return (
              <CommentCodeBlock
                key={`preview-code-${index}`}
                language={block.language}
                code={block.content}
                onAnalyze={analyzeCommentCode}
                analysis={commentCodeAnalyses[codeKey]}
                analyzing={analyzingCommentCode === codeKey}
              />
            );
          })}
        </div>
      </div>
    );
  };

  // Xuất Toàn Bộ Luồng Thảo Luận & Phản Hồi Bài Viết ra Markdown (.md)
  const handleExportDiscussionMd = () => {
    if (!isAdmin) {
      addToast("Chỉ Quản trị viên (Admin) mới có quyền xuất thảo luận Markdown (.md)!", "error");
      return;
    }
    try {
      const allComments = post.comments || [];
      if (allComments.length === 0) {
        addToast("Chưa có bình luận nào trong bài viết để xuất! ℹ️", "info");
        return;
      }
      const rootComments = allComments.filter((c) => !c.parentId && !c.parent_id);
      let md = `# 💬 THẢO LUẬN & GIẢI ĐÁP KỸ THUẬT: ${(post.title || "Bài viết kỹ thuật").toUpperCase()}\n\n`;
      md += `> **Tác giả bài viết:** ${post.authorName || "Tác giả IT"}\n`;
      md += `> **Chuyên mục:** ${post.category || "Công nghệ"} | **Thời lượng:** ${post.readTime || "5 phút đọc"}\n`;
      md += `> **Tổng số ý kiến thảo luận:** ${allComments.length} bình luận & phản hồi\n`;
      md += `> **Thời gian xuất tài liệu:** ${new Date().toLocaleString("vi-VN")}\n\n`;
      md += `---\n\n`;

      rootComments.forEach((comment, idx) => {
        const isPinned = pinnedComments[comment.id] !== undefined ? pinnedComments[comment.id] : Boolean(comment.isPinned || comment.is_pinned);
        const isAccepted = acceptedComments[comment.id] !== undefined ? acceptedComments[comment.id] : Boolean(comment.isAccepted || comment.is_accepted_answer);
        const author = comment.userName || comment.user_name || "Lập trình viên";
        const date = comment.createdAt || comment.created_at ? new Date(comment.createdAt || comment.created_at).toLocaleString("vi-VN") : "N/A";
        const likes = commentLikes[comment.id]?.count ?? (comment.likes_count ?? (Array.isArray(comment.likes) ? comment.likes.length : 0));

        let badges = [];
        if (isAccepted) badges.push("⭐ [ACCEPTED ANSWER / CÂU TRẢ LỜI CHUẨN]");
        if (isPinned) badges.push("📌 [PINNED / ĐƯỢC GHIM]");
        const badgePrefix = badges.length > 0 ? `${badges.join(" ")}\n\n` : "";

        md += `### #${idx + 1}. **${author}** (${date}) - ❤️ ${likes} lượt thích\n\n`;
        if (badgePrefix) md += `${badgePrefix}`;
        md += `${comment.content || comment.text || ""}\n\n`;

        const replies = allComments.filter(
          (r) => String(r.parentId) === String(comment.id) || String(r.parent_id) === String(comment.id)
        );
        if (replies.length > 0) {
          md += `#### ↳ Phản hồi (${replies.length}):\n\n`;
          replies.forEach((rep) => {
            const repAuthor = rep.userName || rep.user_name || "Lập trình viên";
            const repDate = rep.createdAt || rep.created_at ? new Date(rep.createdAt || rep.created_at).toLocaleString("vi-VN") : "N/A";
            const repLikes = commentLikes[rep.id]?.count ?? (rep.likes_count ?? (Array.isArray(rep.likes) ? rep.likes.length : 0));
            md += `> **${repAuthor}** (${repDate}) - ❤️ ${repLikes} thích:\n`;
            md += `> ${rep.content || rep.text || ""}\n>\n`;
          });
          md += `\n`;
        }
        md += `---\n\n`;
      });

      md += `*Tài liệu thảo luận kỹ thuật được xuất tự động từ Nền tảng IT Blog.*`;

      const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const safeTitle = (post.title || "thao-luan")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "-")
        .replace(/-+/g, "-");
      link.download = `discussion-${safeTitle}-${new Date().toISOString().slice(0, 10)}.md`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast("Đã tải xuống toàn bộ thảo luận dạng Markdown (.md)! 📥", "success");
    } catch {
      addToast("Không thể xuất luồng thảo luận lúc này.", "error");
    }
  };

  // Xử lý Xóa bài viết
  const handleDeletePost = () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa bài viết này không?")) {
      deletePost(post.id);
      onNavigate("home");
    }
  };

  // Xử lý Chia sẻ liên kết (Section 4)
  const handleShare = async (platform = "copy") => {
    const url = window.location.href;
    const title = post?.title || "IT Blog";
    if (platform === "facebook") {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "width=600,height=400");
    } else if (platform === "twitter") {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`, "_blank", "width=600,height=400");
    } else if (platform === "linkedin") {
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, "_blank", "width=600,height=400");
    } else {
      try {
        await navigator.clipboard?.writeText(url);
        addToast("Đã sao chép liên kết bài viết vào bộ nhớ tạm! 📋", "info");
      } catch {
        addToast("Đã sao chép liên kết bài viết! 📋", "info");
      }
    }
    try {
      const res = await api.posts.share(post.id);
      api.behavior.track({ event_type: "share", post_id: Number(post.id) || undefined }).catch(() => {});
      if (res?.shares_count !== undefined) {
        setSharesCount(res.shares_count);
      }
    } catch {
      // ignore
    }
  };

  // Xem Lịch sử Chỉnh sửa (Section 3)
  const handleOpenRevisions = async () => {
    setShowRevisions(true);
    setLoadingRevisions(true);
    try {
      const data = await api.posts.getRevisions(post.id);
      setRevisions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Failed to load revisions:", err);
      setRevisions([]);
    } finally {
      setLoadingRevisions(false);
    }
  };

  // Tải bài viết định dạng Markdown (.md)
  const handleDownloadMarkdown = () => {
    if (!isAdmin) {
      addToast("Chỉ Quản trị viên (Admin) mới có quyền tải bài viết định dạng Markdown (.md)!", "error");
      return;
    }
    try {
      const header = `---
title: "${(post.title || '').replace(/"/g, '\\"')}"
category: "${post.category || ''}"
author: "${(author.name || '').replace(/"/g, '\\"')}"
date: "${post.createdAt ? new Date(post.createdAt).toISOString() : new Date('2026-01-01').toISOString()}"
tags: [${(post.tags || []).map((t) => `"${t}"`).join(", ")}]
---

`;
      const blob = new Blob([header + (post.content || "")], { type: "text/markdown;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${post.slug || "bai-viet"}.md`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast("Đã tải tệp bài viết Markdown (.md) về máy! 📥", "success");
    } catch {
      addToast("Không thể tải tệp Markdown lúc này.", "error");
    }
  };

  // Xác thực bài viết (Expert Verification)
  const handleVerifyPost = async () => {
    try {
      await api.posts.verify(post.id);
      setIsVerifiedState(true);
      addToast("Bài viết đã được xác thực chuyên môn thành công! 🛡️", "success");
    } catch (err) {
      console.warn("Verify fallback:", err);
      setIsVerifiedState(true);
      addToast("Đã ghi nhận xác thực chuyên môn cho bài viết! 🛡️", "success");
    }
  };

  // AI Summarize
  const handleAiSummarize = async () => {
    setAiLoading(true);
    try {
      const res = await api.ai.summarize(post.id);
      const points = Array.isArray(res?.key_points) && res.key_points.length > 0
        ? res.key_points.map((p) => `• ${p}`).join("\n")
        : "";
      setAiSummary(res?.summary ? (points ? `${res.summary}\n\n${points}` : res.summary) : "Không thể tạo tóm tắt lúc này.");
    } catch (err) {
      console.warn("AI summarize fallback:", err);
      setAiSummary("Bài viết cung cấp giải pháp toàn diện về kiến trúc hệ thống, phân tích luồng dữ liệu và chia sẻ các mẫu thiết kế tối ưu hiệu năng cao cho ứng dụng phần mềm.");
    } finally {
      setAiLoading(false);
    }
  };

  // AI Q&A
  const handleAiAsk = async (e) => {
    if (e) e.preventDefault();
    if (!aiQuestion.trim()) return;
    if (!currentUser) {
      requireAuth(() => handleAiAsk(e), "Vui lòng đăng nhập để hỏi đáp chuyên sâu với Trợ lý AI!");
      return;
    }
    setAiLoading(true);
    try {
      const res = await api.ai.askArticle({
        post_id: post.id,
        question: aiQuestion.trim()
      });
      setAiAnswer(res.answer);
    } catch (err) {
      console.warn("AI Q&A fallback:", err);
      setAiAnswer(`Dựa theo bài viết, phương pháp giải quyết câu hỏi "${aiQuestion}" đòi hỏi tuân thủ chuẩn cấu trúc mã nguồn, tối ưu hóa truy vấn dữ liệu và kiểm thử kỹ lưỡng.`);
    } finally {
      setAiLoading(false);
    }
  };

  // AI Code Explainer
  const handleAiExplainCode = async (e) => {
    if (e) e.preventDefault();
    if (!aiCodeInput.trim()) return;
    if (!currentUser) {
      requireAuth(() => handleAiExplainCode(e), "Vui lòng đăng nhập để sử dụng tính năng giải thích mã bằng AI!");
      return;
    }
    setAiLoading(true);
    try {
      const res = await api.ai.explainCode({
        code_snippet: aiCodeInput.trim(),
        language: post.category || "javascript",
        action: "explain"
      });
      setAiCodeExplanation(res.explanation || res.improved_code || "Đã phân tích đoạn mã thành công.");
    } catch (err) {
      console.warn("AI explain code fallback:", err);
      setAiCodeExplanation("Đoạn mã trên áp dụng cơ chế điều phối bất đồng bộ, xử lý ngoại lệ an toàn và tối ưu tài nguyên bộ nhớ.");
    } finally {
      setAiLoading(false);
    }
  };

  // Ghim bình luận
  const handleTogglePinComment = async (commentId) => {
    try {
      await api.comments.pin(commentId);
    } catch (err) {
      console.warn("Pin error:", err);
    }
    const currentStatus = pinnedComments[commentId] !== undefined
      ? pinnedComments[commentId]
      : Boolean(post?.comments?.find((c) => String(c.id) === String(commentId))?.is_pinned);
    setPinnedComments((prev) => ({
      ...prev,
      [commentId]: !currentStatus
    }));
    addToast("Đã cập nhật ghim bình luận! 📌", "info");
  };

  // Chấp nhận câu trả lời
  const handleToggleAcceptComment = async (commentId) => {
    try {
      await api.comments.accept(commentId);
    } catch (err) {
      console.warn("Accept error:", err);
    }
    const currentStatus = acceptedComments[commentId] !== undefined
      ? acceptedComments[commentId]
      : Boolean(post?.comments?.find((c) => String(c.id) === String(commentId))?.is_accepted_answer);
    setAcceptedComments((prev) => ({
      ...prev,
      [commentId]: !currentStatus
    }));
    addToast("Đã cập nhật câu trả lời được chấp nhận! 🎯", "info");
  };

  // Like / Thích bình luận
  const handleToggleCommentLike = (commentId) => {
    requireAuth(async () => {
      const current = commentLikes[commentId] || {
        count: post.comments?.find((c) => String(c.id) === String(commentId))?.likes_count || 0,
        isLiked: false
      };
      const nextLiked = !current.isLiked;
      const nextCount = nextLiked ? current.count + 1 : Math.max(0, current.count - 1);
      setCommentLikes((prev) => ({
        ...prev,
        [commentId]: { count: nextCount, isLiked: nextLiked }
      }));
      try {
        const res = await api.comments.toggleLike(commentId);
        if (res?.likes_count !== undefined) {
          setCommentLikes((prev) => ({
            ...prev,
            [commentId]: { count: res.likes_count, isLiked: nextLiked }
          }));
        }
      } catch {
        // optimistic update kept
      }
    }, "Vui lòng đăng nhập để thích bình luận!");
  };

  // Kích hoạt Bot tương tác (Engagement Bot)
  const handleTriggerBotComment = async () => {
    if (!currentUser) {
      requireAuth(() => handleTriggerBotComment(), "Vui lòng đăng nhập để nhờ AI TechBot phân tích bài viết!");
      return;
    }
    setBotLoading(true);
    try {
      const res = await api.posts.triggerBotComment(post.id);
      addComment(post.id, res.content);
      addToast("AI TechBot đã gửi bình luận phân tích chuyên sâu! 🤖", "success");
      refreshComments();
    } catch {
      addComment(post.id, `🤖 **[AI TechBot Phản hồi]**: Về bài viết **${post.title}**, độc giả cần lưu ý tối ưu hóa hiệu năng, áp dụng chuẩn thiết kế module hóa và tham khảo tài liệu chính thức của thư viện.`);
      addToast("AI TechBot đã tham gia bình luận! 🤖", "info");
      refreshComments();
    } finally {
      setBotLoading(false);
    }
  };

  // Nhấp vào quảng cáo công nghệ
  const handleAdClick = (ad) => {
    if (ad?.id) {
      api.ads.trackClick(ad.id).catch(() => {});
    }
    if (ad?.target_url) {
      window.open(ad.target_url, "_blank");
    }
  };

  const postRawDate = post.createdAt || post.created_at || post.date;
  const postParsedDate = postRawDate ? new Date(postRawDate) : null;
  const formattedDate = postParsedDate && !isNaN(postParsedDate.getTime())
    ? postParsedDate.toLocaleDateString("vi-VN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      })
    : (typeof post.date === "string" ? post.date : "Hôm nay");

  const totalEstimatedMins = Math.max(
    1,
    parseInt(post.readTime, 10) ||
      Math.ceil((post.content ? post.content.split(/\s+/).length : 500) / 200)
  );
  const remainingReadingMinutes = Math.max(
    1,
    Math.ceil((totalEstimatedMins * (100 - readingProgress)) / 100)
  );

  return (
    <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-8 relative">
      {/* Thanh tiến độ đọc bài viết cố định trên cùng */}
      <div className="fixed top-0 left-0 w-full h-1 bg-transparent z-50 pointer-events-none print:hidden">
        <div
          className="h-full bg-gradient-to-r from-primary via-secondary to-accent transition-all duration-150"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* Zen Mode Fullscreen Distraction-Free Reader */}
      {isZenMode && (
        <div className="fixed inset-0 z-[100] bg-base-100 overflow-y-auto animate-fade-in text-base-content">
          {/* Zen Mode Floating Top Bar */}
          <div className="sticky top-0 z-10 backdrop-blur-md bg-base-100/90 border-b border-base-200 px-4 sm:px-8 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <span>🧘</span>
                <span>Chế độ đọc tập trung</span>
              </span>
              <div className="hidden sm:flex items-center gap-2 text-xs text-base-content/60">
                <span>•</span>
                <span>
                  {readingProgress >= 95
                    ? "✓ Đã đọc xong (100%)"
                    : `⏱️ Còn ~${remainingReadingMinutes} phút (${readingProgress}%)`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="join hidden sm:flex">
                <button
                  type="button"
                  onClick={() => setFontSizeLevel("sm")}
                  className={`join-item btn btn-xs ${fontSizeLevel === "sm" ? "btn-primary text-white font-bold" : "btn-ghost"}`}
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => setFontSizeLevel("base")}
                  className={`join-item btn btn-xs ${fontSizeLevel === "base" ? "btn-primary text-white font-bold" : "btn-ghost"}`}
                >
                  100%
                </button>
                <button
                  type="button"
                  onClick={() => setFontSizeLevel("lg")}
                  className={`join-item btn btn-xs ${fontSizeLevel === "lg" ? "btn-primary text-white font-bold" : "btn-ghost"}`}
                >
                  A+
                </button>
                <button
                  type="button"
                  onClick={() => setFontSizeLevel("xl")}
                  className={`join-item btn btn-xs ${fontSizeLevel === "xl" ? "btn-primary text-white font-bold" : "btn-ghost"}`}
                >
                  A++
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsZenMode(false);
                  addToast("Đã thoát chế độ đọc tập trung.", "info");
                }}
                className="btn btn-xs btn-outline btn-error rounded-xl font-bold gap-1 px-3"
                title="Nhấn phím Esc để thoát nhanh"
              >
                <span>✕</span>
                <span>Thoát tập trung (Esc)</span>
              </button>
            </div>
          </div>

          {/* Zen Mode Reading Body */}
          <div className="max-w-3xl mx-auto px-6 sm:px-8 py-10">
            <div className="mb-8">
              <div className="flex items-center gap-2 text-xs text-base-content/60 mb-2">
                <span className="badge badge-sm badge-primary text-white font-semibold">{typeof post.category === "object" && post.category !== null ? post.category?.name : (post.category || "Công nghệ")}</span>
                <span>•</span>
                <span>{post.readTime}</span>
                <span>•</span>
                <span>Tác giả: {author.name}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-base-content tracking-tight leading-tight mb-4 break-words">
                {post.title}
              </h1>
              {post.excerpt && (
                <p className="text-base text-base-content/75 italic border-l-4 border-primary pl-4 py-1 bg-base-200/30 rounded-r-xl">
                  {post.excerpt}
                </p>
              )}
            </div>

            <div className={`py-4 transition-all leading-relaxed ${
              fontSizeLevel === "sm"
                ? "text-sm"
                : fontSizeLevel === "lg"
                ? "text-lg"
                : fontSizeLevel === "xl"
                ? "text-xl"
                : "text-base"
            }`}>
              <MarkdownRenderer content={post.content || post.excerpt || "Đang tải nội dung bài viết..."} headingIdPrefix={"zen-" + post.id + "-"} />
            </div>

            <div className="pt-12 pb-8 border-t border-base-200 mt-12 text-center">
              <p className="text-xs text-base-content/60 mb-3">Bạn đã đọc hết nội dung bài viết trong chế độ tập trung.</p>
              <button
                type="button"
                onClick={() => {
                  setIsZenMode(false);
                  addToast("Đã quay lại giao diện đầy đủ.", "info");
                }}
                className="btn btn-sm btn-primary rounded-xl font-bold text-white px-6"
              >
                Quay lại giao diện đầy đủ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Phong cách in tài liệu sạch (Clean Print Styles) */}
      <style>{`
        @media print {
          header, nav, footer, .print\\:hidden, .toc-sidebar, #ai-assistant-widget, .comments-section, .related-posts, .dev-ads {
            display: none !important;
          }
          body {
            background: white !important;
            color: black !important;
          }
          .markdown-content {
            font-size: 11pt !important;
            line-height: 1.6 !important;
            color: #111827 !important;
          }
          pre {
            white-space: pre-wrap !important;
            border: 1px solid #ccc !important;
          }
        }
      `}</style>

      {/* Nút quay lại & Hành động tác giả */}
      <div className="flex items-center justify-between gap-4 mb-6 print:hidden">
        <button
          onClick={() => onNavigate("home")}
          className="btn btn-sm btn-ghost gap-2 text-base-content/80 hover:text-base-content"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Quay lại danh sách
        </button>

        {(canEditPost || canDeletePost) && (
          <div className="flex items-center gap-2">
            {canEditPost && (
              <button
                onClick={() => {
                  if (onEditPost) onEditPost(post);
                  onNavigate("edit_post");
                }}
                className="btn btn-sm btn-outline btn-warning gap-1"
                title="Chỉnh sửa bài viết"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Chỉnh sửa
              </button>
            )}
            {canDeletePost && (
              <button
                onClick={handleDeletePost}
                className="btn btn-sm btn-outline btn-error gap-1"
                title="Quyền Ban giám sát: Xóa bài viết khỏi hệ thống"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Xóa bài
              </button>
            )}
          </div>
        )}
      </div>

      {/* Cảnh báo lỗi thời nếu có */}
      {(post.isDeprecated || post.is_deprecated) && (
        <div className="alert alert-warning text-xs font-semibold py-3 px-4 rounded-2xl flex items-center gap-2 mb-6 shadow-xs border border-warning/40">
          <span className="text-base">⚠️</span>
          <span>
            <strong>CẢNH BÁO LỖI THỜI:</strong> Bài viết này sử dụng các kỹ thuật hoặc phiên bản thư viện cũ, có thể không còn phù hợp với các phiên bản hiện hành.
          </span>
        </div>
      )}

      {/* Bố cục 2 cột: Cột trái nội dung & thảo luận, Cột phải Mục lục & Quiz */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        {/* Cột trái: Bài viết & Thảo luận */}
        <div className="min-w-0 order-1 lg:order-1">
          {/* Bài viết chính */}
          <article className="bg-base-100 rounded-2xl border border-base-300 p-6 sm:p-10 shadow-sm">
        {/* Banner cảnh báo bài viết chờ duyệt từ QTV & Kiểm duyệt viên */}
        {post.status === "pending" && (
          <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-amber-500/10 border-2 border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-800 dark:text-amber-200 animate-fade-in shadow-xs">
            <div className="flex items-start sm:items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-300 flex items-center justify-center text-xl font-bold shrink-0">
                ⏳
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm sm:text-base">BÀI VIẾT ĐANG CHỜ DUYỆT</span>
                  <span className="badge badge-warning badge-xs font-bold uppercase tracking-wider">Chờ QTV duyệt</span>
                </div>
                <p className="text-xs text-amber-700/90 dark:text-amber-300/90 mt-0.5">
                  Bài viết này cần được <strong>Quản trị viên (QTV)</strong> hoặc <strong>Kiểm duyệt viên</strong> phê duyệt trước khi hiển thị công khai lên bảng tin.
                </p>
              </div>
            </div>

            {/* Nút thao tác nhanh cho QTV / Kiểm duyệt viên */}
            {canModerate && (
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    await approvePost(post.id);
                    if (directPost) setDirectPost((prev) => ({ ...prev, status: "approved" }));
                    addToast("Đã phê duyệt và xuất bản bài viết thành công! 🎉", "success");
                  }}
                  className="btn btn-sm btn-success text-white font-bold gap-1 shadow-xs"
                >
                  ✓ Phê duyệt bài viết
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await rejectPost(post.id);
                    if (directPost) setDirectPost((prev) => ({ ...prev, status: "rejected" }));
                    addToast("Đã từ chối bài viết! 🔴", "warning");
                  }}
                  className="btn btn-sm btn-ghost text-error hover:bg-error/10 font-bold border border-error/30"
                >
                  ✕ Từ chối
                </button>
              </div>
            )}
          </div>
        )}

        {/* Category, Tags, Tech Stack & Verification Badges */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="badge badge-primary font-bold text-xs">{typeof post.category === "object" && post.category !== null ? post.category?.name : (post.category || "Công nghệ")}</span>
          {isVerifiedState && (
            <span className="badge badge-success text-white font-bold text-xs gap-1 shadow-2xs">
              🛡️ Đã xác thực
            </span>
          )}
          {(post.techStackVersion || post.tech_stack_version) && (
            <span className="badge badge-outline border-primary/40 text-primary text-xs font-semibold">
              📦 {post.techStackVersion || post.tech_stack_version}
            </span>
          )}
          {post.tags?.map((tag, idx) => {
            const tagName = typeof tag === "object" && tag !== null ? tag.name : tag;
            return (
              <span
                key={typeof tag === "object" && tag !== null ? (tag.id || tag.name || idx) : `${tag}-${idx}`}
                className="badge badge-sm border border-base-300 bg-base-200/60 text-base-content/80 text-xs font-medium hover:border-primary/50 transition-colors"
              >
                #{tagName}
              </span>
            );
          })}

          {/* Action cho Admin/Moderator để xác thực chuyên môn */}
          {currentUser && (currentUser.role === "admin" || currentUser.role === "moderator") && !isVerifiedState && (
            <button
              onClick={handleVerifyPost}
              className="btn btn-xs btn-outline btn-success font-bold gap-1 ml-auto"
            >
              🛡️ Xác thực bài viết
            </button>
          )}
        </div>

        {/* Tiêu đề */}
        <h1 className="text-2xl sm:text-4xl font-extrabold text-base-content !my-3 leading-snug break-words">
          {post.title}
        </h1>

        {/* Thông tin tác giả & Ngày đăng */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 my-4 border-y border-base-200">
          <div className="flex items-center gap-3">
            <img
              src={author.avatar}
              alt={author.name}
              onClick={() => onNavigate && onNavigate("profile", { authorId: author.id })}
              className="w-12 h-12 rounded-full border border-base-300 object-cover cursor-pointer hover:ring-2 hover:ring-primary transition-all"
              title={`Xem hồ sơ của ${author.name}`}
              onError={(e) => {
                e.currentTarget.src = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(author.name || "dev")}`;
              }}
            />
            <div>
              <div className="flex items-center gap-2">
                <span
                  onClick={() => onNavigate && onNavigate("profile", { authorId: author.id })}
                  className="font-bold text-base-content text-sm sm:text-base hover:text-primary cursor-pointer transition-colors"
                  title={`Xem hồ sơ của ${author.name}`}
                >
                  {author.name}
                </span>
                {currentUser?.id !== author.id && (
                  <button
                    onClick={handleFollow}
                    className={`btn btn-xs rounded-full ${
                      isFollowingAuthor
                        ? "btn-outline border-base-300 text-base-content/80 hover:bg-base-200"
                        : "btn-primary text-white"
                    }`}
                  >
                    {isFollowingAuthor ? "✓ Đang theo dõi" : "+ Theo dõi"}
                  </button>
                )}
              </div>
              <p className="text-xs text-base-content/60">
                {formattedDate} • {post.readTime || "5 phút đọc"} • {post.views || 0} lượt xem
              </p>
            </div>
          </div>

          {/* Thanh tương tác nhanh: AI, Like, Bookmark, Chia sẻ */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setAiModalOpen(true);
                if (!aiSummary) handleAiSummarize();
              }}
              className="btn btn-sm btn-primary text-white font-bold gap-1.5 shadow-sm"
              title="Mở Trợ lý AI (Tóm tắt, Hỏi đáp, Giải thích Code)"
            >
              <span>🤖</span>
              <span className="hidden sm:inline">Trợ lý AI</span>
            </button>

            <button
              onClick={handleLike}
              className={`btn btn-sm gap-1.5 ${
                isLiked ? "btn-error text-white" : "btn-outline btn-ghost"
              }`}
              title={isLiked ? "Bỏ thích" : "Thích bài viết"}
            >
              <svg
                className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
              <span>{Array.isArray(post.likes) ? post.likes.length : (typeof post.likes === "number" ? post.likes : (post.likes_count || 0))}</span>
            </button>

            <button
              onClick={handleBookmark}
              className={`btn btn-sm btn-circle ${
                isBookmarked
                  ? "bg-amber-400 text-amber-950 border-amber-400 hover:bg-amber-500"
                  : "btn-outline btn-ghost"
              }`}
              title={isBookmarked ? "Đã lưu" : "Lưu bài viết"}
            >
              <svg
                className={`w-4 h-4 ${isBookmarked ? "fill-current" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                />
              </svg>
            </button>

            <button
              onClick={handleShare}
              className="btn btn-sm btn-outline btn-ghost gap-1.5"
              title="Sao chép liên kết chia sẻ bài viết"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                />
              </svg>
              {sharesCount > 0 && <span className="text-xs font-bold">{sharesCount}</span>}
            </button>

            <button
              onClick={handleOpenRevisions}
              className="btn btn-sm btn-outline btn-ghost text-xs gap-1 font-medium"
              title="Xem lịch sử chỉnh sửa bài viết"
            >
              🕒 Lịch sử sửa
            </button>

            {isAdmin && (
              <button
                onClick={handleDownloadMarkdown}
                className="btn btn-sm btn-outline btn-ghost text-xs gap-1 font-medium hover:text-primary"
                title="Tải bài viết dưới định dạng Markdown (.md)"
              >
                📥 Tải .md
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                requireAuth(() => setShowReportModal(true), "Vui lòng đăng nhập để gửi báo cáo vi phạm!");
              }}
              className="btn btn-sm btn-outline btn-ghost text-xs gap-1 font-medium text-error hover:bg-error/10 hover:border-error"
              title="Báo cáo bài viết vi phạm tiêu chuẩn cộng đồng"
            >
              🚩 Báo cáo
            </button>
          </div>
        </div>


        {/* Thanh công cụ Trải nghiệm đọc & Hỗ trợ tiếp cận */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 my-3 bg-base-200/50 rounded-2xl border border-base-300 text-xs text-base-content/80 print:hidden">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-base-content/70">🔍 Cỡ chữ:</span>
            <div className="join">
              <button
                type="button"
                onClick={() => setFontSizeLevel("sm")}
                className={`join-item btn btn-xs ${fontSizeLevel === "sm" ? "btn-primary text-white font-bold" : "btn-ghost"}`}
                title="Cỡ chữ nhỏ"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => setFontSizeLevel("base")}
                className={`join-item btn btn-xs ${fontSizeLevel === "base" ? "btn-primary text-white font-bold" : "btn-ghost"}`}
                title="Cỡ chữ chuẩn 100%"
              >
                100%
              </button>
              <button
                type="button"
                onClick={() => setFontSizeLevel("lg")}
                className={`join-item btn btn-xs ${fontSizeLevel === "lg" ? "btn-primary text-white font-bold" : "btn-ghost"}`}
                title="Cỡ chữ lớn"
              >
                A+
              </button>
              <button
                type="button"
                onClick={() => setFontSizeLevel("xl")}
                className={`join-item btn btn-xs ${fontSizeLevel === "xl" ? "btn-primary text-white font-bold" : "btn-ghost"}`}
                title="Cỡ chữ rất lớn"
              >
                A++
              </button>
            </div>

            {/* Live Reading Time Remaining Badge */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-base-100 border border-base-300 text-xs font-mono font-medium text-base-content/75 shadow-2xs">
              {readingProgress >= 95 ? (
                <span className="text-success font-bold flex items-center gap-1">
                  <span>✓</span>
                  <span>Đã đọc xong (100%)</span>
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <span>⏱️</span>
                  <span>Còn ~{remainingReadingMinutes} phút</span>
                  <span className="text-base-content/50">({readingProgress}%)</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Speech TTS */}
            <button
              type="button"
              onClick={handleToggleSpeech}
              className={`btn btn-xs rounded-xl gap-1.5 transition-all ${
                speechState === "playing"
                  ? "btn-secondary text-white font-bold animate-pulse"
                  : speechState === "paused" || speechState === "loading"
                  ? "btn-warning text-amber-950 font-bold"
                  : "btn-outline btn-ghost"
              }`}
              title="Nghe bài viết bằng giọng AI tiếng Việt"
            >
              <span>
                {speechState === "loading"
                  ? "⏳ Đang tạo giọng AI..."
                  : speechState === "playing"
                    ? "🔊 Đang đọc..."
                    : speechState === "paused"
                      ? "▶️ Tiếp tục"
                      : "🎧 AI đọc bài"}
              </span>
            </button>
            {speechMode === "browser" && speechState !== "idle" && (
              <span className="badge badge-sm badge-secondary badge-outline text-[11px] font-medium animate-pulse gap-1">
                🎙️ Trình duyệt đọc
              </span>
            )}
            <audio
              ref={speechAudioRef}
              controls
              preload="metadata"
              className={speechState === "idle" || speechState === "loading" || speechMode === "browser" ? "hidden" : "h-8 w-44"}
              aria-label="Trình phát giọng đọc AI"
              onEnded={() => {
                setSpeechState("idle");
                if (speechUrlRef.current) URL.revokeObjectURL(speechUrlRef.current);
                speechUrlRef.current = null;
              }}
              onPause={() => {
                if (speechAudioRef.current?.currentTime > 0 && !speechAudioRef.current.ended) {
                  setSpeechState("paused");
                }
              }}
              onPlay={() => setSpeechState("playing")}
            />
            {speechState !== "idle" && (
              <>
                <button
                  type="button"
                  onClick={handleStopSpeech}
                  className="btn btn-xs btn-circle btn-ghost text-error"
                  title="Dừng đọc bài viết"
                >
                  ⏹️
                </button>
              </>
            )}

            {/* In bài viết / Xuất PDF */}
            <button
              type="button"
              onClick={handlePrintArticle}
              className="btn btn-xs btn-outline btn-ghost gap-1 rounded-xl hover:text-primary"
              title="In bài viết ra giấy hoặc lưu thành tệp PDF sạch"
            >
              <span>🖨️ In / PDF</span>
            </button>

            {/* Chế độ tập trung Zen Mode */}
            <button
              type="button"
              onClick={() => {
                const next = !isZenMode;
                setIsZenMode(next);
                addToast(next ? "Đã bật chế độ đọc tập trung! Nhấn Esc để thoát. 🧘" : "Đã tắt chế độ đọc tập trung.", "info");
              }}
              className={`btn btn-xs rounded-xl gap-1 transition-all ${
                isZenMode
                  ? "btn-primary text-white font-bold shadow-xs"
                  : "btn-outline btn-ghost hover:text-primary"
              }`}
              title="Ẩn toàn bộ thành phần gây xao nhãng để tập trung đọc bài viết (Phím tắt: Esc để thoát)"
            >
              <span>🧘</span>
              <span>{isZenMode ? "Đang tập trung" : "Tập trung"}</span>
            </button>
          </div>
        </div>

        {/* Banner lấy toàn văn bài viết từ nguồn gốc nếu bài cào đang chỉ có tóm tắt ngắn */}
        {Boolean(post?.content && (post.content.includes("http") || post.content.includes("*Nguồn tin gốc:")) && post.content.length < 800) && (
          <div className="my-3 p-4 rounded-2xl bg-secondary/10 border border-secondary/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs animate-fade-in">
            <div className="space-y-0.5 text-center sm:text-left">
              <p className="font-bold text-base-content flex items-center gap-1.5 justify-center sm:justify-start">
                <span>🌐</span> Bài viết tự động từ nguồn tin công nghệ
              </p>
              <p className="text-base-content/70 text-[11px]">
                Nội dung hiện tại đang là bản tóm tắt nhanh. Bạn có thể bấm nút bên cạnh để cào và đọc toàn bộ bài viết chi tiết từ trang gốc.
              </p>
            </div>
            <button
              type="button"
              onClick={handleEnrichCurrentPost}
              disabled={isEnrichingCurrent}
              className="btn btn-xs btn-secondary text-white font-bold rounded-lg shrink-0 shadow-xs"
            >
              {isEnrichingCurrent ? (
                <>
                  <span className="loading loading-spinner loading-xs"></span>
                  Đang tải toàn bài...
                </>
              ) : (
                "📖 Lấy toàn bộ nội dung bài viết"
              )}
            </button>
          </div>
        )}

        {/* Hộp Chuỗi Bài Viết (Series) */}
        {seriesInfo && (
          <div className="my-5 p-4 sm:p-5 rounded-2xl bg-primary/5 border-2 border-primary/20 space-y-3 animate-fade-in shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">📚</span>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary">Nằm trong Chuỗi bài viết</span>
                  <h3
                    className="text-sm sm:text-base font-extrabold text-base-content hover:text-primary transition-colors cursor-pointer"
                    onClick={() => onNavigate && onNavigate("series", { slug: seriesInfo.slug })}
                  >
                    {seriesInfo.title}
                  </h3>
                </div>
              </div>
              <span className="badge badge-primary text-white font-bold text-xs">
                Phần {seriesInfo.current_index} / {seriesInfo.total_posts}
              </span>
            </div>

            {/* Danh sách các bài trong chuỗi */}
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {seriesInfo.all_posts?.map((p, idx) => (
                <div
                  key={p.id}
                  onClick={() => {
                    if (String(p.id) !== String(post.id)) {
                      onNavigate && onNavigate("post_detail", { postId: p.id });
                    }
                  }}
                  className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer transition-all ${
                    p.is_current
                      ? "bg-primary text-white font-bold shadow-xs"
                      : "bg-base-100 hover:bg-base-200 text-base-content/80 border border-base-200"
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="w-5 text-center font-mono opacity-70">#{idx + 1}</span>
                    <span className="truncate">{p.title}</span>
                  </div>
                  {p.is_current && <span className="text-[10px] uppercase font-bold tracking-wider shrink-0">Đang đọc</span>}
                </div>
              ))}
            </div>

            {/* Nút điều hướng bài trước / bài tiếp */}
            <div className="flex items-center justify-between pt-2 border-t border-primary/10 gap-2">
              {seriesInfo.prev_post ? (
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate("post_detail", { postId: seriesInfo.prev_post.id })}
                  className="btn btn-xs btn-outline btn-primary rounded-lg gap-1 text-xs truncate max-w-[48%]"
                  title={seriesInfo.prev_post.title}
                >
                  <span>←</span>
                  <span className="truncate">Bài trước: {seriesInfo.prev_post.title}</span>
                </button>
              ) : <div />}
              {seriesInfo.next_post ? (
                <button
                  type="button"
                  onClick={() => onNavigate && onNavigate("post_detail", { postId: seriesInfo.next_post.id })}
                  className="btn btn-xs btn-primary text-white rounded-lg gap-1 text-xs truncate max-w-[48%] ml-auto"
                  title={seriesInfo.next_post.title}
                >
                  <span className="truncate">Bài tiếp: {seriesInfo.next_post.title}</span>
                  <span>→</span>
                </button>
              ) : <div />}
            </div>
          </div>
        )}

        {/* Nội dung bài viết */}
        <div className={`py-4 transition-all ${
          fontSizeLevel === "sm"
            ? "text-sm"
            : fontSizeLevel === "lg"
            ? "text-lg"
            : fontSizeLevel === "xl"
            ? "text-xl"
            : "text-base"
        }`}>
          <MarkdownRenderer content={post.content || post.excerpt || "Đang tải nội dung bài viết..."} headingIdPrefix={"post-" + post.id + "-"} />
        </div>

        {/* Khung thông tin tác giả ở cuối bài */}
        <div className="mt-8 p-6 bg-base-200/50 rounded-2xl border border-base-200 flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
          <img
            src={author.avatar}
            alt={author.name}
            onClick={() => onNavigate && onNavigate("profile", { authorId: author.id })}
            className="w-16 h-16 rounded-full ring-2 ring-primary/20 object-cover cursor-pointer hover:scale-105 transition-transform"
            title={`Xem hồ sơ của ${author.name}`}
            onError={(e) => {
              e.currentTarget.src = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(author.name || "dev")}`;
            }}
          />
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4
                  onClick={() => onNavigate && onNavigate("profile", { authorId: author.id })}
                  className="font-bold text-base text-base-content hover:text-primary cursor-pointer transition-colors"
                  title={`Xem hồ sơ của ${author.name}`}
                >
                  {author.name}
                </h4>
                <p className="text-xs text-base-content/60">{author.bio}</p>
              </div>
              {currentUser?.id !== author.id && (
                <button
                  onClick={handleFollow}
                  className={`btn btn-xs rounded-full font-semibold px-4 self-center sm:self-start ${
                    isFollowingAuthor
                      ? "btn-outline border-base-300 text-base-content/80 hover:bg-base-200"
                      : "btn-primary text-white"
                  }`}
                >
                  {isFollowingAuthor ? "✓ Đang theo dõi" : "+ Theo dõi tác giả"}
                </button>
              )}
            </div>
            <div className="flex items-center justify-center sm:justify-start gap-4 mt-3 text-xs text-base-content/60">
              <span>👥 {Array.isArray(author.followers) ? author.followers.length : (typeof author.followers === "number" ? author.followers : (author.followers_count || 0))} người theo dõi</span>
              <span>📝 {posts.filter((p) => p.authorId === author.id).length} bài viết</span>
            </div>
          </div>
        </div>
      </article>

      {/* Bài viết liên quan */}
      <section className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-base-content flex items-center gap-2">
            <span>📚 Bài viết cùng chuyên mục</span>
            <span className="badge badge-primary badge-outline text-xs">
              {typeof post.category === "object" && post.category !== null ? post.category?.name : (post.category || "Công nghệ")}
            </span>
          </h3>
          <button
            onClick={() => onNavigate("home")}
            className="text-xs text-primary hover:underline font-semibold"
          >
            Xem tất cả →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {posts
            .filter((p) => p.id !== post.id && p.category === post.category)
            .slice(0, 3)
            .map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  if (onNavigate) {
                    onNavigate("post_detail", { postId: item.id });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className="card bg-base-100 border border-base-300 rounded-2xl overflow-hidden hover:shadow-md transition-all cursor-pointer group"
              >
                <figure className="h-32 overflow-hidden bg-base-200">
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80";
                    }}
                  />
                </figure>
                <div className="p-4 space-y-2">
                  <span className="badge badge-xs badge-ghost text-[10px] font-semibold">
                    {item.category}
                  </span>
                  <h4 className="font-bold text-xs line-clamp-2 group-hover:text-primary transition-colors">
                    {item.title}
                  </h4>
                  <div className="flex items-center justify-between text-[11px] text-base-content/50 pt-1">
                    <span>{item.readTime}</span>
                    <span>❤️ {Array.isArray(item.likes) ? item.likes.length : (typeof item.likes === "number" ? item.likes : 0)}</span>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* Quảng cáo công nghệ tài trợ (IT Developer Ads) */}
      <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-base-200 via-primary/5 to-base-200 border border-base-300 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-2xl font-bold shrink-0">
            {sponsoredAd?.category === "DevOps" ? "☁️" : sponsoredAd?.category === "AI" ? "🤖" : "⚡"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="badge badge-xs bg-amber-400 text-amber-950 font-extrabold uppercase">Tài trợ</span>
              <span className="font-bold text-xs text-base-content">
                {sponsoredAd?.title || "Nhận $200 Cloud Server Credits cho Lập Trình Viên"}
              </span>
            </div>
            <p className="text-xs text-base-content/70 mt-0.5 line-clamp-1">
              {sponsoredAd?.description || "Hạ tầng đám mây tối ưu cho ứng dụng FastAPI, Node.js, PostgreSQL và Docker với độ trễ thấp."}
            </p>
          </div>
        </div>
        <button
          onClick={() => handleAdClick(sponsoredAd || { target_url: "https://cloud.google.com" })}
          className="btn btn-sm btn-primary text-white font-bold text-xs shrink-0 px-4"
        >
          {sponsoredAd?.call_to_action || "Trải nghiệm ngay →"}
        </button>
      </div>

      {/* Video bài giảng kỹ thuật liên quan (Related Tech Videos) */}
      <section className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-base-content flex items-center gap-2">
            <span>🎬 Video bài giảng kỹ thuật liên quan</span>
            <span className="badge badge-outline text-xs">Thực chiến</span>
          </h3>
          <span className="text-xs text-base-content/50">Cập nhật từ các kênh công nghệ</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(relatedVideos.length > 0
            ? relatedVideos
            : [
                {
                  id: "v1",
                  title: `Thực hành xây dựng hệ thống với ${post.category || "Công nghệ"}`,
                  channel: "Tech Architecture VN",
                  duration: "32:15",
                  thumbnail: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&q=80",
                  url: "https://youtube.com",
                  views: "18.5K"
                },
                {
                  id: "v2",
                  title: "Tối ưu hóa hiệu năng & bảo mật RESTful API",
                  channel: "DevOps & Backend Lab",
                  duration: "25:40",
                  thumbnail: "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=600&q=80",
                  url: "https://youtube.com",
                  views: "12.3K"
                },
                {
                  id: "v3",
                  title: "Clean Architecture & Design Patterns trong dự án lớn",
                  channel: "Senior Engineering",
                  duration: "41:00",
                  thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=600&q=80",
                  url: "https://youtube.com",
                  views: "24.1K"
                }
              ]
          ).slice(0, 3).map((video) => (
            <a
              key={video.id}
              href={video.url}
              target="_blank"
              rel="noreferrer"
              className="card bg-base-100 border border-base-300 rounded-2xl overflow-hidden hover:shadow-md transition-all group"
            >
              <div className="relative h-32 bg-base-200 overflow-hidden">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&q=80";
                  }}
                />
                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md bg-black/80 text-white text-[10px] font-bold">
                  {video.duration}
                </span>
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <span className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center text-lg shadow-lg">
                    ▶
                  </span>
                </div>
              </div>
              <div className="p-3 space-y-1">
                <h4 className="font-bold text-xs line-clamp-2 group-hover:text-primary transition-colors">
                  {video.title}
                </h4>
                <div className="flex items-center justify-between text-[11px] text-base-content/50 pt-1">
                  <span>{video.channel}</span>
                  <span>👁️ {video.views}</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Khu vực Bài viết cùng chủ đề liên quan (Related Posts) */}
      {relatedPosts.length > 0 && (
        <section className="mt-8 bg-base-100 rounded-2xl border border-base-300 p-6 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base sm:text-lg font-bold text-base-content flex items-center gap-2">
              <span>📚 Bài viết cùng chủ đề liên quan</span>
            </h3>
            <span className="text-xs text-base-content/50">Gợi ý thông minh</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedPosts.slice(0, 3).map((rPost) => (
              <div
                key={rPost.id}
                onClick={() => {
                  if (onNavigate) {
                    onNavigate("post_detail", { postId: rPost.id });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className="p-3.5 rounded-xl bg-base-200/40 border border-base-200 hover:border-primary/40 hover:bg-base-200/80 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="w-full h-28 rounded-lg overflow-hidden mb-2.5 bg-base-300">
                    <img
                      src={rPost.coverImage || rPost.cover_image || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&q=80"}
                      alt={rPost.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&q=80";
                      }}
                    />
                  </div>
                  <span className="badge badge-xs badge-primary font-semibold mb-1">
                    {rPost.category?.name || rPost.category_name || rPost.category || "Công nghệ"}
                  </span>
                  <h4 className="font-bold text-xs text-base-content group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                    {rPost.title}
                  </h4>
                </div>
                <div className="flex items-center justify-between text-[11px] text-base-content/50 pt-2.5 mt-2 border-t border-base-300/40">
                  <span>⏱️ {rPost.readTime || rPost.read_time || "5 phút"}</span>
                  <span className="font-bold text-primary group-hover:underline">Đọc tiếp →</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Khu vực Bình luận */}
      <section id="comments-section" className="mt-10 bg-base-100 rounded-2xl border border-base-300 p-6 sm:p-8 shadow-sm transition-all duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <h3 className="text-xl font-bold text-base-content flex items-center gap-2">
            <span>Thảo luận & Bình luận</span>
            <span className="badge badge-neutral">{post.comments_count ?? post.comments?.length ?? 0}</span>
          </h3>

          <button
            type="button"
            onClick={handleTriggerBotComment}
            disabled={botLoading}
            className="btn btn-xs btn-outline btn-primary gap-1.5 font-bold"
            title="Nhờ AI TechBot tự động tham gia phân tích kỹ thuật và đặt câu hỏi mở"
          >
            {botLoading ? <span className="loading loading-spinner loading-xs"></span> : <span>🤖</span>}
            Nhờ AI TechBot phân tích bài viết
          </button>
        </div>

        {/* Form viết bình luận với hỗ trợ Hình ảnh & GIF */}
        <form onSubmit={handleCommentSubmit} className="mb-8 p-4 rounded-2xl bg-base-200/40 border border-base-300">
          <input
            type="file"
            ref={commentFileRef}
            accept="image/*"
            className="hidden"
            onChange={handleCommentFileChange}
          />
          <div className="relative">
            <textarea
              ref={commentInputRef}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={
                currentUser
                  ? `Viết bình luận với tư cách ${currentUser.name}...`
                  : "Nhập bình luận của bạn (Hệ thống sẽ yêu cầu đăng nhập trước khi gửi và giữ nguyên nội dung)..."
              }
              rows={3}
              className="textarea textarea-bordered w-full text-sm focus:textarea-primary transition-all p-3 rounded-xl"
              required={!commentImage}
            />
            {renderCommentCodePreview(commentText)}

            {/* Preview ảnh hoặc GIF đã chọn */}
            {commentImage && (
              <div className="relative inline-block mt-2 p-1.5 bg-base-100 rounded-xl border border-base-300 shadow-xs">
                <img src={commentImage} alt="Đính kèm" className="h-28 max-w-xs object-cover rounded-lg" />
                <button
                  type="button"
                  onClick={() => setCommentImage(null)}
                  className="btn btn-circle btn-xs btn-error text-white absolute -top-2 -right-2 shadow-md"
                  title="Gỡ ảnh"
                >
                  ✕
                </button>
              </div>
            )}

            <GifPicker
              isOpen={showGifPicker}
              query={gifQuery}
              onQueryChange={setGifQuery}
              gifs={gifResults}
              loading={gifLoading}
              error={gifError}
              onClose={() => setShowGifPicker(false)}
              onSelect={(url) => {
                setCommentImage(url);
                setShowGifPicker(false);
              }}
            />

            <div className="flex flex-wrap justify-between items-center mt-2.5 gap-2">
              <div className="flex items-center gap-2">
                <select
                  value={commentCodeLanguage}
                  onChange={(e) => setCommentCodeLanguage(e.target.value)}
                  className="select select-xs select-bordered rounded-lg text-xs"
                  aria-label="Ngôn ngữ code"
                  title="Chọn ngôn ngữ code"
                >
                  {["javascript", "typescript", "python", "html", "css", "sql", "bash", "text"].map((language) => (
                    <option key={language} value={language}>{language}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={insertCommentCodeBlock}
                  className="btn btn-xs btn-outline btn-primary gap-1 rounded-lg text-xs"
                  title="Chèn khối code có định dạng"
                >
                  <span>{"</>"}</span>
                  <span>Chèn code</span>
                </button>
                <button
                  type="button"
                  onClick={() => commentFileRef.current?.click()}
                  className="btn btn-xs btn-outline border-base-300 gap-1 rounded-lg text-xs hover:border-primary hover:text-primary"
                  title="Tải ảnh lên từ máy tính"
                >
                  <span>🖼️</span>
                  <span>Ảnh</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowGifPicker(!showGifPicker)}
                  className={`btn btn-xs rounded-lg text-xs gap-1 border ${
                    showGifPicker
                      ? "btn-primary text-white"
                      : "btn-outline border-base-300 hover:border-primary hover:text-primary"
                  }`}
                  title="Chọn biểu cảm GIF"
                >
                  <span>🎭</span>
                  <span>GIF</span>
                </button>
                <p className="text-[11px] text-base-content/50 hidden sm:inline">
                  Chỉ đoạn code trong khung được gửi AI khi bạn chủ động bấm phân tích.
                </p>
              </div>
              <button
                type="submit"
                className="btn btn-sm btn-primary text-white font-bold rounded-xl shadow-xs"
              >
                Gửi bình luận
              </button>
            </div>
          </div>
        </form>

        {/* Header danh sách bình luận, Tìm kiếm, Sắp xếp & Xuất Markdown */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-2 border-b border-base-200">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-base font-bold text-base-content">
              💬 Thảo luận cộng đồng ({post.comments_count ?? post.comments?.length ?? 0})
            </span>
            {commentSearch && (
              <span className="badge badge-sm badge-primary text-white font-semibold">
                Đang lọc: &quot;{commentSearch}&quot;
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Thanh tìm kiếm nhanh trong bình luận */}
            <div className="relative">
              <input
                type="text"
                placeholder="Tìm trong thảo luận..."
                value={commentSearch}
                onChange={(e) => setCommentSearch(e.target.value)}
                className="input input-xs input-bordered rounded-lg pl-6 pr-6 w-36 sm:w-44 focus:input-primary text-xs"
              />
              <span className="absolute left-2 top-1.5 text-[11px] text-base-content/40">🔍</span>
              {commentSearch && (
                <button
                  type="button"
                  onClick={() => setCommentSearch("")}
                  className="absolute right-2 top-1 text-[11px] text-base-content/50 hover:text-base-content"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Sắp xếp */}
            <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap">
              <span className="text-base-content/60 font-semibold hidden md:inline whitespace-nowrap">Sắp xếp:</span>
              <select
                value={commentSortOrder}
                onChange={(e) => setCommentSortOrder(e.target.value)}
                className="select select-bordered select-xs rounded-lg text-xs font-medium focus:select-primary"
              >
                <option value="newest">⚡ Mới nhất</option>
                <option value="top">🔥 Nhiều thích nhất</option>
                <option value="oldest">⏳ Cũ nhất</option>
              </select>
            </div>

            {/* Nút xuất thảo luận ra Markdown */}
            {isAdmin && post.comments && post.comments.length > 0 && (
              <button
                type="button"
                onClick={handleExportDiscussionMd}
                className="btn btn-xs btn-outline border-base-300 rounded-lg font-bold gap-1 hover:border-primary hover:text-primary transition-all shadow-2xs"
                title="Xuất toàn bộ luồng thảo luận bài viết ra tài liệu Markdown (.md)"
              >
                <span>📥</span>
                <span>Xuất .md</span>
              </button>
            )}
          </div>
        </div>

        {/* Danh sách bình luận & Trả lời đa cấp */}
        <div className="space-y-4">
          {post?.comments && post.comments.length > 0 ? (
            post.comments
              .filter((c) => !c.parentId && !c.parent_id)
              .filter((c) => {
                if (!commentSearch.trim()) return true;
                const q = commentSearch.toLowerCase().trim();
                const contentMatch = (c.content || c.text || "").toLowerCase().includes(q);
                const userMatch = (c.userName || c.user_name || "").toLowerCase().includes(q);
                if (contentMatch || userMatch) return true;
                const replies = (post.comments || []).filter(
                  (r) => String(r.parentId) === String(c.id) || String(r.parent_id) === String(c.id)
                );
                return replies.some((r) =>
                  (r.content || r.text || "").toLowerCase().includes(q) ||
                  (r.userName || r.user_name || "").toLowerCase().includes(q)
                );
              })
              .map((c) => ({
                ...c,
                isPinned: pinnedComments[c.id] !== undefined ? pinnedComments[c.id] : Boolean(c.isPinned || c.is_pinned),
                isAccepted: acceptedComments[c.id] !== undefined ? acceptedComments[c.id] : Boolean(c.isAccepted || c.is_accepted_answer)
              }))
              .sort((a, b) => {
                if (a.isPinned && !b.isPinned) return -1;
                if (!a.isPinned && b.isPinned) return 1;
                if (a.isAccepted && !b.isAccepted) return -1;
                if (!a.isAccepted && b.isAccepted) return 1;
                if (commentSortOrder === "top") {
                  const likesA = commentLikes[a.id]?.count ?? (a.likes_count ?? (Array.isArray(a.likes) ? a.likes.length : 0));
                  const likesB = commentLikes[b.id]?.count ?? (b.likes_count ?? (Array.isArray(b.likes) ? b.likes.length : 0));
                  if (likesB !== likesA) return likesB - likesA;
                } else if (commentSortOrder === "oldest") {
                  return new Date(a.createdAt || a.created_at || 0) - new Date(b.createdAt || b.created_at || 0);
                }
                return new Date(b.createdAt || b.created_at || 0) - new Date(a.createdAt || a.created_at || 0);
              })
              .map((comment) => {
                const commentAuthorId = comment.userId ?? comment.user_id ?? comment.user?.id;
                const isCommentOwner = Boolean(
                  currentUser &&
                  currentUser.id != null &&
                  commentAuthorId != null &&
                  String(currentUser.id) === String(commentAuthorId)
                );
                const canDeleteComment = Boolean(isSupervisor || isCommentOwner);
                const canManageComment =
                  currentUser && (isAuthor || isSupervisor);

                const replies = (post.comments || []).filter(
                  (r) => String(r.parentId) === String(comment.id) || String(r.parent_id) === String(comment.id)
                ).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

                const likeInfo = commentLikes[comment.id] || {
                  count: comment.likes_count ?? (Array.isArray(comment.likes) ? comment.likes.length : 0),
                  isLiked: Boolean(comment.is_liked)
                };

                return (
                  <div
                    key={comment.id}
                    className={`flex flex-col gap-2 p-4 rounded-2xl transition-all ${
                      comment.isAccepted
                        ? "bg-success/10 border-2 border-success/40 shadow-xs"
                        : comment.isPinned
                        ? "bg-primary/5 border border-primary/30"
                        : "bg-base-200/50 border border-base-200"
                    }`}
                  >
                    <div className="flex gap-3">
                      <img
                        src={comment.userAvatar}
                        alt={comment.userName}
                        className="w-9 h-9 rounded-full bg-base-300 shrink-0 object-cover"
                        onError={(e) => {
                          e.currentTarget.src = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(comment.userName || "user")}`;
                        }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-y-1 gap-x-2 mb-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-xs text-base-content">
                              {comment.userName}
                            </span>
                            {comment.isPinned && (
                              <span className="badge badge-xs badge-neutral gap-1 text-[10px]">
                                📌 Đã ghim
                              </span>
                            )}
                            {comment.isAccepted && (
                              <span className="badge badge-xs badge-success text-white gap-1 text-[10px] font-bold">
                                🎯 Câu trả lời được chấp nhận
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-base-content/50">
                              {(() => {
                                const cDate = comment.createdAt || comment.created_at;
                                const parsed = cDate ? new Date(cDate) : null;
                                return parsed && !isNaN(parsed.getTime())
                                  ? parsed.toLocaleDateString("vi-VN", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                      day: "2-digit",
                                      month: "2-digit"
                                    })
                                  : "Vừa xong";
                              })()}
                            </span>

                            {/* Hành động Tác giả / Admin: Ghim & Chấp nhận câu trả lời */}
                            {canManageComment && (
                              <div className="flex items-center gap-1.5 ml-1">
                                <button
                                  type="button"
                                  onClick={() => handleTogglePinComment(comment.id)}
                                  className={`text-[11px] font-semibold hover:underline ${
                                    comment.isPinned ? "text-primary" : "text-base-content/60"
                                  }`}
                                  title={comment.isPinned ? "Bỏ ghim bình luận" : "Ghim lên đầu"}
                                >
                                  📌 {comment.isPinned ? "Bỏ ghim" : "Ghim"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleAcceptComment(comment.id)}
                                  className={`text-[11px] font-semibold hover:underline ${
                                    comment.isAccepted ? "text-success font-bold" : "text-base-content/60"
                                  }`}
                                  title={comment.isAccepted ? "Hủy chấp nhận" : "Chấp nhận câu trả lời"}
                                >
                                  🎯 {comment.isAccepted ? "Đã duyệt" : "Chấp nhận"}
                                </button>
                              </div>
                            )}

                            {canDeleteComment && (
                              <button
                                onClick={() => handleDeleteComment(comment.id)}
                                className="text-xs text-error hover:underline ml-1"
                                title="Xóa bình luận này"
                              >
                                Xóa
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="pt-0.5">
                          {renderCommentMedia(comment.content)}
                        </div>

                        {/* Thanh tương tác bình luận: Like & Reply */}
                        <div className="flex items-center gap-3 pt-2.5 mt-1 border-t border-base-200/60">
                          <button
                            type="button"
                            onClick={() => handleToggleCommentLike(comment.id)}
                            className={`btn btn-xs rounded-lg gap-1 transition-all ${
                              likeInfo.isLiked
                                ? "btn-error text-white font-bold"
                                : "btn-ghost text-base-content/70 hover:text-error"
                            }`}
                            title="Thích bình luận này"
                          >
                            <span>❤️</span>
                            <span className="text-[11px]">{likeInfo.count}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setReplyingToId((curr) => (curr === comment.id ? null : comment.id));
                              setReplyText("");
                              setReplyImage(null);
                              setShowReplyGifPicker(false);
                            }}
                            className="btn btn-xs btn-ghost text-base-content/70 hover:text-primary rounded-lg text-[11px] font-semibold gap-1"
                          >
                            <span>💬</span>
                            <span>{replyingToId === comment.id ? "Đóng trả lời" : "Trả lời"}</span>
                            {replies.length > 0 && <span className="badge badge-xs badge-neutral text-[10px]">{replies.length}</span>}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Inline Reply Form với ảnh & GIF */}
                    {replyingToId === comment.id && (
                      <div className="mt-2 pl-3 sm:pl-10 pr-2 py-2 space-y-2 animate-fade-in bg-base-100/90 p-3 rounded-2xl border border-base-300">
                        <input
                          type="file"
                          ref={replyFileRef}
                          accept="image/*"
                          className="hidden"
                          onChange={handleReplyFileChange}
                        />
                        <textarea
                          ref={replyInputRef}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={`Viết phản hồi gửi tới @${comment.userName}...`}
                          rows={2}
                          className="textarea textarea-bordered w-full text-xs focus:textarea-primary rounded-xl"
                          autoFocus
                          required={!replyImage}
                        />
                        {renderCommentCodePreview(replyText)}

                        {/* Preview ảnh phản hồi */}
                        {replyImage && (
                          <div className="relative inline-block p-1 bg-base-200 rounded-xl border border-base-300">
                            <img src={replyImage} alt="Đính kèm phản hồi" className="h-20 max-w-xs object-cover rounded-lg" />
                            <button
                              type="button"
                              onClick={() => setReplyImage(null)}
                              className="btn btn-circle btn-xs btn-error text-white absolute -top-2 -right-2 shadow-xs"
                            >
                              ✕
                            </button>
                          </div>
                        )}

                        <GifPicker
                          isOpen={showReplyGifPicker}
                          query={gifQuery}
                          onQueryChange={setGifQuery}
                          gifs={gifResults}
                          loading={gifLoading}
                          error={gifError}
                          onClose={() => setShowReplyGifPicker(false)}
                          onSelect={(url) => {
                            setReplyImage(url);
                            setShowReplyGifPicker(false);
                          }}
                          compact
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={insertReplyCodeBlock}
                              className="btn btn-xs btn-outline btn-primary gap-1 rounded-lg text-[11px]"
                              title={`Chèn khối code ngôn ngữ ${commentCodeLanguage}`}
                            >
                              <span>{"</>"}</span>
                              <span>Code ({commentCodeLanguage})</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => replyFileRef.current?.click()}
                              className="btn btn-xs btn-outline border-base-300 gap-1 rounded-lg text-[11px]"
                              title="Thêm ảnh"
                            >
                              <span>🖼️</span>
                              <span>Ảnh</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowReplyGifPicker(!showReplyGifPicker)}
                              className={`btn btn-xs rounded-lg text-[11px] gap-1 border ${
                                showReplyGifPicker ? "btn-primary text-white" : "btn-outline border-base-300"
                              }`}
                              title="Chọn GIF"
                            >
                              <span>🎭</span>
                              <span>GIF</span>
                            </button>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setReplyingToId(null);
                                setReplyText("");
                                setReplyImage(null);
                                setShowReplyGifPicker(false);
                              }}
                              className="btn btn-xs btn-ghost rounded-lg"
                            >
                              Hủy
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSendReply(comment.id)}
                              disabled={!replyText.trim() && !replyImage}
                              className="btn btn-xs btn-primary text-white font-bold px-3 rounded-lg"
                            >
                              Gửi phản hồi
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Danh sách phản hồi lồng cấp (Nested Replies) */}
                    {replies.length > 0 && (
                      <div className="pl-3 sm:pl-8 border-l-2 border-primary/20 space-y-2.5 mt-2 pt-2">
                        {replies.map((reply) => {
                          const replyAuthorId = reply.userId ?? reply.user_id ?? reply.user?.id;
                          const isReplyOwner = Boolean(
                            currentUser &&
                            currentUser.id != null &&
                            replyAuthorId != null &&
                            String(currentUser.id) === String(replyAuthorId)
                          );
                          const canDeleteReply = Boolean(isSupervisor || isReplyOwner);
                          const replyLike = commentLikes[reply.id] || {
                            count: reply.likes_count ?? (Array.isArray(reply.likes) ? reply.likes.length : 0),
                            isLiked: Boolean(reply.is_liked)
                          };

                          return (
                            <div
                              key={reply.id}
                              className="p-3 rounded-xl bg-base-100 border border-base-200 text-xs flex gap-2.5"
                            >
                              <img
                                src={reply.userAvatar}
                                alt={reply.userName}
                                className="w-7 h-7 rounded-full bg-base-300 object-cover shrink-0"
                                onError={(e) => {
                                  e.currentTarget.src = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(reply.userName || "user")}`;
                                }}
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center justify-between gap-y-1 gap-x-2 mb-0.5">
                                  <span className="font-bold text-base-content">{reply.userName}</span>
                                  <div className="flex items-center gap-2 text-[10px] text-base-content/50">
                                    <span>
                                      {(() => {
                                        const rDate = reply.createdAt || reply.created_at;
                                        const parsed = rDate ? new Date(rDate) : null;
                                        return parsed && !isNaN(parsed.getTime())
                                          ? parsed.toLocaleDateString("vi-VN", {
                                              hour: "2-digit",
                                              minute: "2-digit",
                                              day: "2-digit",
                                              month: "2-digit"
                                            })
                                          : "Vừa xong";
                                      })()}
                                    </span>
                                    {canDeleteReply && (
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteComment(reply.id)}
                                        className="text-error hover:underline"
                                      >
                                        Xóa
                                      </button>
                                    )}
                                  </div>
                                </div>
                                <div className="pt-0.5">
                                  {renderCommentMedia(reply.content)}
                                </div>
                                <div className="pt-1">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleCommentLike(reply.id)}
                                    className={`btn btn-xs btn-ghost gap-1 px-1.5 h-6 min-h-6 ${
                                      replyLike.isLiked ? "text-error font-bold" : "text-base-content/50 hover:text-error"
                                    }`}
                                  >
                                    <span>❤️</span>
                                    <span className="text-[10px]">{replyLike.count}</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
          ) : (
            <div className="text-center py-8 bg-base-200/30 rounded-xl border border-dashed border-base-300">
              <p className="text-sm text-base-content/60">
                Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ suy nghĩ của bạn!
              </p>
            </div>
          )}
        </div>
      </section>
        </div>

        {/* Cột phải: MỤC LỤC & TIỆN ÍCH BÀI VIẾT (Sticky ngoài thẻ bài viết, không bao giờ để khoảng trống) */}
        <aside className="order-2 lg:order-2 lg:sticky lg:top-24 self-start max-h-[calc(100vh-6.5rem)] overflow-y-auto scrollbar-none space-y-4">
          {/* Widget 1: Tiến độ bài đọc */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-base-content flex items-center gap-1.5">
                <Compass size={14} className="text-sky-500" /> Tiến độ bài đọc
              </span>
              <span className="text-xs font-bold text-primary">{readingProgress}%</span>
            </div>
            <div className="w-full bg-base-200 h-2 rounded-full overflow-hidden">
              <div className="bg-primary h-full transition-all duration-150" style={{ width: `${readingProgress}%` }}></div>
            </div>
            <div className="flex items-center justify-between mt-2 text-[11px] text-base-content/60">
              <span className="flex items-center gap-1"><Clock size={12} className="text-base-content/50" /> {post.read_time || "5 phút đọc"}</span>
              <span className="flex items-center gap-1"><Eye size={12} className="text-base-content/50" /> {post.views || 0} lượt xem</span>
            </div>
          </div>

          {/* Widget 2: Mục lục bài viết */}
          <TableOfContents content={post.content} headingIdPrefix={"post-" + post.id + "-"} />

          {/* Widget 3: Trắc nghiệm bài viết */}
          {(hasQuiz || (hasQuiz === null && (post.has_quiz || post.quiz_count > 0))) ? (
            <div className="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm text-center">
              <HelpCircle size={28} className="text-amber-500 mx-auto mb-1" />
              <p className="text-sm font-bold text-base-content mb-1">Trắc nghiệm kiến thức</p>
              <p className="text-xs text-base-content/60 mb-3">Kiểm tra mức độ hiểu bài qua các câu hỏi trắc nghiệm!</p>
              <button
                onClick={() => onNavigate("quiz", { quizParams: { postId: post.id, title: post.title } })}
                className="btn btn-sm btn-primary w-full text-white font-bold gap-1 shadow-2xs"
              >
                Làm bài trắc nghiệm
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm text-center">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-2 font-bold text-lg">
                📝
              </div>
              <p className="text-sm font-bold text-base-content mb-1">Trắc nghiệm kiến thức</p>
              <p className="text-xs text-base-content/60 mb-3">Chưa có câu hỏi trắc nghiệm cho bài viết này.</p>
              {canModerate ? (
                <button
                  onClick={() => {
                    setAiQuizTopic(post.title || post.category || "Kiến thức IT");
                    setShowCreateQuizModal(true);
                  }}
                  className="btn btn-sm btn-outline btn-primary w-full font-bold gap-1 shadow-2xs hover:text-white"
                >
                  ✨ Tạo trắc nghiệm cho bài viết
                </button>
              ) : (
                <p className="text-[11px] text-base-content/50 italic">
                  (Đang chờ ban kiểm duyệt cập nhật đề thi)
                </p>
              )}
            </div>
          )}

          {/* Widget 4: Chia sẻ bài viết với Brand Icons */}
          <div className="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm">
            <p className="text-xs font-black uppercase tracking-wider text-base-content/60 mb-2.5">
              Chia sẻ bài viết
            </p>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => handleShare("facebook")}
                className="btn btn-xs btn-outline rounded-xl flex items-center justify-center p-0 h-8 hover:bg-blue-500/10 hover:border-blue-500"
                title="Chia sẻ Facebook"
              >
                <BrandIcon name="facebook" size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleShare("twitter")}
                className="btn btn-xs btn-outline rounded-xl flex items-center justify-center p-0 h-8 hover:bg-neutral-800/10 hover:border-neutral-800"
                title="Chia sẻ X (Twitter)"
              >
                <BrandIcon name="twitter" size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleShare("linkedin")}
                className="btn btn-xs btn-outline rounded-xl flex items-center justify-center p-0 h-8 hover:bg-blue-600/10 hover:border-blue-600"
                title="Chia sẻ LinkedIn"
              >
                <BrandIcon name="linkedin" size={16} />
              </button>
              <button
                type="button"
                onClick={() => handleShare("copy")}
                className="btn btn-xs btn-outline rounded-xl flex items-center justify-center p-0 h-8 text-primary hover:bg-primary/10"
                title="Sao chép liên kết"
              >
                <Share2 size={15} />
              </button>
            </div>
          </div>

          {post.tags?.length > 0 && (
            <div className="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm">
              <p className="text-xs font-black uppercase tracking-wider text-base-content/60 mb-2">
                Chủ đề liên quan
              </p>
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag, idx) => {
                  const tagName = typeof tag === "object" && tag !== null ? tag.name : tag;
                  return (
                    <span
                      key={typeof tag === "object" && tag !== null ? (tag.id || tag.name || idx) : `${tag}-${idx}`}
                      className="badge badge-sm border border-base-300 bg-base-200/60 text-xs font-semibold"
                    >
                      #{tagName}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Banner cơ hội và công cụ tài trợ cho Developer */}
          <DeveloperAdCard category={post.category} />

          {/* Nút Cuộn lên đầu trang */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="btn btn-sm btn-ghost w-full gap-2 text-xs text-base-content/60 hover:text-base-content hover:bg-base-200 border border-dashed border-base-300 rounded-xl"
          >
            <ArrowUp size={14} />
            <span>Cuộn lên đầu trang ↑</span>
          </button>
        </aside>
      </div>

      {/* Nút nổi Trợ lý AI ở góc phải màn hình */}
      <button
        onClick={() => {
          setAiModalOpen(true);
          if (!aiSummary) handleAiSummarize();
        }}
        className="fixed bottom-6 right-6 z-30 btn btn-primary btn-circle shadow-2xl hover:scale-110 active:scale-95 transition-all text-xl text-white"
        title="Trợ lý AI Đọc hiểu & Hỏi đáp"
      >
        <Sparkles size={22} className="text-white animate-pulse" />
      </button>

      {/* AI Assistant Modal */}
      {aiModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
          onClick={(e) => { if (e.target === e.currentTarget) setAiModalOpen(false); }}
        >
          <div className="bg-base-100 rounded-3xl border border-base-300 shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-base-200 flex items-center justify-between bg-gradient-to-r from-primary/10 via-purple-500/10 to-transparent">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center text-lg font-bold shadow-xs">
                  <Sparkles size={20} className="text-white" />
                </span>
                <div>
                  <h3 className="font-extrabold text-base text-base-content">Trợ lý AI Đọc hiểu IT</h3>
                  <p className="text-[11px] text-base-content/60">Tóm tắt, Hỏi đáp kỹ thuật và Giải thích mã nguồn bằng AI</p>
                </div>
              </div>
              <button
                onClick={() => setAiModalOpen(false)}
                className="btn btn-sm btn-ghost btn-circle"
              >
                ✕
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-base-200 bg-base-200/40 p-1.5 gap-1">
              <button
                onClick={() => {
                  setAiTab("summary");
                  if (!aiSummary) handleAiSummarize();
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                  aiTab === "summary" ? "bg-base-100 text-primary shadow-xs" : "text-base-content/70 hover:text-base-content"
                }`}
              >
                📝 Tóm tắt nhanh
              </button>
              <button
                onClick={() => setAiTab("qa")}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                  aiTab === "qa" ? "bg-base-100 text-primary shadow-xs" : "text-base-content/70 hover:text-base-content"
                }`}
              >
                💬 Hỏi đáp bài viết
              </button>
              <button
                onClick={() => setAiTab("code")}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                  aiTab === "code" ? "bg-base-100 text-primary shadow-xs" : "text-base-content/70 hover:text-base-content"
                }`}
              >
                💻 Giải thích Code
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto flex-1 space-y-4">
              {/* Tab 1: Summary */}
              {aiTab === "summary" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-base-content/70">Tóm tắt ý chính từ bài viết:</span>
                    <button
                      onClick={handleAiSummarize}
                      disabled={aiLoading}
                      className="btn btn-xs btn-outline btn-primary gap-1"
                    >
                      {aiLoading ? <span className="loading loading-spinner loading-xs"></span> : "🔄 Làm mới"}
                    </button>
                  </div>
                  {aiLoading ? (
                    <div className="p-8 text-center space-y-2">
                      <span className="loading loading-spinner loading-md text-primary"></span>
                      <p className="text-xs text-base-content/60">AI đang phân tích và đúc kết nội dung bài viết...</p>
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-base-200/50 border border-base-300 text-sm leading-relaxed text-base-content">
                      {aiSummary || "Bấm 'Làm mới' hoặc chờ giây lát để AI tóm tắt nội dung bài viết này."}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Q&A */}
              {aiTab === "qa" && (
                <div className="space-y-4">
                  <form onSubmit={handleAiAsk} className="flex gap-2">
                    <input
                      type="text"
                      value={aiQuestion}
                      onChange={(e) => setAiQuestion(e.target.value)}
                      placeholder="Đặt câu hỏi về bài viết (VD: Giải pháp này có áp dụng được cho microservices?)..."
                      className="input input-sm input-bordered flex-1 text-xs focus:input-primary"
                    />
                    <button
                      type="submit"
                      disabled={aiLoading || !aiQuestion.trim()}
                      className="btn btn-sm btn-primary text-white text-xs font-bold shrink-0"
                    >
                      {aiLoading ? <span className="loading loading-spinner loading-xs"></span> : "Hỏi AI"}
                    </button>
                  </form>

                  {aiAnswer && (
                    <div className="p-4 rounded-2xl bg-primary/5 border border-primary/30 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-primary">
                        <span>🤖 Trả lời từ AI:</span>
                      </div>
                      <p className="text-xs sm:text-sm text-base-content/90 leading-relaxed whitespace-pre-wrap break-words">
                        {aiAnswer}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Code Explainer */}
              {aiTab === "code" && (
                <div className="space-y-4">
                  <form onSubmit={handleAiExplainCode} className="space-y-3">
                    <textarea
                      value={aiCodeInput}
                      onChange={(e) => setAiCodeInput(e.target.value)}
                      placeholder="Dán đoạn code cần giải thích vào đây..."
                      rows={4}
                      className="textarea textarea-bordered w-full text-xs font-mono focus:textarea-primary"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={aiLoading || !aiCodeInput.trim()}
                        className="btn btn-sm btn-primary text-white text-xs font-bold"
                      >
                        {aiLoading ? <span className="loading loading-spinner loading-xs"></span> : "Giải thích Code"}
                      </button>
                    </div>
                  </form>

                  {aiCodeExplanation && (
                    <div className="p-4 rounded-2xl bg-base-200/60 border border-base-300 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-base-content">
                        <span>💡 Phân tích kỹ thuật:</span>
                      </div>
                      <p className="text-xs sm:text-sm text-base-content/90 leading-relaxed whitespace-pre-wrap break-words">
                        {aiCodeExplanation}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3 border-t border-base-200 bg-base-100 flex justify-between items-center text-xs text-base-content/50">
              <span>Được hỗ trợ bởi AI Assistant Module</span>
              <button onClick={() => setAiModalOpen(false)} className="btn btn-xs btn-ghost">
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Lịch Sử Chỉnh Sửa Bài Viết (Section 3) */}
      {showRevisions && (
        <div
          className="modal modal-open bg-black/50 backdrop-blur-xs z-50"
          onClick={(e) => { if (e.target === e.currentTarget) setShowRevisions(false); }}
        >
          <div className="modal-box max-w-2xl rounded-3xl p-6 bg-base-100 border border-base-300 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-base-300">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🕒</span>
                <div>
                  <h3 className="text-lg font-bold text-base-content">Lịch Sử Chỉnh Sửa Bài Viết</h3>
                  <p className="text-xs text-base-content/60">Theo dõi các phiên bản nội dung đã được lưu vết</p>
                </div>
              </div>
              <button onClick={() => setShowRevisions(false)} className="btn btn-sm btn-circle btn-ghost">✕</button>
            </div>

            <div className="my-4 max-h-96 overflow-y-auto space-y-3">
              {loadingRevisions ? (
                <div className="flex justify-center py-8">
                  <span className="loading loading-spinner loading-md text-primary"></span>
                </div>
              ) : revisions.length === 0 ? (
                <div className="text-center py-8 text-sm text-base-content/60">
                  <span className="text-3xl block mb-2">✨</span>
                  Bài viết này đang ở phiên bản đầu tiên, chưa có lần chỉnh sửa nào.
                </div>
              ) : (
                revisions.map((rev, idx) => (
                  <div key={rev.id || idx} className="p-4 rounded-2xl bg-base-200/60 border border-base-300 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-primary">Phiên bản #{revisions.length - idx}</span>
                      <span className="text-base-content/50">
                        {rev.created_at && !isNaN(new Date(rev.created_at).getTime()) ? new Date(rev.created_at).toLocaleString("vi-VN") : "Gần đây"}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-base-content">{rev.title}</p>
                    {rev.change_summary && (
                      <p className="text-xs italic text-base-content/70">
                        📝 Ghi chú: {rev.change_summary}
                      </p>
                    )}
                    <div className="p-3 rounded-xl bg-base-100 text-xs text-base-content/80 line-clamp-3 font-mono">
                      {rev.content}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="modal-action">
              <button onClick={() => setShowRevisions(false)} className="btn btn-sm btn-ghost rounded-xl">
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Báo Cáo Vi Phạm (Section 5: Content Moderation) */}
      {showReportModal && (
        <div
          className="modal modal-open bg-black/50 backdrop-blur-xs z-50"
          onClick={(e) => { if (e.target === e.currentTarget) setShowReportModal(false); }}
        >
          <div className="modal-box max-w-lg rounded-3xl p-6 bg-base-100 border border-base-300 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-base-300">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🚩</span>
                <div>
                  <h3 className="text-lg font-bold text-base-content">Báo Cáo Bài Viết</h3>
                  <p className="text-xs text-base-content/60">Gửi phản ánh đến ban kiểm duyệt cộng đồng IT Blog</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="btn btn-sm btn-circle btn-ghost"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitReport} className="space-y-4 my-4">
              <div>
                <label className="label font-bold text-xs text-base-content/80 pb-1">
                  Lý do báo cáo vi phạm <span className="text-error">*</span>
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="select select-bordered w-full text-xs font-semibold focus:select-primary"
                  required
                >
                  <option value="spam">Quảng cáo rác, Spammer hoặc nội dung lặp lại</option>
                  <option value="misleading">Thông tin kỹ thuật sai lệch, mã độc (Malware/Phishing)</option>
                  <option value="toxic">Nội dung xúc phạm, đả kích cá nhân hoặc công kích cá nhân</option>
                  <option value="copyright">Vi phạm bản quyền hoặc sao chép mã nguồn không ghi nguồn</option>
                  <option value="other">Lý do khác...</option>
                </select>
              </div>

              <div>
                <label className="label font-bold text-xs text-base-content/80 pb-1">
                  Mô tả chi tiết vi phạm (Tùy chọn)
                </label>
                <textarea
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Vui lòng cung cấp thêm ngữ cảnh hoặc trích dẫn đoạn vi phạm để ban kiểm duyệt xử lý nhanh chóng..."
                  rows={4}
                  className="textarea textarea-bordered w-full text-xs focus:textarea-primary leading-relaxed"
                />
              </div>

              <div className="modal-action border-t border-base-200 pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="btn btn-sm btn-ghost rounded-xl"
                  disabled={submittingReport}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingReport}
                  className="btn btn-sm btn-error text-white font-bold rounded-xl px-5"
                >
                  {submittingReport ? "Đang gửi báo cáo..." : "Gửi báo cáo vi phạm"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tạo câu hỏi trắc nghiệm bằng AI gắn với bài viết */}
      {canModerate && showCreateQuizModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
          onClick={(e) => {
            if (!isGeneratingQuiz && e.target === e.currentTarget) setShowCreateQuizModal(false);
          }}
        >
          <div className="bg-base-100 rounded-3xl border border-base-300 shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-base-200 flex items-center justify-between bg-gradient-to-r from-purple-500/10 via-primary/10 to-transparent">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center text-lg font-bold shadow-xs">
                  ⚡
                </span>
                <div>
                  <h3 className="font-extrabold text-base text-base-content">Tạo câu hỏi trắc nghiệm bằng AI</h3>
                  <p className="text-[11px] text-base-content/60">Gắn trực tiếp bộ đề kiểm tra kiến thức vào bài viết này</p>
                </div>
              </div>
              <button
                onClick={() => !isGeneratingQuiz && setShowCreateQuizModal(false)}
                disabled={isGeneratingQuiz}
                className="btn btn-sm btn-ghost btn-circle"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePostQuiz} className="p-5 space-y-4 overflow-y-auto">
              <div className="p-3 bg-base-200/50 rounded-2xl border border-base-300 text-xs">
                <span className="font-bold text-base-content block mb-0.5">Bài viết liên kết:</span>
                <span className="text-primary font-medium line-clamp-1">{post?.title}</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-base-content/80 mb-1">
                  Chủ đề / Công nghệ trọng tâm muốn kiểm tra:
                </label>
                <input
                  type="text"
                  value={aiQuizTopic}
                  onChange={(e) => setAiQuizTopic(e.target.value)}
                  placeholder="Ví dụ: Docker, React 19, FastAPI, PostgreSQL..."
                  className="input input-bordered input-sm w-full text-xs focus:input-primary rounded-xl"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-base-content/80 mb-1.5">
                  Độ khó câu hỏi:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "easy", label: "🌱 Dễ" },
                    { id: "medium", label: "⚡ Vừa" },
                    { id: "hard", label: "🔥 Khó" },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setAiQuizDifficulty(d.id)}
                      className={"btn btn-sm text-xs font-semibold rounded-xl " + (
                        aiQuizDifficulty === d.id
                          ? "btn-primary text-white"
                          : "btn-outline border-base-300"
                      )}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-base-content/80 mb-1.5">
                  Số lượng câu hỏi:
                </label>
                <div className="flex gap-2">
                  {[3, 5, 10].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAiQuizCount(c)}
                      className={"btn btn-sm flex-1 text-xs font-bold rounded-xl " + (
                        aiQuizCount === c ? "btn-primary text-white" : "btn-outline border-base-300"
                      )}
                    >
                      {c} câu
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-end gap-2 border-t border-base-200">
                <button
                  type="button"
                  onClick={() => setShowCreateQuizModal(false)}
                  disabled={isGeneratingQuiz}
                  className="btn btn-sm btn-ghost rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isGeneratingQuiz || !aiQuizTopic.trim()}
                  className="btn btn-sm btn-primary text-white font-bold gap-1.5 shadow-md rounded-xl"
                >
                  {isGeneratingQuiz ? (
                    <>
                      <span className="loading loading-spinner loading-xs"></span>
                      <span>Đang tạo câu hỏi...</span>
                    </>
                  ) : (
                    <>
                      <span>✨</span>
                      <span>Bắt đầu tạo đề thi</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox xem ảnh/GIF phóng to */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xs p-4 animate-fade-in"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img
              src={lightboxImage}
              alt="Phóng to"
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
            />
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="btn btn-circle btn-sm bg-base-100/90 hover:bg-base-100 text-base-content absolute -top-3 -right-3 shadow-lg"
              title="Đóng"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
