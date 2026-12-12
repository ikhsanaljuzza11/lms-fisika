import ZoomableImage from "./ZoomableImage";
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
} from "lucide-react";
import { supabase } from "../lib/supabase";

// Bucket PDF bersifat PUBLIC, jadi gunakan getPublicUrl().
const PDF_BUCKET = "learning-content-pdf";
// Bucket video tetap menggunakan signed URL karena aksesnya dapat bersifat privat.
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

  if (!validImages.length) return null;

  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      {validImages.map((image, index) => (
        <figure
          key={image.path || image.url || index}
          className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
        >
          <ZoomableImage
            src={image.url}
            alt={image.name || "Gambar materi pembelajaran"}
            className="max-h-80 w-full object-contain"
            loading="lazy"
          />
          {image.name && (
            <figcaption className="border-t bg-white p-2 text-xs text-slate-500">
              {image.name}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

export default function LearningContentStudent() {
  const [content, setContent] = useState(null);
  const [pdfUrl, setPdfUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");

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

      // Bucket learning-content-pdf bersifat PUBLIC.
      // Gunakan URL publik agar sesuai dengan URL yang berhasil dibuka dari Supabase Storage.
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
          setFileError("URL PDF belum dapat dibuat. Periksa alamat file PDF di Supabase.");
        }
      }

      // Video tetap memakai signed URL seperti pada kode sebelumnya.
      if (data.video_path) {
        const { data: videoData, error: videoError } =
          await supabase.storage
            .from(VIDEO_BUCKET)
            .createSignedUrl(data.video_path, 3600);

        if (videoError) {
          setFileError((previous) =>
            [previous, "Video belum dapat dibuka: " + videoError.message]
              .filter(Boolean)
              .join(" ")
          );
        } else if (videoData?.signedUrl) {
          setVideoUrl(videoData.signedUrl);
        }
      }
    } catch (err) {
      console.error("Gagal memuat konten siswa:", err);
      setError("Konten pembelajaran gagal dimuat: " + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center text-slate-500">
        Memuat materi terbaru dari guru...
      </div>
    );
  }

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

  if (!content) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <BookOpen size={42} className="mx-auto mb-3 text-slate-300" />
        <h2 className="font-bold text-slate-800">Materi Belum Tersedia</h2>
        <p className="mt-2 text-sm text-slate-500">
          Guru belum menyimpan konten pembelajaran.
        </p>
      </div>
    );
  }

  const youtubeEmbed = getYoutubeEmbed(content.youtube_url);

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

      {fileError && (
        <div className="rounded-xl bg-orange-50 p-4 text-sm text-orange-800">
          {fileError}
        </div>
      )}

      {/* PETA KONSEP */}
      {(content.concept_map_text || content.concept_map_images?.length > 0) && (
        <ContentSection title="Peta Konsep Pembelajaran" icon={Network}>
          {content.concept_map_text && (
            <p className="whitespace-pre-wrap text-sm leading-8 text-slate-700">
              {content.concept_map_text}
            </p>
          )}
          <ImageGallery images={content.concept_map_images} />
        </ContentSection>
      )}

      {/* KASUS */}
      {(content.case_description || content.case_images?.length > 0) && (
        <ContentSection title="Kasus dan Permasalahan" icon={Lightbulb}>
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

      {/* VIDEO YOUTUBE */}
      {content.youtube_url && (
        <ContentSection title="Video Fenomena" icon={Video}>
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
      {(content.prompt_text || content.prompt_images?.length > 0) && (
        <ContentSection title="Pertanyaan Pemantik" icon={Lightbulb}>
          <p className="whitespace-pre-wrap text-sm leading-8 text-slate-700">
            {content.prompt_text}
          </p>
          <ImageGallery images={content.prompt_images} />
        </ContentSection>
      )}

      {/* MATERI */}
      {(content.material_text || content.material_images?.length > 0) && (
        <ContentSection title="Uraian Materi" icon={BookOpen}>
          <div className="whitespace-pre-wrap text-sm leading-8 text-slate-700">
            {content.material_text}
          </div>
          <ImageGallery images={content.material_images} />
        </ContentSection>
      )}

      {/* PDF */}
      {content.pdf_path && (
        <ContentSection title="Modul Materi PDF" icon={FileText}>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
            <div className="flex items-center gap-3">
              <FileText className="text-red-600" size={25} />
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {content.pdf_name || "Modul Pembelajaran"}
                </p>
                <p className="text-xs text-slate-500">Dokumen PDF</p>
              </div>
            </div>

            {pdfUrl && (
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <Download size={16} />
                Buka PDF
              </a>
            )}
          </div>
        </ContentSection>
      )}

      {/* VIDEO UPLOAD */}
      {content.video_path && (
        <ContentSection title="Video Pembelajaran" icon={Video}>
          {videoUrl ? (
            <div>
              <video
                src={videoUrl}
                controls
                className="w-full rounded-xl bg-black"
              />
              <p className="mt-2 text-xs text-slate-500">
                {content.video_name || "Video Pembelajaran"}
              </p>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Video belum dapat dimuat.
            </p>
          )}
        </ContentSection>
      )}

      {/* WAKTU PEMBARUAN */}
      {content.updated_at && (
        <p className="text-right text-xs text-slate-400">
          Pembaruan terakhir: {new Date(content.updated_at).toLocaleString("id-ID")}
        </p>
      )}
    </div>
  );
}
