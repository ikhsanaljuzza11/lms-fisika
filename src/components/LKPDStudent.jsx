import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  FileText,
  Download,
  Send,
  Upload,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Sparkles,
} from "lucide-react";
import { supabase } from "../lib/supabase";

// PDF tugas dari guru memang disimpan pada bucket public.
const ASSIGNMENT_BUCKET = "lkpd-files";

// PDF hasil pekerjaan siswa disimpan pada bucket private.
const SUBMISSION_BUCKET = "lkpd-submissions";

const MAX_PDF_SIZE_BYTES = 50 * 1024 * 1024;
const SIGNED_URL_TTL_SECONDS = 60 * 60;

function isPdfFile(file) {
  return (
    file?.type === "application/pdf" ||
    (typeof file?.name === "string" && file.name.toLowerCase().endsWith(".pdf"))
  );
}

function getErrorMessage(error) {
  return error?.message || "Terjadi kesalahan yang tidak diketahui.";
}

export default function LKPDStudent({ profile }) {
  const [assignment, setAssignment] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [submissionPdfUrl, setSubmissionPdfUrl] = useState("");
  const [submissionFileError, setSubmissionFileError] = useState("");
  const [answers, setAnswers] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [workMode, setWorkMode] = useState("online");

  // Membuat signed URL untuk bucket private.
  // Fallback public hanya untuk file lama yang dahulu telanjur tersimpan
  // di bucket lkpd-files sebelum pemisahan bucket diterapkan.
  const createSubmissionFileUrl = useCallback(async (filePath) => {
    if (!filePath) return "";

    const { data, error: signedUrlError } = await supabase.storage
      .from(SUBMISSION_BUCKET)
      .createSignedUrl(filePath, SIGNED_URL_TTL_SECONDS);

    if (!signedUrlError && data?.signedUrl) {
      return data.signedUrl;
    }

    // Kompatibilitas sementara untuk pengumpulan lama dari versi sebelumnya.
    const { data: legacyData } = supabase.storage
      .from(ASSIGNMENT_BUCKET)
      .getPublicUrl(filePath);

    if (legacyData?.publicUrl) {
      console.warn(
        "File pengumpulan lama masih berada di bucket lkpd-files. " +
          "File baru akan menggunakan bucket private lkpd-submissions."
      );
      return legacyData.publicUrl;
    }

    throw signedUrlError || new Error("URL file pengumpulan tidak dapat dibuat.");
  }, []);

  const loadLKPD = useCallback(async () => {
    if (!profile?.id) {
      setAssignment(null);
      setSubmission(null);
      setSubmissionPdfUrl("");
      setError("Identitas siswa tidak ditemukan. Silakan login kembali.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setSubmissionFileError("");

    try {
      // 1. Ambil LKPD aktif terbaru yang diterbitkan guru.
      const { data: assignmentData, error: assignmentError } = await supabase
        .from("lkpd_assignments")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (assignmentError) throw assignmentError;

      setAssignment(assignmentData || null);

      if (!assignmentData) {
        setSubmission(null);
        setSubmissionPdfUrl("");
        setAnswers({});
        return;
      }

      // 2. Ambil pengumpulan milik siswa untuk LKPD tersebut.
      const { data: submissionData, error: submissionError } = await supabase
        .from("lkpd_submissions")
        .select("*")
        .eq("assignment_id", assignmentData.id)
        .eq("user_id", profile.id)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (submissionError) throw submissionError;

      setSubmission(submissionData || null);
      setSubmissionPdfUrl("");

      // 3. Pulihkan jawaban digital yang pernah disimpan.
      setAnswers(
        submissionData?.answers &&
          typeof submissionData.answers === "object" &&
          !Array.isArray(submissionData.answers)
          ? submissionData.answers
          : {}
      );

      // 4. Pulihkan pilihan metode berdasarkan pengaturan guru.
      if (assignmentData.submission_mode === "download") {
        setWorkMode("upload");
      } else {
        setWorkMode("online");
      }

      // 5. Buat signed URL bila siswa sudah pernah mengunggah PDF.
      if (submissionData?.submission_file_path) {
        try {
          const signedUrl = await createSubmissionFileUrl(
            submissionData.submission_file_path
          );
          setSubmissionPdfUrl(signedUrl);
        } catch (fileError) {
          console.error("Gagal membuat URL PDF pengumpulan:", fileError);
          setSubmissionFileError(
            "Data pengumpulan ditemukan, tetapi file belum dapat dibuka: " +
              getErrorMessage(fileError)
          );
        }
      }
    } catch (loadError) {
      console.error("Gagal memuat LKPD:", loadError);
      setError("LKPD gagal dimuat: " + getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [profile?.id, createSubmissionFileUrl]);

  useEffect(() => {
    loadLKPD();
  }, [loadLKPD]);

  // URL PDF LKPD dari guru (bucket public).
  function getAssignmentPDF() {
    if (!assignment?.file_path) return "";

    const { data } = supabase.storage
      .from(ASSIGNMENT_BUCKET)
      .getPublicUrl(assignment.file_path);

    return data?.publicUrl || "";
  }

  function handleAnswerChange(index, value) {
    setAnswers((previous) => ({
      ...previous,
      [index]: value,
    }));
    setMessage("");
  }

  function handleWorkModeChange(nextMode) {
    setWorkMode(nextMode);
    setSelectedFile(null);
    setError("");
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSubmissionFileError("");

    if (!profile?.id || profile.role !== "siswa") {
      setError("Akun siswa tidak ditemukan. Silakan login kembali.");
      return;
    }

    if (!assignment) {
      setError("LKPD belum tersedia.");
      return;
    }

    const questions = Array.isArray(assignment.questions)
      ? assignment.questions
      : [];

    const mode = assignment.submission_mode || "both";
    const isOnline = mode === "online" || (mode === "both" && workMode === "online");
    const isUpload = mode === "download" || (mode === "both" && workMode === "upload");

    if (isOnline) {
      if (questions.length === 0) {
        setError("Guru belum menambahkan pertanyaan digital untuk LKPD ini.");
        return;
      }

      const hasUnansweredQuestion = questions.some(
        (_, index) => !String(answers[index] || "").trim()
      );

      if (hasUnansweredQuestion) {
        setError("Silakan isi seluruh pertanyaan LKPD terlebih dahulu.");
        return;
      }
    }

    if (isUpload && !selectedFile && !submission?.submission_file_path) {
      setError("Silakan pilih file PDF hasil pengerjaan.");
      return;
    }

    if (selectedFile && !isPdfFile(selectedFile)) {
      setError("File hasil pengerjaan harus berformat PDF.");
      return;
    }

    if (selectedFile && selectedFile.size > MAX_PDF_SIZE_BYTES) {
      setError("Ukuran file maksimal 50 MB.");
      return;
    }

    setSaving(true);
    let newlyUploadedPath = null;

    try {
      let uploadedPath = submission?.submission_file_path || null;
      let uploadedName = submission?.submission_file_name || null;

      // 1. Upload file siswa ke bucket PRIVATE bila mode unggah dipilih.
      if (isUpload && selectedFile) {
        setUploading(true);

        const safeName = selectedFile.name.replace(/[^\w.-]/g, "_");
        const path =
          `${profile.id}/${assignment.id}/` +
          `${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from(SUBMISSION_BUCKET)
          .upload(path, selectedFile, {
            contentType: "application/pdf",
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) throw uploadError;

        newlyUploadedPath = path;
        uploadedPath = path;
        uploadedName = selectedFile.name;
      }

      // 2. Pertahankan jenis pengumpulan lain bila siswa memperbarui jawaban.
      const payload = {
        assignment_id: assignment.id,
        user_id: profile.id,
        answers: isOnline ? answers : (submission?.answers || {}),
        submission_file_path: isUpload
          ? uploadedPath
          : (submission?.submission_file_path || null),
        submission_file_name: isUpload
          ? uploadedName
          : (submission?.submission_file_name || null),
        submitted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      // 3. Simpan pengumpulan: update milik sendiri atau insert baru.
      let result;

      if (submission?.id) {
        result = await supabase
          .from("lkpd_submissions")
          .update(payload)
          .eq("id", submission.id)
          .eq("user_id", profile.id)
          .select("*")
          .single();
      } else {
        result = await supabase
          .from("lkpd_submissions")
          .insert(payload)
          .select("*")
          .single();
      }

      if (result.error) throw result.error;

      setSubmission(result.data);
      setSelectedFile(null);

      // 4. Buat signed URL baru setelah file tersimpan.
      if (result.data?.submission_file_path) {
        try {
          const signedUrl = await createSubmissionFileUrl(
            result.data.submission_file_path
          );
          setSubmissionPdfUrl(signedUrl);
        } catch (fileError) {
          console.error("File tersimpan tetapi signed URL gagal dibuat:", fileError);
          setSubmissionPdfUrl("");
          setSubmissionFileError(
            "LKPD tersimpan, tetapi tautan file belum dapat dibuat: " +
              getErrorMessage(fileError)
          );
        }
      } else {
        setSubmissionPdfUrl("");
      }

      setMessage("LKPD berhasil dikumpulkan!");
    } catch (submitError) {
      console.error("Pengumpulan LKPD gagal:", submitError);

      // Bersihkan file baru jika upload sukses tetapi penyimpanan database gagal.
      if (newlyUploadedPath) {
        const { error: cleanupError } = await supabase.storage
          .from(SUBMISSION_BUCKET)
          .remove([newlyUploadedPath]);

        if (cleanupError) {
          console.warn("File sementara gagal dibersihkan:", cleanupError);
        }
      }

      setError("LKPD gagal dikumpulkan: " + getErrorMessage(submitError));
    } finally {
      setSaving(false);
      setUploading(false);
    }
  }

  function formatDate(date) {
    if (!date) return "-";

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return "-";

    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "long",
      timeStyle: "short",
    }).format(parsedDate);
  }

  // LOADING
  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center text-slate-500">
        <RefreshCw className="mx-auto mb-3 animate-spin" />
        Memuat LKPD dari guru...
      </div>
    );
  }

  // ERROR SAAT MEMUAT
  if (error && !assignment) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-start gap-2 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
        <button
          type="button"
          onClick={loadLKPD}
          className="mt-4 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  // BELUM ADA LKPD AKTIF
  if (!assignment) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <BookOpen size={45} className="mx-auto mb-3 text-slate-300" />
        <h2 className="font-bold text-slate-800">Belum Ada LKPD</h2>
        <p className="mt-2 text-sm text-slate-500">
          Guru belum menerbitkan LKPD untuk siswa.
        </p>
        <button
          type="button"
          onClick={loadLKPD}
          className="mt-5 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Periksa Kembali
        </button>
      </div>
    );
  }

  const questions = Array.isArray(assignment.questions)
    ? assignment.questions
    : [];

  const mode = assignment.submission_mode || "both";
  const canOnline = mode === "online" || mode === "both";
  const canUpload = mode === "download" || mode === "both";
  const pdfUrl = getAssignmentPDF();

  const dueDatePassed = Boolean(
    assignment.due_at &&
      new Date(assignment.due_at).getTime() < Date.now()
  );

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 p-6 text-white md:p-8">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/20 p-3">
            <BookOpen size={30} />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wider text-blue-100">
              RUANG EKSPERIMEN
            </p>
            <h1 className="mt-1 text-2xl font-bold">LKPD Digital</h1>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-blue-50">
          Kerjakan Lembar Kerja Peserta Didik sesuai petunjuk yang diberikan guru.
        </p>
      </section>

      {/* INFORMASI LKPD */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <ClipboardList size={25} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-blue-700">
              LEMBAR KERJA PESERTA DIDIK
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-800">
              {assignment.title}
            </h2>
            {assignment.description && (
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {assignment.description}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Status pengumpulan</p>
            <p className="mt-1 font-semibold text-slate-800">
              {submission ? "Sudah dikumpulkan" : "Belum dikumpulkan"}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">Batas pengumpulan</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {assignment.due_at
                ? formatDate(assignment.due_at)
                : "Tidak ditentukan"}
            </p>
          </div>
        </div>

        {dueDatePassed && (
          <p className="mt-4 rounded-xl bg-orange-50 p-3 text-sm text-orange-800">
            Batas waktu pengumpulan telah berlalu. Periksa ketentuan pengumpulan dengan guru.
          </p>
        )}
      </section>

      {/* FILE PDF GURU */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <FileText size={23} className="text-red-600" />
          <h2 className="font-bold text-slate-800">File LKPD dari Guru</h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-800">
              {assignment.file_name || "Dokumen LKPD"}
            </p>
            <p className="mt-1 text-xs text-slate-500">Dokumen PDF</p>
          </div>

          {pdfUrl ? (
            <a
              href={pdfUrl}
              download={assignment.file_name || "LKPD.pdf"}
              className="flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <Download size={16} />
              Unduh PDF
            </a>
          ) : (
            <p className="text-xs text-slate-500">
              File PDF belum diunggah oleh guru.
            </p>
          )}
        </div>
        {pdfUrl && (
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            <iframe
              src={`${pdfUrl}#toolbar=1&navpanes=0&view=FitH`}
              title={assignment.file_name || "File LKPD dari Guru"}
              className="h-[75vh] min-h-[560px] w-full"
              loading="lazy"
            />
          </div>
        )}
      </section>

      {/* METODE PENGERJAAN */}
      {mode === "both" && (
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-bold text-slate-800">
            Pilih Metode Pengerjaan
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleWorkModeChange("online")}
              aria-pressed={workMode === "online"}
              className={`rounded-xl border p-4 text-left transition ${
                workMode === "online"
                  ? "border-blue-600 bg-blue-50"
                  : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <ClipboardList className="mb-2 text-blue-700" />
              <p className="font-bold text-slate-800">Isi Langsung di LMS</p>
              <p className="mt-1 text-xs text-slate-500">
                Jawab pertanyaan secara digital.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleWorkModeChange("upload")}
              aria-pressed={workMode === "upload"}
              className={`rounded-xl border p-4 text-left transition ${
                workMode === "upload"
                  ? "border-blue-600 bg-blue-50"
                  : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Upload className="mb-2 text-blue-700" />
              <p className="font-bold text-slate-800">Unggah Hasil PDF</p>
              <p className="mt-1 text-xs text-slate-500">
                Unduh LKPD, kerjakan, lalu unggah hasilnya.
              </p>
            </button>
          </div>
        </section>
      )}

      {/* FORM PENGERJAAN */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {canOnline && (mode === "online" || workMode === "online") && (
          <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-slate-800">
              <ClipboardList className="text-blue-700" />
              Pertanyaan LKPD
            </h2>

            {questions.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                Guru belum menambahkan pertanyaan digital.
              </p>
            ) : (
              <div className="space-y-5">
                {questions.map((question, index) => (
                  <div key={index} className="rounded-xl bg-slate-50 p-4">
                    <label
                      htmlFor={`lkpd-answer-${index}`}
                      className="mb-3 block text-sm font-bold text-slate-800"
                    >
                      Pertanyaan {index + 1}
                    </label>
                    <p className="mb-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                      {question}
                    </p>
                    <textarea
                      id={`lkpd-answer-${index}`}
                      value={answers[index] || ""}
                      onChange={(event) =>
                        handleAnswerChange(index, event.target.value)
                      }
                      rows={5}
                      required
                      placeholder="Tuliskan jawaban dan hasil analisismu..."
                      className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* UPLOAD HASIL PDF */}
        {canUpload && (mode === "download" || workMode === "upload") && (
          <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-3">
              <Upload className="text-blue-700" size={23} />
              <h2 className="font-bold text-slate-800">
                Unggah Hasil Pengerjaan
              </h2>
            </div>

            <p className="mb-4 text-sm leading-relaxed text-slate-600">
              Unduh LKPD dari guru, kerjakan, simpan hasilnya dalam format PDF,
              kemudian unggah melalui bagian ini.
            </p>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-blue-200 bg-blue-50 p-7 text-center hover:bg-blue-100">
              <Upload size={30} className="mb-2 text-blue-700" />
              <span className="text-sm font-semibold text-blue-800">
                {selectedFile
                  ? selectedFile.name
                  : "Pilih PDF hasil pengerjaan"}
              </span>
              <span className="mt-1 text-xs text-slate-500">
                PDF maksimal 50 MB
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(event) => {
                  setSelectedFile(event.target.files?.[0] || null);
                  setError("");
                  setMessage("");
                }}
              />
            </label>

            {submission?.submission_file_path && (
              <div className="mt-4 rounded-xl bg-green-50 p-4">
                <p className="text-sm font-semibold text-green-800">
                  File sebelumnya sudah dikumpulkan
                </p>
                <p className="mt-1 text-xs text-green-700">
                  {submission.submission_file_name || "PDF hasil pengerjaan"}
                </p>

                {submissionPdfUrl ? (
                  <a
                    href={submissionPdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-xs font-semibold text-green-800 underline"
                  >
                    Lihat file sebelumnya
                  </a>
                ) : (
                  <p className="mt-2 text-xs text-orange-700">
                    Tautan file belum tersedia. Tekan Muat Ulang untuk mencoba kembali.
                  </p>
                )}
              </div>
            )}

            {submissionFileError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-orange-50 p-3 text-xs text-orange-800">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <p>{submissionFileError}</p>
              </div>
            )}
          </section>
        )}

        {/* PESAN */}
        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {message && (
          <div className="flex items-start gap-2 rounded-xl bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={18} className="shrink-0" />
            <p>{message}</p>
          </div>
        )}

        {/* TOMBOL KUMPULKAN */}
        <button
          type="submit"
          disabled={saving || uploading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-4 text-sm font-bold text-white shadow-sm hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving || uploading ? (
            <>
              <RefreshCw size={18} className="animate-spin" />
              {uploading ? "Mengunggah PDF..." : "Menyimpan LKPD..."}
            </>
          ) : (
            <>
              <Send size={18} />
              {submission ? "Perbarui Pengumpulan" : "Kumpulkan LKPD"}
            </>
          )}
        </button>
      </form>

      {/* RIWAYAT */}
      {submission?.submitted_at && (
        <section className="rounded-2xl border border-green-100 bg-green-50 p-5">
          <div className="flex items-center gap-2 text-green-800">
            <CheckCircle2 size={20} />
            <h3 className="font-bold">Riwayat Pengumpulan</h3>
          </div>
          <p className="mt-2 text-sm text-green-800">
            LKPD terakhir dikumpulkan pada:
          </p>
          <p className="mt-1 text-sm font-semibold text-green-900">
            {formatDate(submission.submitted_at)}
          </p>
        </section>
      )}

      <div className="rounded-xl border border-blue-100 bg-white p-4">
        <div className="flex items-center gap-2 text-blue-800">
          <Sparkles size={17} />
          <span className="text-sm font-semibold">Ingat!</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          Periksa kembali jawaban dan file sebelum mengumpulkan LKPD. Pastikan
          pekerjaanmu sudah sesuai dengan petunjuk guru.
        </p>
      </div>
    </div>
  );
}
