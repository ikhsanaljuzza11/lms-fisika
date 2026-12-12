
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  ClipboardCheck,
  Save,
  Send,
  RefreshCw,
  MessageSquare,
  BookOpen,
} from "lucide-react";

export default function PracticalResults({ profile }) {
  const isTeacher = ["guru", "admin"].includes(profile?.role);

  const [discussion, setDiscussion] = useState("");
  const [conclusion, setConclusion] = useState("");
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState("draft");
  const [recordId, setRecordId] = useState(null);
  const [reports, setReports] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (isTeacher) {
      loadReports();
    } else {
      loadStudentReport();
    }
  }, [profile?.id]);

  async function loadStudentReport() {
    if (!profile?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data, error } = await supabase
      .from("practical_results")
      .select("*")
      .eq("user_id", profile.id)
      .maybeSingle();

    if (error) {
      setMessage("Gagal memuat laporan: " + error.message);
    } else if (data) {
      setRecordId(data.id);
      setDiscussion(data.discussion || "");
      setConclusion(data.conclusion || "");
      setFeedback(data.teacher_feedback || "");
      setStatus(data.status || "draft");
    }

    setLoading(false);
  }

  async function loadReports() {
    setLoading(true);

    const { data, error } = await supabase
      .from("practical_results")
      .select(`
        *,
        profiles:user_id (
          display_name
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Gagal mengambil laporan: " + error.message);
    } else {
      setReports(data || []);
    }

    setLoading(false);
  }

  async function saveReport(submit = false) {
    if (!profile?.id) return;

    if (!discussion.trim() || !conclusion.trim()) {
      setMessage("Pembahasan dan kesimpulan harus diisi.");
      return;
    }

    if (submit && !window.confirm("Kirim laporan praktikum sekarang?")) {
      return;
    }

    setSaving(true);
    setMessage("");

    const payload = {
      user_id: profile.id,
      title: "Laporan Praktikum Asas Kontinuitas",
      discussion,
      conclusion,
      status: submit ? "submitted" : "draft",
      submitted_at: submit ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    };

    let result;

    if (recordId) {
      result = await supabase
        .from("practical_results")
        .update(payload)
        .eq("id", recordId)
        .eq("user_id", profile.id)
        .select()
        .single();
    } else {
      result = await supabase
        .from("practical_results")
        .insert(payload)
        .select()
        .single();
    }

    if (result.error) {
      setMessage("Gagal menyimpan: " + result.error.message);
    } else {
      setRecordId(result.data.id);
      setStatus(result.data.status);
      setMessage(
        submit
          ? "Laporan berhasil dikirim kepada guru!"
          : "Draft laporan berhasil disimpan."
      );
    }

    setSaving(false);
  }

  async function reviewReport() {
    if (!selectedId) return;

    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("practical_results")
      .update({
        teacher_feedback: feedback,
        status: "reviewed",
        reviewed_by: profile.id,
        reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", selectedId);

    if (error) {
      setMessage("Gagal memberikan penilaian: " + error.message);
    } else {
      setMessage("Laporan berhasil diperiksa.");
      setSelectedId(null);
      setFeedback("");
      await loadReports();
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center">
        <RefreshCw className="mx-auto mb-3 animate-spin text-blue-600" />
        Memuat laporan praktikum...
      </div>
    );
  }

  if (isTeacher) {
    const selected = reports.find((item) => item.id === selectedId);

    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-sky-100 to-blue-50 p-6">
          <h1 className="text-2xl font-bold text-slate-800">
            Pemeriksaan Hasil Praktikum
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Daftar laporan eksperimen yang dikumpulkan siswa.
          </p>
        </div>

        {message && (
          <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
            {message}
          </div>
        )}

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-bold text-slate-800">
            Daftar Laporan Siswa ({reports.length})
          </h2>

          {reports.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-5 text-center text-slate-500">
              Belum ada laporan praktikum yang dikumpulkan.
            </p>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-800">
                        {report.profiles?.display_name || "Siswa"}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {report.title}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        report.status === "reviewed"
                          ? "bg-green-100 text-green-700"
                          : report.status === "submitted"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {report.status === "reviewed"
                        ? "Sudah Diperiksa"
                        : report.status === "submitted"
                        ? "Terkirim"
                        : "Draft"}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(report.id);
                      setFeedback(report.teacher_feedback || "");
                      setMessage("");
                    }}
                    className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
                  >
                    Periksa Laporan
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {selected && (
          <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800">
              Detail Laporan: {selected.profiles?.display_name || "Siswa"}
            </h2>

            <div>
              <h3 className="mb-2 font-semibold text-slate-700">
                Pembahasan
              </h3>
              <div className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                {selected.discussion}
              </div>
            </div>

            <div>
              <h3 className="mb-2 font-semibold text-slate-700">
                Kesimpulan
              </h3>
              <div className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                {selected.conclusion}
              </div>
            </div>

            <div>
              <label className="mb-2 block font-semibold text-slate-700">
                Catatan dan Umpan Balik Guru
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={4}
                placeholder="Tuliskan catatan untuk siswa..."
                className="w-full rounded-xl border border-slate-200 p-3"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={reviewReport}
                disabled={saving || selected.status === "draft"}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
              >
                <ClipboardCheck size={18} />
                {saving ? "Menyimpan..." : "Simpan Pemeriksaan"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedId(null);
                  setFeedback("");
                }}
                className="rounded-xl border px-5 py-3 font-semibold text-slate-600"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-sky-100 to-blue-50 p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3 text-white">
            <ClipboardCheck size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Hasil Praktikum
            </h1>
            <p className="text-sm text-slate-600">
              Laporan Eksperimen Asas Kontinuitas
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-3 font-bold text-slate-800">
          Identitas Praktikum
        </h2>
        <p className="text-sm text-slate-600">
          Nama: {profile?.display_name || "Siswa"}
        </p>
        <p className="mt-1 text-sm text-slate-600">
          Praktikum: Asas Kontinuitas
        </p>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <BookOpen className="text-blue-600" />
          <h2 className="font-bold text-slate-800">
            Pembahasan Hasil Praktikum
          </h2>
        </div>
        <p className="mb-3 text-sm text-slate-500">
          Jelaskan hasil pengamatan, hubungan luas penampang dengan
          kecepatan aliran, serta kesesuaian hasil dengan persamaan
          kontinuitas.
        </p>
        <textarea
          value={discussion}
          onChange={(e) => setDiscussion(e.target.value)}
          rows={7}
          placeholder="Tuliskan pembahasan hasil eksperimen di sini..."
          className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
        />
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-3 font-bold text-slate-800">
          Kesimpulan
        </h2>
        <p className="mb-3 text-sm text-slate-500">
          Tuliskan kesimpulan berdasarkan hasil pengamatan dan pengolahan data.
        </p>
        <textarea
          value={conclusion}
          onChange={(e) => setConclusion(e.target.value)}
          rows={5}
          placeholder="Tuliskan kesimpulan praktikum..."
          className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500"
        />
      </div>

      {feedback && (
        <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
          <div className="mb-2 flex items-center gap-2 font-bold text-green-800">
            <MessageSquare size={19} />
            Umpan Balik Guru
          </div>
          <p className="whitespace-pre-wrap text-sm text-green-800">
            {feedback}
          </p>
        </div>
      )}

      <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
        Status laporan: <strong>{status === "reviewed"
          ? "Sudah Diperiksa"
          : status === "submitted"
          ? "Terkirim"
          : "Draft"}</strong>
      </div>

      {message && (
        <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
          {message}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => saveReport(false)}
          disabled={saving || status === "reviewed"}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-blue-600 p-4 font-bold text-blue-700 disabled:opacity-50"
        >
          <Save size={19} />
          Simpan Draft
        </button>

        <button
          type="button"
          onClick={() => saveReport(true)}
          disabled={saving || status === "reviewed"}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 p-4 font-bold text-white disabled:opacity-50"
        >
          <Send size={19} />
          {saving ? "Menyimpan..." : "Kirim Laporan"}
        </button>
      </div>
    </div>
  );
}
