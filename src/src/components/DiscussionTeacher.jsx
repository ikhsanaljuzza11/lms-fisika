import ZoomableImage from "./ZoomableImage";

import { useEffect, useState } from "react";
import {
  Plus,
  ImagePlus,
  Trash2,
  RefreshCw,
  MessageSquare,
  BookOpen,
  FlaskConical,
  HelpCircle,
  X,
} from "lucide-react";
import { supabase } from "../lib/supabase";

const BUCKET = "discussion-images";

const categories = [
  { value: "forum", label: "Forum Diskusi", icon: MessageSquare },
  { value: "praktikum", label: "Diskusi Hasil Praktikum", icon: FlaskConical },
  { value: "tanya_jawab", label: "Tanya Jawab", icon: HelpCircle },
];

export default function DiscussionTeacher({ profile }) {
  const [topics, setTopics] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("forum");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadTopics();
  }, []);

  async function loadTopics() {
    setFetching(true);

    const { data, error } = await supabase
      .from("discussion_topics")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Gagal mengambil daftar diskusi: " + error.message);
    } else {
      setTopics(data || []);
    }

    setFetching(false);
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Gunakan gambar JPG, PNG, atau WEBP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setMessage("");
  }

  async function handlePublish(event) {
    event.preventDefault();

    if (!profile?.id) {
      setMessage("Profil pengguna belum ditemukan. Silakan login ulang.");
      return;
    }

    if (!title.trim() || !description.trim()) {
      setMessage("Judul dan pertanyaan diskusi wajib diisi.");
      return;
    }

    setLoading(true);
    setMessage("");

    let imagePath = null;
    let imageUrl = null;

    try {
      if (image) {
        const extension = image.name.split(".").pop();
        imagePath = `${profile.id}/${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(imagePath, image, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data: publicData } = supabase.storage
          .from(BUCKET)
          .getPublicUrl(imagePath);

        imageUrl = publicData.publicUrl;
      }

      const { error: insertError } = await supabase
        .from("discussion_topics")
        .insert({
          title: title.trim(),
          description: description.trim(),
          category,
          image_path: imagePath,
          image_url: imageUrl,
          created_by: profile.id,
          is_active: true,
        });

      if (insertError) throw insertError;

      setTitle("");
      setDescription("");
      setCategory("forum");
      setImage(null);
      setPreview("");

      setMessage("Topik diskusi berhasil dipublikasikan!");
      await loadTopics();
    } catch (error) {
      setMessage("Gagal mempublikasikan diskusi: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(topic) {
    const confirmed = window.confirm(
      `Hapus topik "${topic.title}" beserta diskusinya?`
    );

    if (!confirmed) return;

    setMessage("");

    if (topic.image_path) {
      const { error: storageError } = await supabase.storage
        .from(BUCKET)
        .remove([topic.image_path]);

      if (storageError) {
        setMessage("Gagal menghapus gambar: " + storageError.message);
        return;
      }
    }

    const { error } = await supabase
      .from("discussion_topics")
      .delete()
      .eq("id", topic.id);

    if (error) {
      setMessage("Gagal menghapus topik: " + error.message);
    } else {
      setMessage("Topik diskusi berhasil dihapus.");
      await loadTopics();
    }
  }

  function getCategoryLabel(value) {
    return categories.find((item) => item.value === value)?.label || value;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Manajemen Forum Diskusi
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Buat topik diskusi, unggah gambar fenomena fisika, dan ajak siswa
          berdiskusi.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
          {message}
        </div>
      )}

      <form
        onSubmit={handlePublish}
        className="space-y-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
      >
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Buat Topik Diskusi Baru
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Isi informasi berikut untuk membuat diskusi bagi siswa.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Judul Diskusi
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Fenomena Aliran Air pada Pipa"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Kategori Diskusi
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500"
          >
            {categories.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Pertanyaan atau Instruksi Diskusi
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tuliskan fenomena dan pertanyaan yang harus dianalisis siswa..."
            rows={5}
            className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Gambar Fenomena Fisika (Opsional)
          </label>

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 p-6 text-center hover:bg-blue-100">
            <ImagePlus size={32} className="mb-2 text-blue-600" />
            <span className="font-semibold text-blue-700">
              Klik untuk mengunggah gambar
            </span>
            <span className="mt-1 text-xs text-slate-500">
              JPG, PNG, WEBP • Maksimal 5 MB
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>

          {preview && (
            <div className="relative mt-4 max-w-md">
              <ZoomableImage
                src={preview}
                alt="Pratinjau gambar diskusi"
                className="max-h-64 w-full rounded-xl object-contain"
              />
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(preview);
                  setPreview("");
                  setImage(null);
                }}
                className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-600 shadow"
              >
                <X size={18} />
              </button>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus size={19} />
          {loading ? "Memublikasikan..." : "Publikasikan Diskusi"}
        </button>
      </form>

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Daftar Topik Diskusi
            </h2>
            <p className="text-sm text-slate-500">
              Topik yang sudah dibuat guru.
            </p>
          </div>

          <button
            type="button"
            onClick={loadTopics}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            title="Muat ulang"
          >
            <RefreshCw size={18} />
          </button>
        </div>

        {fetching ? (
          <p className="py-8 text-center text-slate-500">
            Memuat topik diskusi...
          </p>
        ) : topics.length === 0 ? (
          <div className="py-10 text-center">
            <BookOpen size={36} className="mx-auto mb-3 text-slate-300" />
            <p className="font-medium text-slate-600">
              Belum ada topik diskusi.
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Topik yang kamu publikasikan akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {topics.map((topic) => (
              <article
                key={topic.id}
                className="rounded-xl border border-slate-100 p-4"
              >
                {topic.image_url && (
                  <ZoomableImage
                    src={topic.image_url}
                    alt={topic.title}
                    className="mb-4 max-h-64 w-full rounded-lg object-contain"
                  />
                )}

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {getCategoryLabel(topic.category)}
                    </span>
                    <h3 className="mt-2 font-bold text-slate-800">
                      {topic.title}
                    </h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                      {topic.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(topic)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                    title="Hapus topik"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Dibuat: {new Date(topic.created_at).toLocaleString("id-ID")}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
