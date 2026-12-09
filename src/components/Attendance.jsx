import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Copy,
  Download,
  LockKeyhole,
  Plus,
  RefreshCw,
  Users,
  XCircle,
} from "lucide-react";
import { supabase } from "../lib/supabase";

const STATUS_LABELS = {
  hadir: "Hadir",
  terlambat: "Terlambat",
  izin: "Izin",
  sakit: "Sakit",
  alfa: "Alfa",
  belum: "Belum presensi",
};

const STATUS_STYLES = {
  hadir: "bg-green-50 text-green-700",
  terlambat: "bg-amber-50 text-amber-700",
  izin: "bg-blue-50 text-blue-700",
  sakit: "bg-violet-50 text-violet-700",
  alfa: "bg-red-50 text-red-700",
  belum: "bg-slate-100 text-slate-600",
};

function formatDateTime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function StatusBadge({ status }) {
  const safeStatus = STATUS_LABELS[status] ? status : "belum";
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[safeStatus]}`}
    >
      {STATUS_LABELS[safeStatus]}
    </span>
  );
}

function Notice({ type = "info", children }) {
  const styles = {
    info: "border-blue-100 bg-blue-50 text-blue-800",
    success: "border-green-100 bg-green-50 text-green-800",
    warning: "border-amber-100 bg-amber-50 text-amber-800",
    error: "border-red-100 bg-red-50 text-red-800",
  };
  return (
    <div className={`rounded-xl border p-4 text-sm ${styles[type]}`}>
      {children}
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-green-50 text-green-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700",
    violet: "bg-violet-50 text-violet-700",
  };
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon size={20} />
      </div>
      <p className="text-xs text-slate-500">{title}</p>
      <p className="mt-1 text-2xl font-extrabold text-slate-800">{value}</p>
    </div>
  );
}

function StudentAttendance({ profile }) {
  const [sessions, setSessions] = useState([]);
  const [history, setHistory] = useState([]);
  const [codes, setCodes] = useState({});
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState(null);

  const loadData = useCallback(async (silent = false) => {
    if (!profile?.id) return;
    if (silent) setRefreshing(true);
    else setLoading(true);
    setNotice(null);

    const [sessionResult, historyResult] = await Promise.all([
      supabase.rpc("get_open_attendance_sessions"),
      supabase.rpc("get_my_attendance_history"),
    ]);

    if (sessionResult.error || historyResult.error) {
      const message = sessionResult.error?.message || historyResult.error?.message;
      setNotice({ type: "error", text: `Presensi gagal dimuat: ${message}` });
    } else {
      setSessions(sessionResult.data || []);
      setHistory(historyResult.data || []);
    }

    setLoading(false);
    setRefreshing(false);
  }, [profile?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function submitCode(sessionId) {
    const code = (codes[sessionId] || "").trim();
    if (!/^\d{6}$/.test(code)) {
      setNotice({ type: "warning", text: "Masukkan kode presensi enam angka dari guru." });
      return;
    }

    setSubmittingId(sessionId);
    setNotice(null);
    const { data, error } = await supabase.rpc("submit_attendance", {
      p_session_code: code,
    });

    const result = Array.isArray(data) ? data[0] : data;
    if (error) {
      setNotice({ type: "error", text: `Presensi gagal dikirim: ${error.message}` });
    } else if (result?.success) {
      setCodes((previous) => ({ ...previous, [sessionId]: "" }));
      await loadData(true);
      setNotice({ type: "success", text: result.message });
    } else {
      setNotice({ type: "warning", text: result?.message || "Kode presensi tidak dapat digunakan." });
    }
    setSubmittingId(null);
  }

  if (loading) {
    return <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">Memuat presensi siswa...</div>;
  }

  const counts = history.reduce((total, row) => {
    total[row.attendance_status] = (total[row.attendance_status] || 0) + 1;
    return total;
  }, {});

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 p-6 text-white md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-widest text-blue-100">ASAS KONTINUITAS</p>
            <h1 className="mt-2 text-2xl font-extrabold md:text-3xl">Presensi Siswa</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-blue-100">Isi kehadiran menggunakan kode enam angka yang diberikan guru pada saat pembelajaran.</p>
          </div>
          <div className="rounded-2xl bg-white/15 p-4"><ClipboardCheck size={34} /></div>
        </div>
      </section>

      {notice && <Notice type={notice.type}>{notice.text}</Notice>}

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <SummaryCard title="Total tercatat" value={history.length} icon={CalendarDays} />
        <SummaryCard title="Hadir" value={counts.hadir || 0} icon={CheckCircle2} tone="green" />
        <SummaryCard title="Terlambat" value={counts.terlambat || 0} icon={Clock3} tone="amber" />
        <SummaryCard title="Izin / Sakit" value={(counts.izin || 0) + (counts.sakit || 0)} icon={ClipboardCheck} tone="violet" />
        <SummaryCard title="Alfa" value={counts.alfa || 0} icon={XCircle} tone="red" />
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-800">Presensi yang sedang dibuka</h2>
            <p className="mt-1 text-xs text-slate-500">Pilih pertemuan, lalu masukkan kode dari guru.</p>
          </div>
          <button onClick={() => loadData(true)} disabled={refreshing} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60">
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} /> Perbarui
          </button>
        </div>

        {sessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
            <LockKeyhole size={30} className="mx-auto mb-3 text-slate-300" />
            <p className="font-semibold text-slate-700">Belum ada presensi yang dibuka</p>
            <p className="mt-1 text-sm text-slate-500">Presensi akan muncul di sini setelah guru membuka sesi pertemuan.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <div key={session.id} className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 md:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700">Pertemuan {session.meeting_number}</span>
                    <h3 className="mt-1 font-bold text-slate-800">{session.title}</h3>
                    <p className="mt-1 text-sm text-slate-600">{session.topic}</p>
                    <p className="mt-2 text-xs text-slate-500">Guru: {session.teacher_name || "Guru"}</p>
                  </div>
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">Presensi dibuka</span>
                </div>
                <div className="mt-4 grid gap-2 text-xs text-slate-500 sm:grid-cols-2">
                  <p>Mulai: {formatDateTime(session.opens_at)}</p>
                  <p>Batas akhir: {formatDateTime(session.closes_at)}</p>
                  <p>Batas tepat waktu: {formatDateTime(session.late_after)}</p>
                </div>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <input
                    value={codes[session.id] || ""}
                    onChange={(event) => setCodes((previous) => ({ ...previous, [session.id]: event.target.value.replace(/\D/g, "").slice(0, 6) }))}
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Masukkan 6 angka kode presensi"
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm tracking-[0.2em] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                  <button onClick={() => submitCode(session.id)} disabled={submittingId === session.id} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60">
                    <ClipboardCheck size={17} /> {submittingId === session.id ? "Mengirim..." : "Kirim Presensi"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">
        <h2 className="font-bold text-slate-800">Riwayat Kehadiran</h2>
        <p className="mt-1 text-xs text-slate-500">Riwayat presensi yang tercatat pada akun Anda.</p>
        {history.length === 0 ? (
          <p className="mt-5 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">Belum ada riwayat presensi.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead><tr className="border-b border-slate-100 text-xs text-slate-500"><th className="px-3 py-3">Pertemuan</th><th className="px-3 py-3">Topik</th><th className="px-3 py-3">Waktu mengisi</th><th className="px-3 py-3">Status</th></tr></thead>
              <tbody>
                {history.map((row) => (
                  <tr key={`${row.session_id}-${row.attendance_status}`} className="border-b border-slate-50 last:border-0">
                    <td className="px-3 py-3 font-medium text-slate-700">{row.title || `Pertemuan ${row.meeting_number}`}</td>
                    <td className="px-3 py-3 text-slate-600">{row.topic || "—"}</td>
                    <td className="px-3 py-3 text-xs text-slate-500">{formatDateTime(row.submitted_at)}</td>
                    <td className="px-3 py-3"><StatusBadge status={row.attendance_status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function TeacherAttendance({ profile }) {
  const [sessions, setSessions] = useState([]);
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [generatedCode, setGeneratedCode] = useState(null);
  const [form, setForm] = useState({
    title: "Pertemuan 1",
    meeting_number: "1",
    topic: "Asas Kontinuitas",
    duration_minutes: "60",
    late_after_minutes: "10",
  });

  const loadData = useCallback(async () => {
    if (!profile?.id) return;
    setLoading(true);
    setNotice(null);
    const [sessionResult, studentResult] = await Promise.all([
      supabase.from("attendance_sessions").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, display_name").eq("role", "siswa").order("display_name"),
    ]);

    if (sessionResult.error || studentResult.error) {
      setNotice({ type: "error", text: `Data presensi gagal dimuat: ${sessionResult.error?.message || studentResult.error?.message}` });
      setLoading(false);
      return;
    }

    const nextSessions = sessionResult.data || [];
    setSessions(nextSessions);
    setStudents(studentResult.data || []);
    setSelectedSessionId((current) => nextSessions.some((item) => item.id === current) ? current : nextSessions[0]?.id || "");

    if (nextSessions.length) {
      const { data: recordRows, error: recordError } = await supabase
        .from("attendance_records")
        .select("*")
        .in("session_id", nextSessions.map((item) => item.id));
      if (recordError) {
        setNotice({ type: "error", text: `Rekap kehadiran gagal dimuat: ${recordError.message}` });
      } else {
        setRecords(recordRows || []);
      }
    } else {
      setRecords([]);
    }
    setLoading(false);
  }, [profile?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedSession = sessions.find((item) => item.id === selectedSessionId) || null;
  const selectedRecords = useMemo(
    () => records.filter((item) => item.session_id === selectedSessionId),
    [records, selectedSessionId]
  );
  const recordByStudent = useMemo(
    () => new Map(selectedRecords.map((item) => [item.student_id, item])),
    [selectedRecords]
  );
  const totals = useMemo(() => {
    const result = { hadir: 0, terlambat: 0, izin: 0, sakit: 0, alfa: 0 };
    students.forEach((student) => {
      const record = recordByStudent.get(student.id);
      const status = record?.status || (selectedSession?.status === "closed" ? "alfa" : "belum");
      if (Object.prototype.hasOwnProperty.call(result, status)) result[status] += 1;
    });
    return result;
  }, [students, recordByStudent, selectedSession]);

  async function createSession(event) {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    setGeneratedCode(null);
    const { data, error } = await supabase.rpc("create_attendance_session", {
      p_title: form.title.trim(),
      p_meeting_number: Number(form.meeting_number),
      p_topic: form.topic.trim(),
      p_duration_minutes: Number(form.duration_minutes),
      p_late_after_minutes: Number(form.late_after_minutes),
    });
    const result = Array.isArray(data) ? data[0] : data;
    if (error) {
      setNotice({ type: "error", text: `Sesi presensi gagal dibuat: ${error.message}` });
    } else if (result?.session_code) {
      setGeneratedCode({ code: result.session_code, closesAt: result.session_closes_at });
      await loadData();
      setSelectedSessionId(result.session_id);
      setNotice({ type: "success", text: "Sesi presensi berhasil dibuka. Bagikan kode enam angka kepada siswa." });
    }
    setSaving(false);
  }

  async function copyCode() {
    if (!generatedCode?.code) return;
    try {
      await navigator.clipboard.writeText(generatedCode.code);
      setNotice({ type: "success", text: "Kode presensi berhasil disalin." });
    } catch {
      setNotice({ type: "warning", text: "Salin kode secara manual dari layar." });
    }
  }

  async function closeSession() {
    if (!selectedSession || selectedSession.status !== "open") return;
    const confirmed = window.confirm("Tutup sesi presensi ini? Siswa tidak dapat mengirim kode setelah sesi ditutup. Siswa yang belum mengisi akan dicatat sebagai Alfa.");
    if (!confirmed) return;

    setSaving(true);
    setNotice(null);
    const missingStudents = students.filter((student) => !recordByStudent.has(student.id));
    if (missingStudents.length) {
      const missingRows = missingStudents.map((student) => ({
        session_id: selectedSession.id,
        student_id: student.id,
        status: "alfa",
        submitted_at: null,
        note: "Tidak mengisi presensi sampai sesi ditutup.",
        marked_by: profile.id,
      }));
      const { error: missingError } = await supabase
        .from("attendance_records")
        .upsert(missingRows, { onConflict: "session_id,student_id" });
      if (missingError) {
        setNotice({ type: "error", text: `Sesi belum ditutup karena catatan Alfa gagal dibuat: ${missingError.message}` });
        setSaving(false);
        return;
      }
    }

    const { error } = await supabase
      .from("attendance_sessions")
      .update({ status: "closed", closed_at: new Date().toISOString() })
      .eq("id", selectedSession.id);
    if (error) {
      setNotice({ type: "error", text: `Sesi gagal ditutup: ${error.message}` });
    } else {
      await loadData();
      setNotice({ type: "success", text: "Presensi ditutup. Siswa yang belum mengisi dicatat Alfa dan status masih dapat dikoreksi guru." });
    }
    setSaving(false);
  }

  async function updateStudentStatus(student, nextStatus) {
    if (!selectedSession) return;
    setSaving(true);
    setNotice(null);
    const previous = recordByStudent.get(student.id);
    const payload = {
      session_id: selectedSession.id,
      student_id: student.id,
      status: nextStatus,
      submitted_at: previous?.submitted_at || ((nextStatus === "hadir" || nextStatus === "terlambat") ? new Date().toISOString() : null),
      note: previous?.note || null,
      marked_by: profile.id,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from("attendance_records")
      .upsert(payload, { onConflict: "session_id,student_id" })
      .select()
      .single();

    if (error) {
      setNotice({ type: "error", text: `Status kehadiran gagal diperbarui: ${error.message}` });
    } else {
      setRecords((previousRows) => [
        ...previousRows.filter((item) => !(item.session_id === selectedSession.id && item.student_id === student.id)),
        data,
      ]);
      setNotice({ type: "success", text: `Status ${student.display_name || "siswa"} diperbarui menjadi ${STATUS_LABELS[nextStatus]}.` });
    }
    setSaving(false);
  }

  function exportCsv() {
    if (!selectedSession) return;
    const rows = students.map((student, index) => {
      const record = recordByStudent.get(student.id);
      const status = record?.status || (selectedSession.status === "closed" ? "alfa" : "belum");
      return [index + 1, student.display_name || "Tanpa nama", STATUS_LABELS[status], record?.submitted_at ? new Date(record.submitted_at).toLocaleString("id-ID") : "—", record?.note || ""];
    });
    const escapeCsv = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csv = [
      ["No", "Nama Siswa", "Status", "Waktu Presensi", "Keterangan"],
      ...rows,
    ].map((row) => row.map(escapeCsv).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `presensi-pertemuan-${selectedSession.meeting_number}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">Memuat pengelolaan presensi...</div>;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 p-6 text-white md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-widest text-blue-100">PENGELOLAAN GURU / ADMIN</p>
            <h1 className="mt-2 text-2xl font-extrabold md:text-3xl">Presensi Siswa</h1>
            <p className="mt-2 max-w-xl text-sm text-blue-100">Buat sesi, bagikan kode presensi, pantau siswa, dan koreksi status kehadiran.</p>
          </div>
          <div className="rounded-2xl bg-white/15 p-4"><Users size={34} /></div>
        </div>
      </section>

      {notice && <Notice type={notice.type}>{notice.text}</Notice>}

      {generatedCode && (
        <section className="rounded-2xl border border-green-200 bg-green-50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-green-800">Kode presensi aktif — bagikan kepada siswa</p>
              <p className="mt-2 font-mono text-4xl font-extrabold tracking-[0.25em] text-green-900">{generatedCode.code}</p>
              <p className="mt-2 text-xs text-green-800">Sesi berakhir: {formatDateTime(generatedCode.closesAt)}</p>
            </div>
            <button onClick={copyCode} className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-sm font-bold text-white hover:bg-green-800"><Copy size={16} /> Salin Kode</button>
          </div>
          <p className="mt-3 text-xs text-green-800">Kode hanya ditampilkan saat sesi dibuat. Simpan atau bagikan sekarang.</p>
        </section>
      )}

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-4 flex items-center gap-2"><Plus size={19} className="text-blue-700" /><h2 className="font-bold text-slate-800">Buat Sesi Presensi</h2></div>
        <form onSubmit={createSession} className="grid gap-4 md:grid-cols-2">
          <label className="text-xs font-semibold text-slate-600">Judul pertemuan
            <input required value={form.title} onChange={(e) => setForm((old) => ({ ...old, title: e.target.value }))} placeholder="Contoh: Pertemuan 1" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal outline-none focus:border-blue-500" />
          </label>
          <label className="text-xs font-semibold text-slate-600">Nomor pertemuan
            <input required type="number" min="1" value={form.meeting_number} onChange={(e) => setForm((old) => ({ ...old, meeting_number: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal outline-none focus:border-blue-500" />
          </label>
          <label className="text-xs font-semibold text-slate-600 md:col-span-2">Topik pembelajaran
            <input required value={form.topic} onChange={(e) => setForm((old) => ({ ...old, topic: e.target.value }))} placeholder="Contoh: Asas Kontinuitas" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal outline-none focus:border-blue-500" />
          </label>
          <label className="text-xs font-semibold text-slate-600">Durasi sesi (menit)
            <input required type="number" min="5" max="480" value={form.duration_minutes} onChange={(e) => setForm((old) => ({ ...old, duration_minutes: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal outline-none focus:border-blue-500" />
          </label>
          <label className="text-xs font-semibold text-slate-600">Batas tepat waktu (menit sejak dibuka)
            <input required type="number" min="0" max={form.duration_minutes || 480} value={form.late_after_minutes} onChange={(e) => setForm((old) => ({ ...old, late_after_minutes: e.target.value }))} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal outline-none focus:border-blue-500" />
          </label>
          <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">Kode dibuat otomatis dan hanya berlaku selama sesi terbuka.</p>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60"><Plus size={17} /> {saving ? "Membuat sesi..." : "Buka Presensi"}</button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="font-bold text-slate-800">Daftar Sesi Presensi</h2><p className="mt-1 text-xs text-slate-500">Pilih sesi untuk melihat rekap kehadiran.</p></div>
          <button onClick={loadData} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"><RefreshCw size={15} /> Muat Ulang</button>
        </div>
        {sessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center"><CalendarDays size={30} className="mx-auto mb-3 text-slate-300" /><p className="font-semibold text-slate-700">Belum ada sesi presensi</p><p className="mt-1 text-sm text-slate-500">Buat sesi pertama melalui formulir di atas.</p></div>
        ) : (
          <div className="grid gap-2 md:grid-cols-2">
            {sessions.map((session) => (
              <button key={session.id} onClick={() => { setSelectedSessionId(session.id); setGeneratedCode(null); }} className={`rounded-xl border p-4 text-left transition ${selectedSessionId === session.id ? "border-blue-300 bg-blue-50" : "border-slate-100 hover:border-blue-200 hover:bg-slate-50"}`}>
                <div className="flex items-start justify-between gap-2"><div><p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">Pertemuan {session.meeting_number}</p><p className="mt-1 font-bold text-slate-800">{session.title}</p><p className="mt-1 text-xs text-slate-500">{session.topic}</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${session.status === "open" ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-600"}`}>{session.status === "open" ? "Dibuka" : "Ditutup"}</span></div>
                <p className="mt-3 text-[11px] text-slate-400">Dibuat: {formatDateTime(session.created_at)}</p>
              </button>
            ))}
          </div>
        )}
      </section>

      {selectedSession && (
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-[11px] font-bold uppercase tracking-wider text-blue-700">Rekap Pertemuan {selectedSession.meeting_number}</p><h2 className="mt-1 text-lg font-bold text-slate-800">{selectedSession.title}</h2><p className="mt-1 text-sm text-slate-500">{selectedSession.topic}</p><p className="mt-2 text-xs text-slate-400">Ditutup: {selectedSession.closed_at ? formatDateTime(selectedSession.closed_at) : "Belum ditutup"}</p></div>
            <div className="flex flex-wrap gap-2">
              <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"><Download size={15} /> Ekspor CSV</button>
              {selectedSession.status === "open" && <button onClick={closeSession} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"><LockKeyhole size={15} /> Tutup Presensi</button>}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <SummaryCard title="Total siswa" value={students.length} icon={Users} />
            <SummaryCard title="Hadir" value={totals.hadir} icon={CheckCircle2} tone="green" />
            <SummaryCard title="Terlambat" value={totals.terlambat} icon={Clock3} tone="amber" />
            <SummaryCard title="Izin / Sakit" value={totals.izin + totals.sakit} icon={ClipboardCheck} tone="violet" />
            <SummaryCard title="Alfa" value={totals.alfa} icon={XCircle} tone="red" />
          </div>

          <div className="mt-5 overflow-x-auto">
            {students.length === 0 ? (
              <Notice type="warning">Belum ditemukan akun siswa dengan role `siswa` pada tabel profiles.</Notice>
            ) : (
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead><tr className="border-b border-slate-100 text-xs text-slate-500"><th className="px-3 py-3">No.</th><th className="px-3 py-3">Nama siswa</th><th className="px-3 py-3">Waktu presensi</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Ubah status</th></tr></thead>
                <tbody>
                  {students.map((student, index) => {
                    const record = recordByStudent.get(student.id);
                    const currentStatus = record?.status || (selectedSession.status === "closed" ? "alfa" : "belum");
                    return (
                      <tr key={student.id} className="border-b border-slate-50 last:border-0">
                        <td className="px-3 py-3 text-slate-500">{index + 1}</td>
                        <td className="px-3 py-3 font-semibold text-slate-700">{student.display_name || "Tanpa nama"}</td>
                        <td className="px-3 py-3 text-xs text-slate-500">{record?.submitted_at ? formatDateTime(record.submitted_at) : "—"}</td>
                        <td className="px-3 py-3"><StatusBadge status={currentStatus} /></td>
                        <td className="px-3 py-3"><select disabled={saving} value={currentStatus} onChange={(event) => updateStudentStatus(student, event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs outline-none focus:border-blue-500 disabled:opacity-60"><option value="belum" disabled>Belum presensi</option><option value="hadir">Hadir</option><option value="terlambat">Terlambat</option><option value="izin">Izin</option><option value="sakit">Sakit</option><option value="alfa">Alfa</option></select></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
          <p className="mt-3 text-xs text-slate-400">Siswa yang belum mengisi akan otomatis tercatat Alfa ketika guru menutup sesi. Guru dapat mengoreksi status menjadi Izin atau Sakit.</p>
        </section>
      )}
    </div>
  );
}

export default function Attendance({ profile }) {
  if (profile?.role === "guru" || profile?.role === "admin") {
    return <TeacherAttendance profile={profile} />;
  }
  return <StudentAttendance profile={profile} />;
}
