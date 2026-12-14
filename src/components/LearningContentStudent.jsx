
import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Network,
  FileText,
  Video,
  RefreshCw,
  AlertCircle,
  Download,
  Lightbulb,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
} from "lucide-react";
import { supabase } from "../lib/supabase";

// Bucket penyimpanan
const PDF_BUCKET = "learning-content-pdf";
const VIDEO_BUCKET = "learning-content-video";

function getYoutubeEmbed(url) {
  if (!url) return null;

  try {
    const parsed = new URL(url);
    let videoId = "";

    if (parsed.hostname.includes("youtu.be")) {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else {
      videoId =
        parsed.searchParams.get("v") ||
        parsed.pathname.split("/").filter(Boolean).pop() ||
        "";
    }

    return videoId
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : null;
  } catch {
    return null;
  }
}

function ContentSection({ title, icon: Icon, children }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 p-5">
        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
          <Icon size={21} />
        </div>
        <h2 className="font-bold text-slate-800">{title}</h2>
      </div>

      <div className="p-5 md:p-6">{children}</div>
    </section>
  );
}

function ImageGallery({ images = [] }) {
  const validImages = images.filter((image) => image?.url);
  const [activeImage, setActiveImage] = useState(null);
  const [zoom, setZoom] = useState(1);

  const openImage = (image) => {
    setActiveImage(image);
    setZoom(1);
  };

  const closeImage = () => {
    setActiveImage(null);
    setZoom(1);
  };

  useEffect(() => {
    if (!activeImage) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeImage();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeImage]);

  if (!validImages.length) return null;

  return (
    <>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {validImages.map((image, index) => (
          <figure
            key={image.path || image.url || index}
            className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
          >
            <img
              src={image.url}
              alt="Gambar materi pembelajaran"
              className="max-h-80 w-full object-contain"
              loading="lazy"
            />

            <button
              type="button"
              onClick={() => openImage(image)}
              aria-label="Perbesar gambar"
              title="Perbesar gambar"
              className="absolute right-3 top-3 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white shadow-lg transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
            >
              <Maximize2 size={16} />
              Perbesar
            </button>
          </figure>
        ))}
      </div>

      {activeImage && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Tampilan perbesar gambar"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeImage();
          }}
        >
          <div className="absolute right-4 top-4 flex items-center gap-2 rounded-xl bg-slate-900/90 p-2 shadow-xl">
            <button
              type="button"
              onClick={() =>
                setZoom((value) =>
                  Math.max(1, +(value - 0.25).toFixed(2))
                )
              }
              disabled={zoom <= 1}
              aria-label="Perkecil gambar"
              title="Zoom out"
              className="rounded-lg p-2 text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ZoomOut size={21} />
            </button>

            <span className="min-w-14 text-center text-sm font-semibold text-white">
              {Math.round(zoom * 100)}%
            </span>

            <button
              type="button"
              onClick={() =>
                setZoom((value) =>
                  Math.min(4, +(value + 0.25).toFixed(2))
                )
              }
              disabled={zoom >= 4}
              aria-label="Perbesar gambar"
              title="Zoom in"
              className="rounded-lg p-2 text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ZoomIn size={21} />
            </button>

            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Atur ulang ukuran"
              title="Reset zoom"
              className="rounded-lg p-2 text-white hover:bg-slate-700"
            >
              <RotateCcw size={19} />
            </button>

            <button
              type="button"
              onClick={closeImage}
              aria-label="Tutup gambar"
              title="Tutup"
              className="rounded-lg p-2 text-white hover:bg-red-600"
            >
              <X size={22} />
            </button>
          </div>

          <div className="flex h-full w-full items-center justify-center overflow-auto pt-16">
            <img
              src={activeImage.url}
              alt="Gambar materi pembelajaran diperbesar"
              draggable="false"
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: "center center",
              }}
              className="max-h-full max-w-full select-none object-contain transition-transform duration-150"
            />
          </div>
        </div>
      )}
    </>
  );
}

