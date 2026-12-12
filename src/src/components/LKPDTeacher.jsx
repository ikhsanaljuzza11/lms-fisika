
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  BookOpen,
  FileUp,
  Plus,
  Trash2,
  Save,
  RefreshCw,
  Download,
} from "lucide-react";

const BUCKET = "lkpd-files";

const emptyForm = {
  title: "",
  description: "",
  file_path: "",
  file_name: "",
  questions: [""],
  due_at: "",
  submission_mode: "both",
  is_active: true,
};

export default function LKPDTeacher({ profile }) {
  const [form, setForm] = useState(emptyForm);
  const [recordId, setRecordId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadLKPD();
  }, []);

  async function loadLKPD() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("lkpd_assignments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      setError("Gagal memuat LKPD: " + error.message);
    } else if (data) {
      setRecordId(data.id);
      setForm({
        ...emptyForm,
        ...data,
        questions:
          Array.isArray(data.questions) && data.questions.length
            ? data.questions
            : [""],
        due_at: data.due_at
          ? new Date(data.due_at).toISOString().slice(0, 16)
          : "",
      });
    }

    setLoading(false);
  }

  function changeField(key, value) {
    setForm((previous) => ({ ...previous, [key]: value }));
    setMessage("");
  }

  function changeQuestion(index, value) {
    setForm((previous) => ({
      ...previous,
      questions: previous.questions.map((question, i) =>
        i === index ? value : question
      ),
    }));
  }

  function addQuestion() {
    setForm((previous) => ({
      ...previous,
      questions: [...previous.questions, ""],
    }));
  }

  function removeQuestion(index) {
    setForm((previous) => ({
      ...previous,
      questions: previous.questions.filter((_, i) => i !== index),
    }));
  }

  async function uploadPDF(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("File LKPD harus berformat PDF.");
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError("Ukuran PDF maksimal 50 MB.");
      return;
    }

    if (!profile?.id) {
      setError("Identitas guru tidak ditemukan. Silakan login kembali.");
      return;
    }

    setUploading(true);
    setError("");
    setMessage("");

    const safeName = file.name.replace(/[^\w.-]/g, "_");
    const path = `${profile.id}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadError) {
      setError("Upload PDF gagal: " + uploadError.message);
    } else {
      setForm((previous) => ({
        ...previous,
        file_path: path,
        file_name: file.name,
      }));
      setMessage("PDF berhasil diunggah. Klik Simpan LKPD untuk menyimpan.");
    }

    setUploading(false);
  }

  async function handleSave(event) {
    event.preventDefault();

    if (!profile?.id) {
      setError("Identitas guru tidak ditemukan.");
      return;
    }

    if (!form.title.trim()) {
      setError("Judul LKPD harus diisi.");
      return;
    }

    if (!form.file_path) {
      setError("Silakan unggah file PDF LKPD terlebih dahulu.");
      return;
    }

    if (
      form.submission_mode !== "download" &&
      form.questions.some((question) => !question.trim())
    ) {
      setError("Isi semua pertanyaan digital atau hapus pertanyaan yang kosong.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      title: form.title.trim(),
      description: form.description,
      file_path: form.file_path,
      file_name: form.file_name,
      questions:
        form.submission_mode === "download"
          ? []
          : form.questions.map((question) => question.trim()),
      due_at: form.due_at
        ? new Date(form.due_at).toISOString()
        : null,
      submission_mode: form.submission_mode,
      is_active: form.is_active,
      created_by: profile.id,
      updated_at: new Date().toISOString(),
    };

    let result;

    if (recordId) {
      result = await supabase
        .from("lkpd_assignments")
        .update(payload)
        .eq("id", recordId);
    } else {
      result = await supabase
        .from("lkpd_assignments")
        .insert(payload)
        .select("id")
        .single();
    }

    if (result.error) {
      setError("LKPD gagal disimpan: " + result.error.message);
    } else {
      if (!recordId && result.data?.id) {
        setRecordId(result.data.id);
      }
      setMessage("LKPD berhasil disimpan.");
    }

    setSaving(false);
  }

  function getPDFUrl() {
    if (!form.file_path) return "";
    return supabase.storage.from(BUCKET).getPublicUrl(form.file_path)
      .data.publicUrl;
  }

  if (loading) {
    return <p className="p-6 text-slate-500">Memuat pengelolaan LKPD...</p>;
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
            <h1 className="mt-1 text-2xl font-bold">LKPD Digital</h1>
          </div>
        </div>
        <p className="mt-3 text-sm text-blue-100">
          Unggah LKPD dan tentukan cara siswa mengerjakannya.
        </p>
      </section>

      <form onSubmit={handleSave} className="space-y-5">
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-bold text-slate-800">Informasi LKPD</h2>

          <label className="mb-2 block text-sm font-semibold">
            Judul LKPD
          </label>
          <input
            value={form.title}
            onChange={(event) => changeField("title", event.target.value)}
            placeholder="Contoh: LKPD Praktikum Asas Kontinuitas"
            className="mb-4 w-full rounded-xl border p-3 text-sm"
          />

          <label className="mb-2 block text-sm font-semibold">
            Deskripsi dan Petunjuk
          </label>
          <textarea
            value={form.description || ""}
            onChange={(event) =>
              changeField("description", event.target.value)
            }
            rows={4}
            placeholder="Tuliskan petunjuk pengerjaan LKPD..."
            className="w-full rounded-xl border p-3 text-sm"
          />
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-bold text-slate-800">File LKPD PDF</h2>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
            <FileUp size={18} />
            Pilih File PDF
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              disabled={uploading}
              onChange={uploadPDF}
            />
          </label>

          <p className="mt-2 text-xs text-slate-500">
            Format PDF, maksimal 50 MB.
          </p>

          {uploading && (
            <p className="mt-3 text-sm text-blue-600">Mengunggah PDF...</p>
          )}

          {form.file_path && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
              <span className="min-w-0 truncate text-sm font-medium">
                {form.file_name}
              </span>
              <a
                href={getPDFUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"
              >
                <Download size={17} /> Lihat PDF
              </a>
            </div>
          )}
        </section>

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-bold text-slate-800">
            Metode Pengerjaan Siswa
          </h2>

          <div className="space-y-3">
            {[
              {
                value: "online",
                title: "Isi langsung di LMS",
                detail: "Siswa menjawab pertanyaan melalui formulir digital.",
              },
              {
                value: "download",
                title: "Unduh dan unggah kembali",
                detail: "Siswa mengunduh PDF dan mengunggah hasil pengerjaannya.",
              },
              {
                value: "both",
                title: "Kedua metode tersedia",
                detail: "Siswa dapat memilih mengisi di LMS atau mengunggah file.",
              },
            ].map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer gap-3 rounded-xl border p-4 hover:bg-blue-50"
              >
                <input
                  type="radio"
                  name="submission_mode"
                  value={option.value}
                  checked={form.submission_mode === option.value}
                  onChange={() =>
                    changeField("submission_mode", option.value)
                  }
                  className="mt-1"
                />
                <span>
                  <span className="block text-sm font-semibold">
                    {option.title}
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {option.detail}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </section>

        {form.submission_mode !== "download" && (
          <section className="rounded-2xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-bold text-slate-800">
              Pertanyaan LKPD Digital
            </h2>

            <div className="space-y-4">
              {form.questions.map((question, index) => (
                <div key={index} className="rounded-xl bg-slate-50 p-4">
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-sm font-semibold">
                      Pertanyaan {index + 1}
                    </label>
                    <button
                      type="button"
                      onClick={() => removeQuestion(index)}
                      disabled={form.questions.length === 1}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-30"
                      title="Hapus pertanyaan"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                  <textarea
                    value={question}
                    onChange={(event) =>
                      changeQuestion(index, event.target.value)
                    }
                    rows={3}
                    placeholder="Tuliskan pertanyaan untuk siswa..."
                    className="w-full rounded-xl border p-3 text-sm"
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addQuestion}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-blue-200 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50"
            >
              <Plus size={18} /> Tambah Pertanyaan
            </button>
          </section>
        )}

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-bold text-slate-800">
            Batas Pengumpulan
          </h2>
          <label className="mb-2 block text-sm font-semibold">
            Tanggal dan waktu (opsional)
          </label>
          <input
            type="datetime-local"
            value={form.due_at || ""}
            onChange={(event) => changeField("due_at", event.target.value)}
            className="w-full rounded-xl border p-3 text-sm"
          />

          <label className="mt-4 flex items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(event) =>
                changeField("is_active", event.target.checked)
              }
            />
            Tampilkan LKPD kepada siswa
          </label>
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
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            <Save size={18} />
            {saving ? "Menyimpan..." : "Simpan LKPD"}
          </button>

          <button
            type="button"
            onClick={loadLKPD}
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold text-slate-600"
          >
            <RefreshCw size={17} /> Muat Ulang
          </button>
        </div>
      </form>
    </div>
  );
}
