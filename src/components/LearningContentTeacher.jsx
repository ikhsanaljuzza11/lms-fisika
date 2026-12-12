
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  Save,
  RefreshCw,
  ImagePlus,
  Trash2,
  FileUp,
  Video,
  BookOpen,
  ClipboardList,
  Upload,
} from "lucide-react";

const IMAGE_BUCKET = "learning-activity-images";
const PDF_BUCKET = "learning-content-pdf";
const VIDEO_BUCKET = "learning-content-video";

const initialForm = {
  topic_title: "Asas Kontinuitas",
  topic_description: "",
  concept_map_text: "",
  case_title: "",
  case_description: "",
  case_images: [],
  youtube_url: "",
  prompt_text: "",
  prompt_images: [],
  material_text: "",
  material_images: [],
  pdf_path: "",
  pdf_name: "",
  video_path: "",
  video_name: "",
};

export default function LearningContentTeacher({ profile }) {
  const [form, setForm] = useState(initialForm);
  const [recordId, setRecordId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [promptAnswers, setPromptAnswers] = useState([]);
  const [answersLoading, setAnswersLoading] = useState(false);
  const [answersError, setAnswersError] = useState("");

  async function loadPromptAnswers() {
    if (!recordId) {
      setPromptAnswers([]);
      return;
    }

    setAnswersLoading(true);
    setAnswersError("");
    const { data, error: fetchError } = await supabase
      .from("prompt_answers")
      .select("id, student_id, answer, created_at, updated_at")
      .eq("content_id", recordId)
      .order("updated_at", { ascending: false });

    if (fetchError) {
      setAnswersError("Jawaban siswa gagal dimuat: " + fetchError.message);
      setPromptAnswers([]);
      setAnswersLoading(false);
      return;
    }

    const studentIds = [...new Set((data || []).map((item) => item.student_id).filter(Boolean))];
    let profileMap = {};
    if (studentIds.length) {
      const { data: studentProfiles, error: profileError } = await supabase
        .from("profiles")
        .select("id, display_name")
        .in("id", studentIds);
      if (profileError) {
        console.error("Gagal mengambil profil siswa:", profileError);
      } else {
        profileMap = Object.fromEntries((studentProfiles || []).map((item) => [item.id, item.display_name]));
      }
    }

    setPromptAnswers((data || []).map((item) => ({
      ...item,
      student_name: profileMap[item.student_id] || "Siswa",
    })));
    setAnswersLoading(false);
  }

  useEffect(() => {
    loadContent();
  }, []);

  useEffect(() => {
    if (recordId) loadPromptAnswers();
  }, [recordId]);

  async function loadContent() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("learning_contents")
      .select("*")
      .eq("slug", "asas-kontinuitas")
      .maybeSingle();

    if (error) {
      setError("Gagal mengambil konten: " + error.message);
    } else if (data) {
      setRecordId(data.id);
      setForm({
        ...initialForm,
        ...data,
        case_images: data.case_images || [],
        prompt_images: data.prompt_images || [],
        material_images: data.material_images || [],
      });
    }

    setLoading(false);
  }

  function changeField(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
    setMessage("");
  }

  async function uploadImages(key, event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    if (!files.length) return;

    setError("");
    setMessage("");
    setUploading((previous) => ({ ...previous, [key]: true }));

    const uploaded = [];

    for (const file of files) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError("Gambar harus berformat JPG, PNG, atau WEBP.");
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError("Ukuran gambar maksimal 5 MB.");
        continue;
      }

      const safeName = file.name.replace(/[^\w.-]/g, "_");
      const path = `${profile.id}/${key}/${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from(IMAGE_BUCKET)
        .upload(path, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        setError("Upload gambar gagal: " + uploadError.message);
        continue;
      }

      const { data } = supabase.storage
        .from(IMAGE_BUCKET)
        .getPublicUrl(path);

      uploaded.push({
        path,
        url: data.publicUrl,
        name: file.name,
      });
    }

    if (uploaded.length) {
      setForm((previous) => ({
        ...previous,
        [key]: [...(previous[key] || []), ...uploaded],
      }));
      setMessage("Gambar berhasil diunggah. Klik Simpan Konten.");
    }

    setUploading((previous) => ({ ...previous, [key]: false }));
  }

  async function deleteImage(key, index) {
    const image = form[key]?.[index];
    if (!image) return;

    const { error: deleteError } = await supabase.storage
      .from(IMAGE_BUCKET)
      .remove([image.path]);

    if (deleteError) {
      setError("Gambar gagal dihapus: " + deleteError.message);
      return;
    }

    setForm((previous) => ({
      ...previous,
      [key]: previous[key].filter((_, i) => i !== index),
    }));

    setMessage("Gambar dihapus. Klik Simpan Konten.");
  }

  async function uploadDocument(type, event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const isPdf = type === "pdf";
    const bucket = isPdf ? PDF_BUCKET : VIDEO_BUCKET;
    const maxSize = 50 * 1024 * 1024;

    if (file.size > maxSize) {
      setError("Ukuran file maksimal 50 MB.");
      return;
    }

    if (isPdf && file.type !== "application/pdf") {
      setError("File modul harus berformat PDF.");
      return;
    }

    if (
      !isPdf &&
      !["video/mp4", "video/webm"].includes(file.type)
    ) {
      setError("Video harus berformat MP4 atau WEBM.");
      return;
    }

    setError("");
    setMessage("");
    setUploading((previous) => ({ ...previous, [type]: true }));

    const safeName = file.name.replace(/[^\w.-]/g, "_");
    const path = `${profile.id}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      setError("Upload file gagal: " + uploadError.message);
    } else {
      const oldPath = isPdf ? form.pdf_path : form.video_path;

      if (oldPath) {
        await supabase.storage.from(bucket).remove([oldPath]);
      }

      setForm((previous) => ({
        ...previous,
        [isPdf ? "pdf_path" : "video_path"]: path,
        [isPdf ? "pdf_name" : "video_name"]: file.name,
      }));

      setMessage(
        `${isPdf ? "PDF" : "Video"} berhasil diunggah. Klik Simpan Konten.`
      );
    }

    setUploading((previous) => ({ ...previous, [type]: false }));
  }

  async function deleteDocument(type) {
    const isPdf = type === "pdf";
    const bucket = isPdf ? PDF_BUCKET : VIDEO_BUCKET;
    const path = isPdf ? form.pdf_path : form.video_path;

    if (path) {
      const { error: deleteError } = await supabase.storage
        .from(bucket)
        .remove([path]);

      if (deleteError) {
        setError("File gagal dihapus: " + deleteError.message);
        return;
      }
    }

    setForm((previous) => ({
      ...previous,
      [isPdf ? "pdf_path" : "video_path"]: "",
      [isPdf ? "pdf_name" : "video_name"]: "",
    }));

    setMessage("File dihapus. Klik Simpan Konten.");
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!profile?.id) {
      setError("Identitas pengguna tidak ditemukan. Silakan login kembali.");
      return;
    }

    if (form.youtube_url && !/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(form.youtube_url)) {
      setError("Masukkan tautan YouTube yang valid.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      ...form,
      slug: "asas-kontinuitas",
      updated_by: profile.id,
      updated_at: new Date().toISOString(),
    };

    let result;

    if (recordId) {
      result = await supabase
        .from("learning_contents")
        .update(payload)
        .eq("id", recordId);
    } else {
      result = await supabase
        .from("learning_contents")
        .insert(payload)
        .select("id")
        .single();
    }

    if (result.error) {
      setError("Konten gagal disimpan: " + result.error.message);
    } else {
      if (!recordId && result.data?.id) {
        setRecordId(result.data.id);
      }
      setMessage("Aktivitas Pembelajaran berhasil disimpan.");
    }

    setSaving(false);
  }

  function ImageUploader({ title, field }) {
    return (
      <div className="mt-4">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100">
          <ImagePlus size={18} />
          Upload Gambar
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            className="hidden"
            disabled={uploading[field]}
            onChange={(event) => uploadImages(field, event)}
          />
        </label>

        <p className="mt-2 text-xs text-slate-400">
          JPG, PNG, atau WEBP. Maksimal 5 MB per gambar.
        </p>

        {uploading[field] && (
          <p className="mt-2 text-sm text-blue-600">Mengunggah gambar...</p>
        )}

        {form[field]?.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {form[field].map((image, index) => (
              <div key={image.path} className="overflow-hidden rounded-xl border">
                <img
                  src={image.url}
                  alt={image.name || title}
                  className="h-44 w-full bg-slate-50 object-contain"
                />
                <div className="flex items-center justify-between gap-2 p-3">
                  <span className="truncate text-xs text-slate-600">
                    {image.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteImage(field, index)}
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    title="Hapus gambar"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  function TextSection({ number, title, field, placeholder, rows = 5, imageField }) {
    return (
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-bold text-slate-800">
          {number}. {title}
        </h2>
        <textarea
          value={form[field] || ""}
          onChange={(event) => changeField(field, event.target.value)}
          placeholder={placeholder}
          rows={rows}
          className="w-full rounded-xl border border-slate-200 p-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
        {imageField && (
          <ImageUploader title={title} field={imageField} />
        )}
      </section>
    );
  }

  if (loading) {
    return <p className="p-6 text-slate-500">Memuat konten pembelajaran...</p>;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 p-7 text-white">
        <div className="flex items-center gap-3">
          <BookOpen size={32} />
          <div>
            <p className="text-xs font-semibold tracking-widest text-blue-100">
              PENGELOLAAN GURU / ADMIN
            </p>
            <h1 className="mt-1 text-2xl font-bold">
              Aktivitas Pembelajaran
            </h1>
          </div>
        </div>
        <p className="mt-3 text-sm text-blue-100">
          Kelola seluruh konten pembelajaran Asas Kontinuitas untuk siswa.
        </p>
      </section>

      <form onSubmit={handleSave} className="space-y-5">
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
            <BookOpen size={19} /> 1. Topik Materi
          </h2>
          <label className="mb-2 block text-sm font-semibold text-slate-600">
            Judul Topik
          </label>
          <input
            value={form.topic_title}
            onChange={(event) => changeField("topic_title", event.target.value)}
            className="mb-4 w-full rounded-xl border border-slate-200 p-3 text-sm"
          />
          <label className="mb-2 block text-sm font-semibold text-slate-600">
            Deskripsi Topik
          </label>
          <textarea
            value={form.topic_description || ""}
            onChange={(event) => changeField("topic_description", event.target.value)}
            rows={3}
            placeholder="Tuliskan pengantar topik pembelajaran..."
            className="w-full rounded-xl border border-slate-200 p-4 text-sm"
          />
        </section>

        <TextSection
          number="2"
          title="Peta Konsep Pembelajaran"
          field="concept_map_text"
          placeholder="Tuliskan penjelasan peta konsep (opsional)..."
          imageField="concept_map_images"
        />

        <TextSection
          number="3"
          title="Kasus dan Permasalahan"
          field="case_description"
          placeholder="Tuliskan kasus dan permasalahan kontekstual..."
          imageField="case_images"
        />

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
            <Video size={20} className="text-red-600" />
            4. Video Fenomena dari YouTube
          </h2>
          <label className="mb-2 block text-sm font-semibold text-slate-600">
            Tautan YouTube
          </label>
          <input
            type="url"
            value={form.youtube_url || ""}
            onChange={(event) => changeField("youtube_url", event.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />
          <p className="mt-2 text-xs text-slate-400">
            Video akan ditampilkan langsung di halaman siswa.
          </p>
        </section>

        <TextSection
          number="5"
          title="Pertanyaan Pemantik"
          field="prompt_text"
          placeholder="Tuliskan pertanyaan pemantik untuk siswa..."
          imageField="prompt_images"
        />

        <TextSection
          number="6"
          title="Uraian Materi"
          field="material_text"
          placeholder="Tuliskan uraian materi, penjelasan konsep, rumus, dan contoh..."
          rows={10}
          imageField="material_images"
        />

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
            <FileUp size={20} /> 7. Modul Materi PDF
          </h2>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100">
            <Upload size={18} />
            Upload PDF
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              disabled={uploading.pdf}
              onChange={(event) => uploadDocument("pdf", event)}
            />
          </label>

          <p className="mt-2 text-xs text-slate-400">
            Format PDF, maksimal 50 MB.
          </p>

          {uploading.pdf && (
            <p className="mt-2 text-sm text-blue-600">Mengunggah PDF...</p>
          )}

          {form.pdf_path && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
              <div className="flex min-w-0 items-center gap-2">
                <FileUp className="shrink-0 text-red-600" />
                <span className="truncate text-sm">{form.pdf_name}</span>
              </div>
              <button
                type="button"
                onClick={() => deleteDocument("pdf")}
                className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                title="Hapus PDF"
              >
                <Trash2 size={18} />
              </button>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
            <Video size={20} /> 8. Video Pembelajaran
          </h2>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100">
            <Upload size={18} />
            Upload Video
            <input
              type="file"
              accept="video/mp4,video/webm"
              className="hidden"
              disabled={uploading.video}
              onChange={(event) => uploadDocument("video", event)}
            />
          </label>

          <p className="mt-2 text-xs text-slate-400">
            Format MP4 atau WEBM, maksimal 50 MB.
          </p>

          {uploading.video && (
            <p className="mt-2 text-sm text-blue-600">Mengunggah video...</p>
          )}

          {form.video_path && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
              <div className="flex min-w-0 items-center gap-2">
                <Video className="shrink-0 text-blue-600" />
                <span className="truncate text-sm">{form.video_name}</span>
              </div>
              <button
                type="button"
                onClick={() => deleteDocument("video")}
                className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                title="Hapus video"
              >
                <Trash2 size={18} />
              </button>
            </div>
          )}
        </section>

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
            {saving ? "Menyimpan..." : "Simpan Konten Pembelajaran"}
          </button>

          <button
            type="button"
            onClick={loadContent}
            disabled={saving}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            Muat Ulang
          </button>
        </div>
      </form>

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Jawaban Siswa – Pertanyaan Pemantik</h2>
            <p className="mt-1 text-sm text-slate-500">Daftar jawaban siswa untuk materi Asas Kontinuitas.</p>
          </div>
          <button
            type="button"
            onClick={loadPromptAnswers}
            disabled={answersLoading || !recordId}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            {answersLoading ? "Memuat..." : "Perbarui Jawaban"}
          </button>
        </div>

        {answersError && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{answersError}</p>}
        {answersLoading ? (
          <p className="mt-5 text-sm text-slate-500">Memuat jawaban siswa...</p>
        ) : promptAnswers.length === 0 ? (
          <p className="mt-5 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
            Belum ada siswa yang mengirim jawaban Pertanyaan Pemantik.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {promptAnswers.map((item) => (
              <article key={item.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-800">{item.student_name}</h3>
                    <p className="mt-1 text-xs text-slate-400">Dikirim: {item.created_at ? new Date(item.created_at).toLocaleString("id-ID") : "—"}</p>
                  </div>
                  {item.updated_at && item.created_at && item.updated_at !== item.created_at && (
                    <span className="text-xs text-blue-600">Diperbarui: {new Date(item.updated_at).toLocaleString("id-ID")}</span>
                  )}
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">{item.answer}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