export default function LearningContentStudent() {
  const [content, setContent] = useState(null);
  const [pdfUrl, setPdfUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");
  const [studentId, setStudentId] = useState(null);
  const [promptAnswer, setPromptAnswer] = useState("");
  const [answerLoading, setAnswerLoading] = useState(false);
  const [answerSaving, setAnswerSaving] = useState(false);
  const [answerMessage, setAnswerMessage] = useState("");
  const [answerError, setAnswerError] = useState("");

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError("");
    setFileError("");
    setPdfUrl("");
    setVideoUrl("");

    try {
      const { data, error: fetchError } = await supabase
        .from("learning_contents")
        .select("*")
        .eq("slug", "asas-kontinuitas")
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (!data) {
        setContent(null);
        return;
      }

      setContent(data);

      // Mengambil identitas siswa
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const currentStudentId = authData?.user?.id || null;
      setStudentId(currentStudentId);

      // Mengambil jawaban pertanyaan pemantik
      if (currentStudentId) {
        setAnswerLoading(true);

        const { data: savedAnswer, error: answerFetchError } =
          await supabase
            .from("prompt_answers")
            .select("answer")
            .eq("student_id", currentStudentId)
            .eq("content_id", data.id)
            .maybeSingle();

        if (answerFetchError) {
          console.error(
            "Gagal memuat jawaban pemantik:",
            answerFetchError
          );

          setAnswerError(
            "Jawaban sebelumnya belum dapat dimuat. " +
              answerFetchError.message
          );
        } else {
          setPromptAnswer(savedAnswer?.answer || "");
        }

        setAnswerLoading(false);
      } else {
        setPromptAnswer("");
      }

      // ==========================================
      // MEMUAT PDF DARI SUPABASE STORAGE
      // ==========================================

      if (data.pdf_path) {
        const cleanPdfPath = String(data.pdf_path)
          .replace(/^\/+/, "")
          .replace(new RegExp(`^${PDF_BUCKET}/`), "");

        const { data: publicPdfData } = supabase.storage
          .from(PDF_BUCKET)
          .getPublicUrl(cleanPdfPath);

        if (publicPdfData?.publicUrl) {
          setPdfUrl(publicPdfData.publicUrl);
        } else {
          setFileError(
            "URL PDF belum dapat dibuat. Periksa alamat file PDF di Supabase."
          );
        }
      }

      // ==========================================
      // MEMUAT VIDEO INTERAKTIF DARI BUCKET PUBLIC
      // ==========================================

      if (data.video_path) {
        const cleanVideoPath = String(data.video_path)
          .replace(/^\/+/, "")
          .replace(new RegExp(`^${VIDEO_BUCKET}/`), "");

        const { data: publicVideoData } = supabase.storage
          .from(VIDEO_BUCKET)
          .getPublicUrl(cleanVideoPath);

        if (publicVideoData?.publicUrl) {
          setVideoUrl(publicVideoData.publicUrl);
        } else {
          setFileError((previous) =>
            [
              previous,
              "URL Video belum dapat dibuat. Periksa lokasi file video di Supabase.",
            ]
              .filter(Boolean)
              .join(" ")
          );
        }
      }
    } catch (err) {
      console.error("Gagal memuat konten siswa:", err);

      setError(
        "Konten pembelajaran gagal dimuat: " + err.message
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  // ==========================================
  // MENYIMPAN JAWABAN PERTANYAAN PEMANTIK
  // ==========================================

  async function savePromptAnswer(event) {
    event.preventDefault();

    setAnswerMessage("");
    setAnswerError("");

    if (!studentId) {
      setAnswerError(
        "Silakan login sebagai siswa terlebih dahulu untuk mengirim jawaban."
      );
      return;
    }

    if (!content?.id) {
      setAnswerError("Konten pertanyaan belum tersedia.");
      return;
    }

    if (!promptAnswer.trim()) {
      setAnswerError(
        "Tuliskan jawaban terlebih dahulu sebelum mengirim."
      );
      return;
    }

    setAnswerSaving(true);

    const { error: saveError } = await supabase
      .from("prompt_answers")
      .upsert(
        {
          content_id: content.id,
          student_id: studentId,
          answer: promptAnswer.trim(),
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "student_id,content_id",
        }
      );

    if (saveError) {
      console.error(
        "Gagal menyimpan jawaban pemantik:",
        saveError
      );

      setAnswerError(
        "Jawaban gagal disimpan: " + saveError.message
      );

      setAnswerSaving(false);
      return;
    }

    // Memperbarui progres pembelajaran
    const { error: progressError } = await supabase
      .from("student_progress")
      .upsert(
        {
          user_id: studentId,
          activity_key: "learning_content",
          completed: true,
          completed_at: new Date().toISOString(),
        },
        {
          onConflict: "user_id,activity_key",
        }
      );

    if (progressError) {
      console.error(
        "Jawaban tersimpan, tetapi progres gagal diperbarui:",
        progressError
      );

      setAnswerMessage(
        "Jawaban berhasil disimpan, tetapi progres belum berhasil diperbarui. Silakan coba kirim ulang."
      );
    } else {
      setAnswerMessage(
        "Jawaban berhasil dikirim dan tersimpan. Aktivitas materi tercatat selesai."
      );
    }

    setAnswerSaving(false);
  }

  // ==========================================
  // TAMPILAN LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center text-slate-500">
        Memuat materi terbaru dari guru...
      </div>
    );
  }

  // ==========================================
  // TAMPILAN ERROR
  // ==========================================

  if (error) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-8">
        <div className="flex items-center gap-2 text-red-700">
          <AlertCircle size={20} />
          <p className="text-sm">{error}</p>
        </div>

        <button
          onClick={loadContent}
          className="mt-4 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Coba Muat Ulang
        </button>
      </div>
    );
  }

  // ==========================================
  // JIKA MATERI BELUM TERSEDIA
  // ==========================================

  if (!content) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <BookOpen
          size={42}
          className="mx-auto mb-3 text-slate-300"
        />

        <h2 className="font-bold text-slate-800">
          Materi Belum Tersedia
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Guru belum menyimpan konten pembelajaran.
        </p>
      </div>
    );
  }

  const youtubeEmbed = getYoutubeEmbed(content.youtube_url);

  // ==========================================
  // TAMPILAN UTAMA SISWA
  // ==========================================

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 p-6 text-white md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/20 p-3">
              <BookOpen size={29} />
            </div>

            <div>
              <p className="text-xs font-semibold tracking-wider text-blue-100">
                MATERI PEMBELAJARAN
              </p>

              <h1 className="mt-1 text-2xl font-bold">
                {content.topic_title || "Asas Kontinuitas"}
              </h1>
            </div>
          </div>

          <button
            onClick={loadContent}
            className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold hover:bg-white/25"
          >
            <RefreshCw size={16} />
            Perbarui Materi
          </button>
        </div>

        {content.topic_description && (
          <p className="mt-5 text-sm leading-relaxed text-blue-50">
            {content.topic_description}
          </p>
        )}
      </section>

      {/* PESAN KESALAHAN FILE */}
      {fileError && (
        <div className="rounded-xl bg-orange-50 p-4 text-sm text-orange-800">
          {fileError}
        </div>
      )}

      {/* PETA KONSEP */}
      {(content.concept_map_text ||
        content.concept_map_images?.length > 0) && (
        <ContentSection
          title="Peta Konsep Pembelajaran"
          icon={Network}
        >
          {content.concept_map_text && (
            <p className="whitespace-pre-wrap text-sm leading-8 text-slate-700">
              {content.concept_map_text}
            </p>
          )}

          <ImageGallery images={content.concept_map_images} />
        </ContentSection>
      )}

      {/* KASUS DAN PERMASALAHAN */}
      {(content.case_description ||
        content.case_images?.length > 0) && (
        <ContentSection
          title="Kasus dan Permasalahan"
          icon={Lightbulb}
        >
          {content.case_title && (
            <h3 className="mb-3 font-bold text-slate-800">
              {content.case_title}
            </h3>
          )}

          <p className="whitespace-pre-wrap text-sm leading-8 text-slate-700">
            {content.case_description}
          </p>

          <ImageGallery images={content.case_images} />
        </ContentSection>
      )}

      {/* VIDEO FENOMENA YOUTUBE */}
      {content.youtube_url && (
        <ContentSection
          title="Video Fenomena"
          icon={Video}
        >
          {youtubeEmbed ? (
            <div className="aspect-video overflow-hidden rounded-xl bg-slate-900">
              <iframe
                src={youtubeEmbed}
                title="Video fenomena fisika"
                className="h-full w-full"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            </div>
          ) : (
            <a
              href={content.youtube_url}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold text-blue-700 underline"
            >
              Buka video YouTube
            </a>
          )}
        </ContentSection>
      )}

      {/* PERTANYAAN PEMANTIK */}
      {(content.prompt_text ||
        content.prompt_images?.length > 0) && (
        <ContentSection
          title="Pertanyaan Pemantik"
          icon={Lightbulb}
        >
          <p className="whitespace-pre-wrap text-sm leading-8 text-slate-700">
            {content.prompt_text}
          </p>

          <ImageGallery images={content.prompt_images} />

          <form
            onSubmit={savePromptAnswer}
            className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/60 p-4 md:p-5"
          >
            <label
              htmlFor="student-prompt-answer"
              className="mb-2 block text-sm font-bold text-slate-800"
            >
              Tuliskan Jawabanmu
            </label>

            <p className="mb-3 text-xs leading-relaxed text-slate-500">
              Sampaikan pendapat atau jawaban berdasarkan pemahamanmu.
              Jawaban akan tersimpan dan dapat dibaca oleh guru.
            </p>

            <textarea
              id="student-prompt-answer"
              value={promptAnswer}
              onChange={(event) => {
                setPromptAnswer(event.target.value);
                setAnswerMessage("");
                setAnswerError("");
              }}
              rows={5}
              maxLength={10000}
              disabled={
                answerLoading ||
                answerSaving ||
                !studentId
              }
              placeholder="Ketik jawabanmu di sini..."
              className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                {promptAnswer.length}/10000 karakter
              </span>

              <button
                type="submit"
                disabled={
                  answerLoading ||
                  answerSaving ||
                  !studentId ||
                  !promptAnswer.trim()
                }
                className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {answerLoading
                  ? "Memuat jawaban..."
                  : answerSaving
                    ? "Mengirim..."
                    : "Kirim Jawaban"}
              </button>
            </div>

            {!studentId && (
              <p className="mt-3 text-xs text-amber-700">
                Login sebagai siswa diperlukan untuk mengirim jawaban.
              </p>
            )}

            {answerError && (
              <p
                role="alert"
                className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {answerError}
              </p>
            )}

            {answerMessage && (
              <p
                role="status"
                className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-700"
              >
                {answerMessage}
              </p>
            )}
          </form>
        </ContentSection>
      )}

      {/* URAIAN MATERI */}
      {(content.material_text ||
        content.material_images?.length > 0) && (
        <ContentSection
          title="Uraian Materi"
          icon={BookOpen}
        >
          <div className="whitespace-pre-wrap text-sm leading-8 text-slate-700">
            {content.material_text}
          </div>

          <ImageGallery images={content.material_images} />
        </ContentSection>
      )}

      {/* MODUL MATERI PDF */}
      {content.pdf_path && (
        <ContentSection
          title="Modul Materi PDF"
          icon={FileText}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-3">
              <FileText
                className="text-red-600"
                size={25}
              />

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {content.pdf_name || "Modul Pembelajaran"}
                </p>

                <p className="text-xs text-slate-500">
                  Dokumen PDF
                </p>
              </div>
            </div>

            {pdfUrl && (
              <a
                href={pdfUrl}
                download={
                  content.pdf_name || "Modul-Pembelajaran.pdf"
                }
                className="flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <Download size={16} />
                Unduh PDF
              </a>
            )}
          </div>

          {pdfUrl ? (
            <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <iframe
                src={`${pdfUrl}#toolbar=1&navpanes=0&view=FitH`}
                title={content.pdf_name || "Modul Materi PDF"}
                className="h-[75vh] min-h-[560px] w-full"
                loading="lazy"
              />
            </div>
          ) : (
            <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              Pratinjau PDF belum tersedia.
            </p>
          )}
        </ContentSection>
      )}

      {/* VIDEO INTERAKTIF */}
      <ContentSection
        title="Video Interaktif"
        icon={Video}
      >
        {content.video_path ? (
          videoUrl ? (
            <div>
              <video
                key={videoUrl}
                src={videoUrl}
                controls
                playsInline
                preload="metadata"
                className="aspect-video w-full rounded-xl bg-black"
                onError={() => {
                  setFileError(
                    "Video ditemukan, tetapi browser gagal memutarnya. Periksa format dan file video di Supabase Storage."
                  );
                }}
              >
                Browser Anda tidak mendukung pemutaran video.
              </video>

              <p className="mt-2 text-sm font-medium text-slate-700">
                {content.video_name ||
                  "Video Interaktif Asas Kontinuitas"}
              </p>
            </div>
          ) : (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              Video interaktif belum dapat dimuat. Silakan muat ulang halaman atau hubungi guru.
            </p>
          )
        ) : (
          <div className="flex aspect-video items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-6 text-center">
            <div>
              <Video
                size={36}
                className="mx-auto mb-3 text-slate-400"
              />

              <p className="font-semibold text-slate-700">
                Video Interaktif Belum Tersedia
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Guru akan menambahkan video pembelajaran di bagian ini.
                Video nantinya dapat diputar langsung di LMS.
              </p>
            </div>
          </div>
        )}
      </ContentSection>

      {/* WAKTU PEMBARUAN */}
      {content.updated_at && (
        <p className="text-right text-xs text-slate-400">
          Pembaruan terakhir:{" "}
          {new Date(content.updated_at).toLocaleString("id-ID")}
        </p>
      )}
    </div>
  );
}
