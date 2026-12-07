
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  Save,
  RefreshCw,
  BookOpen,
  ImagePlus,
  Trash2,
  Upload,
  X,
} from "lucide-react";

const BUCKET = "learning-activity-images";

const fields = [
  { key: "concept_map", label: "Peta Konsep" },
  { key: "learning_outcomes", label: "Capaian Pembelajaran (CP)" },
  { key: "learning_objectives", label: "Tujuan Pembelajaran (TP)" },
  { key: "kktp", label: "KKTP" },
  { key: "learning_syntax", label: "Sintaks Pembelajaran" },
  { key: "learning_model", label: "Model Pembelajaran" },
  { key: "learning_method", label: "Metode Pembelajaran" },
];

const emptyForm = {
  concept_map: "",
  learning_outcomes: "",
  learning_objectives: "",
  kktp: "",
  learning_syntax: "",
  learning_model: "",
  learning_method: "",
};

export default function LearningActivityTeacher({ profile }) {
  const [form, setForm] = useState(emptyForm);
  const [images, setImages] = useState({});
  const [recordId, setRecordId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadActivity() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("learning_activities")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1);

    if (error) {
      setError("Gagal mengambil data: " + error.message);
    } else if (data?.length) {
      const activity = data[0];
      setRecordId(activity.id);

      setForm({
        concept_map: activity.concept_map || "",
        learning_outcomes: activity.learning_outcomes || "",
        learning_objectives: activity.learning_objectives || "",
        kktp: activity.kktp || "",
        learning_syntax: activity.learning_syntax || "",
        learning_model: activity.learning_model || "",
        learning_method: activity.learning_method || "",
      });

      setImages(activity.images || {});
    }

    setLoading(false);
  }

  useEffect(() => {
    loadActivity();
  }, []);

  function handleChange(key, value) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function handleUpload(key, event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    if (!files.length) return;

    setError("");
    setMessage("");
    setUploading((previous) => ({ ...previous, [key]: true }));

    const uploadedImages = [];

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        setError("File harus berupa gambar.");
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError("Ukuran setiap gambar maksimal 5 MB.");
        continue;
      }

      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${profile.id}/${key}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        setError("Gagal mengunggah gambar: " + uploadError.message);
        continue;
      }

      const { data } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(path);

      uploadedImages.push({
        path,
        url: data.publicUrl,
        name: file.name,
      });
    }

    if (uploadedImages.length) {
      setImages((previous) => ({
        ...previous,
        [key]: [...(previous[key] || []), ...uploadedImages],
      }));
      setMessage("Gambar berhasil diunggah. Klik Simpan untuk menyimpan perubahan.");
    }

    setUploading((previous) => ({ ...previous, [key]: false }));
  }

  async function handleDeleteImage(key, imageIndex) {
    const imageList = images[key] || [];
    const image = imageList[imageIndex];

    if (!image) return;

    const { error: deleteError } = await supabase.storage
      .from(BUCKET)
      .remove([image.path]);

    if (deleteError) {
      setError("Gambar gagal dihapus: " + deleteError.message);
      return;
    }

    setImages((previous) => ({
      ...previous,
      [key]: (previous[key] || []).filter((_, index) => index !== imageIndex),
    }));

    setMessage("Gambar dihapus. Klik Simpan untuk menyimpan perubahan.");
    setError("");
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!profile?.id) {
      setError("Identitas pengguna tidak ditemukan. Silakan login kembali.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      ...form,
      images,
      title: "Asas Kontinuitas",
      updated_by: profile.id,
      updated_at: new Date().toISOString(),
    };

    let result;

    if (recordId) {
      result = await supabase
        .from("learning_activities")
        .update(payload)
        .eq("id", recordId);
    } else {
      result = await supabase
        .from("learning_activities")
        .insert(payload)
        .select("id")
        .single();
    }

    if (result.error) {
      setError("Data gagal disimpan: " + result.error.message);
    } else {
      if (!recordId && result.data?.id) {
        setRecordId(result.data.id);
      }
      setMessage("Aktivitas Belajar berhasil disimpan.");
    }

    setSaving(false);
  }

  if (loading) {
    return <p className="p-6 text-slate-500">Memuat Aktivitas Belajar...</p>;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 p-7 text-white">
        <div className="flex items-center gap-3">
          <BookOpen size={30} />
          <div>
            <h1 className="text-2xl font-bold">Pengelolaan Aktivitas Belajar</h1>
            <p className="mt-2 text-sm text-blue-100">
              Guru dapat mengisi teks dan mengunggah gambar pembelajaran Asas Kontinuitas.
            </p>
          </div>
        </div>
      </section>

      <form onSubmit={handleSave} className="space-y-5">

  {/* IDENTITAS MATERI */}
  <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
    <h2 className="mb-5 text-lg font-bold text-slate-800">
      Identitas Materi
    </h2>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-600">
          Mata Pelajaran
        </label>
        <input
          value="Fisika"
          readOnly
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-600">
          Materi
        </label>
        <input
          value="Asas Kontinuitas"
          readOnly
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-600">
          Jenjang
        </label>
        <input
          value="SMA/MA"
          readOnly
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-600">
          Pokok Bahasan
        </label>
        <input
          value="Fluida Dinamis"
          readOnly
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm"
        />
      </div>
    </div>
  </section>

  {/* BAGIAN YANG DIISI GURU */}
  {fields.map((field, index) => (
          <section
            key={field.key}
            className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
          >
            <label className="mb-3 block font-bold text-slate-800">
              {index + 1}. {field.label}
            </label>

            <textarea
              value={form[field.key]}
              onChange={(event) => handleChange(field.key, event.target.value)}
              placeholder={`Tuliskan ${field.label} di sini...`}
              rows={5}
              className="w-full rounded-xl border border-slate-200 p-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <div className="mt-4">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100">
                <ImagePlus size={18} />
                Pilih Gambar
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  className="hidden"
                  disabled={uploading[field.key]}
                  onChange={(event) => handleUpload(field.key, event)}
                />
              </label>

              <p className="mt-2 text-xs text-slate-400">
                PNG, JPG, atau WEBP. Maksimal 5 MB per gambar.
              </p>
            </div>

            {uploading[field.key] && (
              <p className="mt-3 text-sm text-blue-600">
                Mengunggah gambar...
              </p>
            )}

            {(images[field.key] || []).length > 0 && (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {images[field.key].map((image, imageIndex) => (
                  <div
                    key={image.path}
                    className="overflow-hidden rounded-xl border border-slate-200"
                  >
                    <img
                      src={image.url}
                      alt={image.name || field.label}
                      className="h-48 w-full object-contain bg-slate-50"
                    />

                    <div className="flex items-center justify-between gap-2 p-3">
                      <p className="truncate text-xs text-slate-600">
                        {image.name || "Gambar pembelajaran"}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleDeleteImage(field.key, imageIndex)}
                        className="shrink-0 rounded-lg p-2 text-red-600 hover:bg-red-50"
                        title="Hapus gambar"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}

        {error && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
            {message}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving || Object.values(uploading).some(Boolean)}
            className="flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            <Save size={18} />
            {saving ? "Menyimpan..." : "Simpan Aktivitas Belajar"}
          </button>

          <button
            type="button"
            onClick={loadActivity}
            disabled={saving}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            Muat Ulang
          </button>
        </div>
      </form>
    </div>
  );
}
