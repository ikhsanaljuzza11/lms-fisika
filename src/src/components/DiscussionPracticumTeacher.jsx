import ZoomableImage from "./ZoomableImage";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  ImagePlus,
  Trash2,
  RefreshCw,
  FlaskConical,
  X,
  MessageSquare,
} from "lucide-react";
import { supabase } from "../lib/supabase";

const BUCKET = "discussion-images";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function DiscussionPracticumTeacher({ profile }) {
  const [topics, setTopics] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadTopics = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: queryError } = await supabase
      .from("discussion_topics")
      .select("*")
      .eq("category", "praktikum")
      .eq("created_by", profile.id)
      .order("created_at", { ascending: false });

    if (queryError) {
      console.error("Gagal memuat diskusi praktikum:", queryError);
      setError("Gagal memuat topik: " + queryError.message);
      setTopics([]);
    } else {
      setTopics(data || []);
    }

    setLoading(false);
  }, [profile?.id]);

  useEffect(() => {
    loadTopics();
  }, [loadTopics]);

  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(image);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!file) {
      setImage(null);
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Format gambar harus JPG, PNG, atau WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Ukuran gambar maksimal 5 MB.");
      event.target.value = "";
      return;
    }

    setImage(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!profile?.id) {
      setError("Profil pengguna tidak ditemukan. Silakan login ulang.");
      return;
    }

    if (!title.trim()) {
      setError("Judul diskusi wajib diisi.");
      return;
    }

    if (!description.trim()) {
      setError("Instruksi diskusi wajib diisi.");
      return;
    }

    setSaving(true);

    let uploadedPath = null;

    try {
      let imageUrl = null;

      // Unggah gambar jika guru memilih gambar.
      if (image) {
        const extension = image.name.split(".").pop()?.toLowerCase();
        const filePath =
          `${profile.id}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(filePath, image, {
            cacheControl: "3600",
            upsert: false,
            contentType: image.type,
          });

        if (uploadError) {
          throw new Error(
            "Gambar gagal diunggah: " + uploadError.message
          );
        }

        uploadedPath = filePath;

        const { data: publicData } = supabase.storage
          .from(BUCKET)
          .getPublicUrl(filePath);

        imageUrl = publicData.publicUrl;
      }

      // Simpan topik dengan kategori praktikum.
      const { error: insertError } = await supabase
        .from("discussion_topics")
        .insert({
          title: title.trim(),
          description: description.trim(),
          category: "praktikum",
          image_path: uploadedPath,
          image_url: imageUrl,
          created_by: profile.id,
          is_active: true,
        });

      if (insertError) {
        throw new Error(
          "Topik gagal disimpan: " + insertError.message
        );
      }

      setSuccess("Topik Diskusi Hasil Praktikum berhasil diterbitkan.");

      setTitle("");
      setDescription("");
      setImage(null);

      const fileInput = document.getElementById(
        "practicum-discussion-image"
      );

      if (fileInput) fileInput.value = "";

      await loadTopics();

    } catch (err) {
      console.error("Gagal membuat topik:", err);

      // Bersihkan gambar jika unggahan berhasil tetapi penyimpanan topik gagal.
      if (uploadedPath) {
        await supabase.storage
          .from(BUCKET)
          .remove([uploadedPath]);
      }

      setError(err.message || "Terjadi kesalahan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (topic) => {
    const confirmed = window.confirm(
      `Hapus topik "${topic.title}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const { error: deleteError } = await supabase
        .from("discussion_topics")
        .delete()
        .eq("id", topic.id)
        .eq("created_by", profile.id);

      if (deleteError) throw deleteError;

      if (topic.image_path) {
        const { error: storageError } = await supabase.storage
          .from(BUCKET)
          .remove([topic.image_path]);

        if (storageError) {
          console.error("Gambar gagal dihapus:", storageError.message);
        }
      }

      setSuccess("Topik diskusi berhasil dihapus.");
      await loadTopics();

    } catch (err) {
      console.error("Gagal menghapus topik:", err);
      setError("Topik gagal dihapus: " + err.message);
    }
  };

  if (!["guru", "admin"].includes(profile?.role)) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        Halaman ini hanya tersedia untuk guru dan admin.
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <section className="rounded-2xl bg-gradient-to-r from-blue-900 to-blue-600 p-6 text-white">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/20 p-3">
            <FlaskConical size={30} />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Diskusi Hasil Praktikum
            </h2>
            <p className="mt-1 text-sm text-blue-100">
              Kelola topik dan instruksi diskusi hasil eksperimen.
            </p>
          </div>
        </div>
      </section>

      {/* FORM TOPIK */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <Plus size={22} />
          </div>

          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Buat Topik Diskusi Praktikum
            </h3>
            <p className="text-sm text-slate-500">
              Tuliskan petunjuk analisis yang akan dikerjakan siswa.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Judul Diskusi
            </label>

            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Contoh: Analisis Hasil Praktikum Tabung Resonansi"
              maxLength={200}
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Instruksi dan Pertanyaan Diskusi
            </label>

            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Tuliskan pertanyaan terkait hasil pengamatan, hubungan variabel, analisis data, pembahasan, dan kesimpulan..."
              rows={6}
              maxLength={5000}
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {description.length}/5000 karakter
            </p>
          </div>

          {/* UPLOAD GAMBAR */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Gambar atau Grafik Hasil Praktikum (Opsional)
            </label>

            <label
              htmlFor="practicum-discussion-image"
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-blue-400 hover:bg-blue-50"
            >
              <ImagePlus size={32} className="mb-2 text-blue-600" />

              <span className="text-sm font-semibold text-slate-700">
                Klik untuk mengunggah gambar
              </span>

              <span className="mt-1 text-xs text-slate-400">
                JPG, PNG, WebP • Maksimal 5 MB
              </span>

              <input
                id="practicum-discussion-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            {preview && (
              <div className="relative mt-4 inline-block">
                <ZoomableImage
                  src={preview}
                  alt="Pratinjau gambar praktikum"
                  className="max-h-64 rounded-xl border border-slate-200 object-contain"
                />

                <button
                  type="button"
                  onClick={() => {
                    setImage(null);
                    const input = document.getElementById(
                      "practicum-discussion-image"
                    );
                    if (input) input.value = "";
                  }}
                  className="absolute right-2 top-2 rounded-full bg-red-600 p-2 text-white"
                  aria-label="Hapus gambar"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            {saving ? "Menyimpan..." : "Terbitkan Topik Diskusi"}
          </button>
        </form>
      </section>

      {/* DAFTAR TOPIK */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Topik Diskusi yang Diterbitkan
            </h3>
            <p className="text-sm text-slate-500">
              Daftar topik praktikum yang dibuat oleh guru.
            </p>
          </div>

          <button
            type="button"
            onClick={loadTopics}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={15} />
            Perbarui
          </button>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Memuat topik diskusi...
          </p>
        ) : topics.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-8 text-center">
            <MessageSquare
              size={36}
              className="mx-auto mb-3 text-slate-400"
            />

            <h4 className="font-semibold text-slate-700">
              Belum Ada Topik Diskusi
            </h4>

            <p className="mt-2 text-sm text-slate-500">
              Buat topik pertama untuk memulai diskusi hasil praktikum.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {topics.map((topic) => (
              <article
                key={topic.id}
                className="rounded-xl border border-slate-200 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-slate-800">
                      {topic.title}
                    </h4>

                    <p className="mt-1 text-xs text-slate-400">
                      {new Intl.DateTimeFormat("id-ID", {
                        dateStyle: "long",
                        timeStyle: "short",
                      }).format(new Date(topic.created_at))}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(topic)}
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    title="Hapus topik"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                  {topic.description}
                </p>

                {topic.image_url && (
                  <ZoomableImage
                    src={topic.image_url}
                    alt="Gambar hasil praktikum"
                    className="mt-4 max-h-72 rounded-xl border border-slate-200 object-contain"
                  />
                )}

                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  <FlaskConical size={14} />
                  Diskusi Praktikum
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
