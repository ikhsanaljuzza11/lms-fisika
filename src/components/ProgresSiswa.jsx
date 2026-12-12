import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, BookOpen, ClipboardCheck, FlaskConical, FileText,
  GraduationCap, RefreshCw, Search, Users, CheckCircle2,
  Circle, Clock3, TrendingUp
} from "lucide-react";
import { supabase } from "../lib/supabase";

const ACTIVITIES = [
  { key: "pretest", label: "Pre-test", icon: ClipboardCheck, type: "assessment" },
  { key: "learning_content", label: "Materi pembelajaran", icon: BookOpen, aliases: ["materi", "learning-content", "content"] },
  { key: "simulation", label: "Simulasi PhET", icon: Activity, aliases: ["phet", "simulasi", "simulation_phet"] },
  { key: "practical_guide", label: "Panduan praktikum", icon: FileText, aliases: ["panduan_praktikum", "practical-guide"] },
  { key: "lkpd", label: "LKPD digital", icon: FileText, aliases: ["lkpd_digital", "worksheet"] },
  { key: "data_processing", label: "Pengolahan data", icon: TrendingUp, aliases: ["pengolahan_data", "data-processing"] },
  { key: "practical_results", label: "Hasil praktikum", icon: FlaskConical, aliases: ["hasil_praktikum", "practical-results"] },
  { key: "posttest", label: "Post-test", icon: GraduationCap, type: "assessment" },
];

const normalize = (value) => String(value || "").toLowerCase().trim();

function getActivityDone(activity, rows, assessments) {
  if (activity.type === "assessment") {
    return assessments.some((item) => normalize(item.assessment_type) === activity.key);
  }
  const accepted = [activity.key, ...(activity.aliases || [])].map(normalize);
  return rows.some((row) => accepted.includes(normalize(row.activity_key)) && row.completed === true);
}

function summarizeStudent(student, progressRows, assessmentRows) {
  const rows = progressRows.filter((row) => row.user_id === student.id);
  const assessments = assessmentRows.filter((row) => row.user_id === student.id);
  const completed = ACTIVITIES.filter((activity) => getActivityDone(activity, rows, assessments)).length;
  const pretest = assessments.find((item) => normalize(item.assessment_type) === "pretest");
  const posttest = assessments.find((item) => normalize(item.assessment_type) === "posttest");
  return {
    ...student,
    completed,
    total: ACTIVITIES.length,
    percent: Math.round((completed / ACTIVITIES.length) * 100),
    pretest: pretest?.score ?? null,
    posttest: posttest?.score ?? null,
    rows,
    assessments,
  };
}

function ProgressBar({ value }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
      <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 transition-all" style={{ width: `${value}%` }} />
    </div>
  );
}

