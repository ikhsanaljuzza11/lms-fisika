
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import ZoomConnect from "./ZoomConnect";

export default function ZoomMeetingManager({ profile }) {
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [meetings, setMeetings] = useState([]);

  const [title, setTitle] = useState("");
  const [agenda, setAgenda] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [duration, setDuration] = useState("60");

  const [loadingStudents, setLoadingStudents] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Mengambil daftar siswa dari tabel profiles.
  const loadStudents = async () => {
    setLoadingStudents(true);
    setError("");

    const { data, error: queryError } = await supabase
      .from("profiles")
      .select("id, display_name")
      .eq("role", "siswa")
      .order("display_name", { ascending: true });

    if (queryError) {
      console.error("Gagal mengambil siswa:", queryError);
      setError("Daftar siswa gagal dimuat: " + queryError.message);
      setStudents([]);
    } else {
      setStudents(data || []);
    }

    setLoadingStudents(false);
  };

  // Mengambil jadwal Zoom yang dibuat oleh guru.
  const loadMeetings = async () => {
    if (!profile?.id) return;

    const { data, error: queryError } = await supabase
      .from("zoom_meetings")
      .select(
        "id, title, zoom_meeting_id, scheduled_at, duration_minutes, student_ids, status"
      )
      .eq("created_by", profile.id)
      .order("scheduled_at", { ascending: true });

    if (queryError) {
      console.error("Gagal mengambil jadwal:", queryError);
      setError((previous) =>
        previous || "Gagal mengambil jadwal Zoom: " + queryError.message
      );
      return;
    }

    setMeetings(data || []);
  };

  useEffect(() => {
    if (profile?.role === "guru" || profile?.role === "admin") {
      loadStudents();
      loadMeetings();
    }
  }, [profile?.id, profile?.role]);

  // Memilih atau membatalkan pilihan siswa.
  const toggleStudent = (studentId) => {
    setSelectedStudents((previous) =>
      previous.includes(studentId)
        ? previous.filter((id) => id !== studentId)
        : [...previous, studentId]
    );
  };

  const toggleAllStudents = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map((student) => student.id));
    }
  };

  // Membuat Zoom Meeting melalui Edge Function.
  const handleCreateMeeting = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!title.trim()) {
      setError("Judul pertemuan wajib diisi.");
      return;
    }

    if (!scheduledAt) {
      setError("Tanggal dan waktu pertemuan wajib diisi.");
      return;
    }

    if (new Date(scheduledAt).getTime() <= Date.now()) {
      setError("Jadwal harus berada di masa mendatang.");
      return;
    }

    if (selectedStudents.length === 0) {
      setError("Pilih minimal satu siswa.");
      return;
    }

    setCreating(true);

    try {
      const payload = {
        title: title.trim(),
        agenda: agenda.trim(),
        scheduledAt: new Date(scheduledAt).toISOString(),
        durationMinutes: Number(duration),
        studentIds: selectedStudents,
      };

      const { data, error: functionError } =
        await supabase.functions.invoke("zoom-create-meeting", {
          body: payload,
        });

      if (functionError) {
        throw new Error(functionError.message);
      }

      if (!data?.success) {
        throw new Error(
          data?.error || "Zoom Meeting gagal dibuat."
        );
      }

      setSuccess(
        `Pertemuan berhasil dibuat dan dibagikan kepada ${data.studentsInvited} siswa.`
      );

      setTitle("");
      setAgenda("");
      setScheduledAt("");
      setDuration("60");
      setSelectedStudents([]);

      await loadMeetings();

    } catch (err) {
      console.error("Pembuatan meeting gagal:", err);
      setError(err.message || "Terjadi kesalahan saat membuat pertemuan.");
    } finally {
      setCreating(false);
    }
  };

  if (!["guru", "admin"].includes(profile?.role)) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        Halaman ini hanya dapat diakses guru dan admin.
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Koneksi akun Zoom */}
      <ZoomConnect profile={profile} />

      {/* Form membuat pertemuan */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-800">
            Buat Pertemuan Zoom
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Buat jadwal kelas virtual dan bagikan kepada siswa.
          </p>
        </div>

        <form onSubmit={handleCreateMeeting} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Judul Pertemuan
            </label>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Contoh: Pembelajaran Fisika - Resonansi Bunyi"
              maxLength={200}
              required
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Deskripsi / Informasi Pembelajaran
            </label>
            <textarea
              value={agenda}
              onChange={(event) => setAgenda(event.target.value)}
              placeholder="Tuliskan materi atau informasi pertemuan..."
              rows={3}
              maxLength={2000}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Tanggal dan Waktu
              </label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(event) => setScheduledAt(event.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Durasi Pertemuan
              </label>
              <select
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="30">30 menit</option>
                <option value="45">45 menit</option>
                <option value="60">60 menit</option>
                <option value="90">90 menit</option>
                <option value="120">120 menit</option>
              </select>
            </div>

          </div>

          {/* Daftar siswa */}
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-slate-800">
                  Pilih Peserta Didik
                </h3>
                <p className="text-sm text-slate-500">
                  Pilih siswa yang akan menerima undangan Zoom.
                </p>
              </div>

              <button
                type="button"
                onClick={toggleAllStudents}
                disabled={students.length === 0}
                className="text-sm font-semibold text-blue-600 hover:text-blue-800 disabled:opacity-50"
              >
                {selectedStudents.length === students.length &&
                students.length > 0
                  ? "Batalkan Semua"
                  : "Pilih Semua"}
              </button>
            </div>

            <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">

              {loadingStudents ? (
                <p className="py-4 text-sm text-slate-500">
                  Memuat daftar siswa...
                </p>
              ) : students.length === 0 ? (
                <p className="py-4 text-sm text-slate-500">
                  Belum ada siswa yang dapat ditampilkan.
                </p>
              ) : (
                students.map((student) => (
                  <label
                    key={student.id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-100 p-3 hover:bg-blue-50"
                  >
                    <input
                      type="checkbox"
                      checked={selectedStudents.includes(student.id)}
                      onChange={() => toggleStudent(student.id)}
                      className="h-4 w-4 accent-blue-600"
                    />

                    <span className="text-sm font-medium text-slate-700">
                      {student.display_name || "Siswa"}
                    </span>
                  </label>
                ))
              )}

            </div>

            <p className="mt-3 text-sm text-blue-700">
              {selectedStudents.length} siswa dipilih.
            </p>
          </div>

          {/* Pesan */}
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
            disabled={
              creating ||
              loadingStudents ||
              students.length === 0
            }
            className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {creating
              ? "Sedang Membuat Pertemuan..."
              : "Buat dan Bagikan Pertemuan"}
          </button>

        </form>
      </div>

      {/* Daftar jadwal yang sudah dibuat */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Jadwal Pertemuan
            </h2>
            <p className="text-sm text-slate-500">
              Daftar Zoom Meeting yang sudah dibuat.
            </p>
          </div>

          <button
            type="button"
            onClick={loadMeetings}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50"
          >
            Perbarui
          </button>
        </div>

        {meetings.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
            Belum ada jadwal Zoom yang dibuat.
          </p>
        ) : (
          <div className="space-y-3">
            {meetings.map((meeting) => (
              <div
                key={meeting.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-800">
                    {meeting.title}
                  </h3>

                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {meeting.status}
                  </span>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  {new Intl.DateTimeFormat("id-ID", {
                    dateStyle: "long",
                    timeStyle: "short",
                    timeZone: "Asia/Jakarta",
                  }).format(new Date(meeting.scheduled_at))}
                  {" WIB"}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Durasi: {meeting.duration_minutes} menit
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Peserta: {meeting.student_ids?.length || 0} siswa
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  Meeting ID: {meeting.zoom_meeting_id}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
