
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import ZoomConnect from "./ZoomConnect";

export default function ZoomMeetingManager({ profile }) {
  const [meetings, setMeetings] = useState([]);

  const [title, setTitle] = useState("");
  const [agenda, setAgenda] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [duration, setDuration] = useState("60");

  const [loading, setLoading] = useState(false);
  const [loadingMeetings, setLoadingMeetings] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Mengambil jadwal Zoom yang dibuat oleh guru.
  const loadMeetings = useCallback(async () => {
    if (!profile?.id) {
      setLoadingMeetings(false);
      return;
    }

    setLoadingMeetings(true);

    const { data, error: queryError } = await supabase
      .from("zoom_meetings")
      .select(`
        id,
        title,
        agenda,
        zoom_meeting_id,
        scheduled_at,
        duration_minutes,
        status
      `)
      .eq("created_by", profile.id)
      .order("scheduled_at", { ascending: true });

    if (queryError) {
      console.error("Gagal mengambil jadwal Zoom:", queryError);

      setError(
        "Gagal mengambil jadwal Zoom: " + queryError.message
      );

      setMeetings([]);
    } else {
      setMeetings(data || []);
    }

    setLoadingMeetings(false);
  }, [profile?.id]);

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  // Membuat Zoom Meeting dan membagikannya kepada seluruh siswa.
  const handleCreateMeeting = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const meetingDate = new Date(scheduledAt);

    if (!title.trim()) {
      setError("Judul pertemuan wajib diisi.");
      return;
    }

    if (!scheduledAt || Number.isNaN(meetingDate.getTime())) {
      setError("Tanggal dan waktu pertemuan belum valid.");
      return;
    }

    if (meetingDate.getTime() <= Date.now() + 60000) {
      setError("Jadwal harus berada di masa mendatang.");
      return;
    }

    if (!Number.isInteger(Number(duration))) {
      setError("Durasi pertemuan tidak valid.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        title: title.trim(),
        agenda: agenda.trim(),
        scheduledAt: meetingDate.toISOString(),
        durationMinutes: Number(duration),
      };

      const { data, error: functionError } =
        await supabase.functions.invoke(
          "zoom-create-meeting",
          {
            body: payload,
          }
        );

      if (functionError) {
        throw new Error(
          data?.error || functionError.message
        );
      }

      if (!data?.success) {
        throw new Error(
          data?.error || "Zoom Meeting gagal dibuat."
        );
      }

      setSuccess(
        "Pertemuan berhasil dibuat. Jadwal sekarang tersedia untuk seluruh siswa LMS."
      );

      setTitle("");
      setAgenda("");
      setScheduledAt("");
      setDuration("60");

      await loadMeetings();

    } catch (err) {
      console.error("Gagal membuat Zoom Meeting:", err);

      setError(
        err.message || "Terjadi kesalahan saat membuat pertemuan."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!["guru", "admin"].includes(profile?.role)) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        Halaman ini hanya dapat diakses oleh guru dan admin.
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* KONEKSI AKUN ZOOM */}
      <ZoomConnect profile={profile} />

      {/* FORM PEMBUATAN PERTEMUAN */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <span className="text-2xl">🎥</span>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Buat Pertemuan Zoom
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Buat satu pertemuan untuk seluruh peserta didik.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleCreateMeeting} className="space-y-5">

          {/* JUDUL */}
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
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* DESKRIPSI */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Deskripsi Pertemuan
            </label>

            <textarea
              value={agenda}
              onChange={(event) => setAgenda(event.target.value)}
              placeholder="Tuliskan materi atau informasi pembelajaran..."
              rows={4}
              maxLength={2000}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* TANGGAL DAN DURASI */}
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
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-1 text-xs text-slate-400">
                Waktu mengikuti zona waktu perangkat kamu.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Durasi Pertemuan
              </label>

              <select
                value={duration}
                onChange={(event) => setDuration(event.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="30">30 menit</option>
                <option value="45">45 menit</option>
                <option value="60">60 menit</option>
                <option value="90">90 menit</option>
                <option value="120">120 menit</option>
              </select>
            </div>

          </div>

          {/* INFORMASI PEMBAGIAN */}
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
            <div className="flex items-start gap-3">
              <span className="text-xl">👥</span>

              <div>
                <h3 className="text-sm font-bold text-blue-800">
                  Pertemuan untuk seluruh siswa
                </h3>

                <p className="mt-1 text-sm leading-relaxed text-blue-700">
                  Setelah pertemuan dibuat, jadwal akan tersedia
                  bagi seluruh siswa yang login ke LMS Asas Kontinuitas.
                  Siswa dapat bergabung melalui halaman Pertemuan Virtual.
                </p>
              </div>
            </div>
          </div>

          {/* PESAN ERROR */}
          {error && (
            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* PESAN BERHASIL */}
          {success && (
            <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
              {success}
            </div>
          )}

          {/* TOMBOL */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Sedang Membuat Pertemuan..."
              : "Buat dan Bagikan Pertemuan"}
          </button>

        </form>
      </section>

      {/* DAFTAR JADWAL */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Jadwal Pertemuan
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Daftar pertemuan Zoom yang sudah dibuat.
            </p>
          </div>

          <button
            type="button"
            onClick={loadMeetings}
            disabled={loadingMeetings}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {loadingMeetings ? "Memuat..." : "↻ Perbarui"}
          </button>
        </div>

        {loadingMeetings ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Memuat jadwal pertemuan...
          </p>
        ) : meetings.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-8 text-center">
            <div className="mb-3 text-3xl">📅</div>

            <h3 className="font-semibold text-slate-700">
              Belum Ada Pertemuan
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Buat pertemuan Zoom pertama untuk siswa LMS.
            </p>
          </div>
        ) : (
          <div className="space-y-4">

            {meetings.map((meeting) => (
              <div
                key={meeting.id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">

                  <h3 className="font-bold text-slate-800">
                    {meeting.title}
                  </h3>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    {meeting.status === "scheduled"
                      ? "Terjadwal"
                      : meeting.status}
                  </span>

                </div>

                {meeting.agenda && (
                  <p className="mt-2 text-sm text-slate-500">
                    {meeting.agenda}
                  </p>
                )}

                <div className="mt-3 space-y-1 text-sm text-slate-600">

                  <p>
                    📅{" "}
                    {new Intl.DateTimeFormat("id-ID", {
                      dateStyle: "full",
                      timeStyle: "short",
                      timeZone: "Asia/Jakarta",
                    }).format(new Date(meeting.scheduled_at))}
                    {" WIB"}
                  </p>

                  <p>
                    ⏱️ Durasi: {meeting.duration_minutes} menit
                  </p>

                  <p>
                    🆔 Meeting ID: {meeting.zoom_meeting_id}
                  </p>

                </div>

                <div className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                  Jadwal tersedia untuk seluruh siswa LMS.
                </div>

              </div>
            ))}

          </div>
        )}

      </section>

    </div>
  );
}