export default function ProgresSiswa({ profile }) {
  const isTeacher = profile?.role === "guru" || profile?.role === "admin";
  const [students, setStudents] = useState([]);
  const [progressRows, setProgressRows] = useState([]);
  const [assessmentRows, setAssessmentRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");

  const loadProgress = useCallback(async () => {
    if (!profile?.id) return;
    setLoading(true);
    setError("");
    try {
      let studentList;
      if (isTeacher) {
        const { data, error: profileError } = await supabase
          .from("profiles")
          .select("id, display_name, role")
          .eq("role", "siswa")
          .order("display_name", { ascending: true });
        if (profileError) throw profileError;
        studentList = data || [];
      } else {
        studentList = [{ id: profile.id, display_name: profile.display_name || "Siswa", role: profile.role }];
      }

      setStudents(studentList);
      const ids = studentList.map((student) => student.id);
      if (ids.length === 0) {
        setProgressRows([]);
        setAssessmentRows([]);
        return;
      }

      const [progressResult, assessmentResult] = await Promise.all([
        supabase.from("student_progress").select("user_id, activity_key, completed, completed_at").in("user_id", ids),
        supabase.from("assessment_results").select("user_id, assessment_type, score").in("user_id", ids),
      ]);
      if (progressResult.error) throw progressResult.error;
      if (assessmentResult.error) throw assessmentResult.error;
      setProgressRows(progressResult.data || []);
      setAssessmentRows(assessmentResult.data || []);
    } catch (err) {
      console.error("Gagal memuat progres siswa:", err);
      setError(err.message || "Data progres belum dapat dimuat. Periksa kebijakan akses Supabase.");
    } finally {
      setLoading(false);
    }
  }, [profile?.id, profile?.display_name, profile?.role, isTeacher]);

  useEffect(() => { loadProgress(); }, [loadProgress]);

  const summaries = useMemo(
    () => students.map((student) => summarizeStudent(student, progressRows, assessmentRows)),
    [students, progressRows, assessmentRows]
  );
  const filtered = summaries.filter((student) =>
    normalize(student.display_name).includes(normalize(search))
  );
  const current = isTeacher
    ? (summaries.find((student) => student.id === selectedId) || filtered[0] || summaries[0])
    : summaries[0];
  const average = summaries.length
    ? Math.round(summaries.reduce((sum, item) => sum + item.percent, 0) / summaries.length)
    : 0;

  if (loading) return <div className="rounded-3xl bg-white p-10 text-center text-sm text-slate-500">Memuat data progres pembelajaran...</div>;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-blue-950 via-blue-800 to-cyan-700 p-6 text-white md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-blue-100">MONITORING PEMBELAJARAN</p>
            <h1 className="mt-2 text-2xl font-extrabold md:text-3xl">{isTeacher ? "Progres Belajar Siswa" : "Progres Pembelajaran Saya"}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100">
              {isTeacher ? "Pantau penyelesaian aktivitas dan hasil asesmen setiap siswa." : "Lihat perkembangan aktivitas belajar Asas Kontinuitas dari awal hingga evaluasi."}
            </p>
          </div>
          <button onClick={loadProgress} className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold hover:bg-white/25">
            <RefreshCw size={16} /> Perbarui data
          </button>
        </div>
      </section>

      {error && <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}<p className="mt-1 text-xs">Pastikan kebijakan SELECT untuk akun siswa/guru sudah mengizinkan pembacaan data terkait.</p></div>}

      {isTeacher ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><div className="flex items-center gap-3 text-slate-500"><Users size={20} /><span className="text-sm">Jumlah siswa</span></div><p className="mt-3 text-3xl font-extrabold text-slate-800">{summaries.length}</p></div>
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><div className="flex items-center gap-3 text-slate-500"><TrendingUp size={20} /><span className="text-sm">Rata-rata progres kelas</span></div><p className="mt-3 text-3xl font-extrabold text-blue-700">{average}%</p><ProgressBar value={average} /></div>
          </div>
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-slate-800">Daftar Progres Siswa</h2><p className="mt-1 text-xs text-slate-500">Pilih siswa untuk melihat rincian aktivitas dan nilai.</p></div><div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2"><Search size={16} className="text-slate-400"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama siswa" className="w-40 text-sm outline-none" /></div></div>
            {filtered.length ? <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="rounded-l-lg p-3">Nama siswa</th><th className="p-3">Aktivitas</th><th className="p-3">Progres</th><th className="p-3">Pre-test</th><th className="rounded-r-lg p-3">Post-test</th></tr></thead><tbody>{filtered.map((student) => <tr key={student.id} onClick={() => setSelectedId(student.id)} className={`cursor-pointer border-b border-slate-100 hover:bg-blue-50 ${current?.id === student.id ? "bg-blue-50" : ""}`}><td className="p-3 font-semibold text-slate-800">{student.display_name || "Tanpa nama"}</td><td className="p-3 text-slate-600">{student.completed}/{student.total}</td><td className="p-3"><div className="flex items-center gap-2"><span className="w-10 font-bold text-blue-700">{student.percent}%</span><div className="w-28"><ProgressBar value={student.percent}/></div></div></td><td className="p-3">{student.pretest ?? "-"}</td><td className="p-3">{student.posttest ?? "-"}</td></tr>)}</tbody></table></div> : <p className="py-8 text-center text-sm text-slate-500">Belum ada data siswa yang dapat ditampilkan.</p>}
          </section>
        </>
      ) : null}

      {current ? (
        <>
          {!isTeacher && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><p className="text-xs text-slate-500">Total progres LMS</p><p className="mt-2 text-3xl font-extrabold text-blue-700">{current.percent}%</p><ProgressBar value={current.percent}/></div>
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><p className="text-xs text-slate-500">Aktivitas selesai</p><p className="mt-2 text-3xl font-extrabold text-slate-800">{current.completed}/{current.total}</p></div>
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><p className="text-xs text-slate-500">Nilai Pre-test</p><p className="mt-2 text-3xl font-extrabold text-slate-800">{current.pretest ?? "-"}<span className="ml-1 text-sm font-medium text-slate-400">/100</span></p></div>
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><p className="text-xs text-slate-500">Nilai Post-test</p><p className="mt-2 text-3xl font-extrabold text-slate-800">{current.posttest ?? "-"}<span className="ml-1 text-sm font-medium text-slate-400">/100</span></p></div>
          </div>}
          {isTeacher && <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><h2 className="font-bold text-slate-800">Rincian: {current.display_name}</h2><div className="mt-3 flex flex-wrap gap-5 text-sm"><span>Progres: <b className="text-blue-700">{current.percent}%</b></span><span>Pre-test: <b>{current.pretest ?? "-"}</b></span><span>Post-test: <b>{current.posttest ?? "-"}</b></span></div><div className="mt-3"><ProgressBar value={current.percent}/></div></section>}
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-5"><h2 className="font-bold text-slate-800">Rincian Aktivitas Pembelajaran</h2><p className="mt-1 text-xs text-slate-500">Persentase dihitung dari 8 aktivitas wajib. Asesmen diagnostik tidak termasuk perhitungan.</p></div>
            <div className="grid gap-3 md:grid-cols-2">{ACTIVITIES.map((activity) => { const done = getActivityDone(activity, current.rows, current.assessments); const Icon = activity.icon; return <div key={activity.key} className="flex items-center gap-3 rounded-xl border border-slate-100 p-4"><div className={`rounded-xl p-2.5 ${done ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}><Icon size={19}/></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-800">{activity.label}</p><p className={`mt-1 text-xs ${done ? "text-green-700" : "text-slate-400"}`}>{done ? "Selesai" : "Belum dikerjakan"}</p></div>{done ? <CheckCircle2 size={20} className="text-green-600"/> : <Circle size={20} className="text-slate-300"/>}</div>; })}</div>
          </section>
        </>
      ) : !error ? <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center text-sm text-slate-500">Belum ada data progres untuk ditampilkan.</div> : null}
      <p className="text-xs leading-relaxed text-slate-400">Catatan: aktivitas akan berubah menjadi “Selesai” setelah komponen pembelajaran menyimpan statusnya ke tabel <code>student_progress</code>. Pre-test dan Post-test dibaca dari tabel <code>assessment_results</code>.</p>
    </div>
  );
}
