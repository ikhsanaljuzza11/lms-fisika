
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function ZoomMeetingStudent({ profile }) {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Mengambil seluruh jadwal Zoom yang aktif.
  const loadMeetings = useCallback(async () => {
    setLoading(true);
    setError("");

    const { data, error: queryError } = await supabase
      .from("zoom_meetings")
      .select(`
        id,
        title,
        agenda,
        zoom_meeting_id,
        meeting_password,
        join_url,
        scheduled_at,
        duration_minutes,
        status
      `)
      .eq("status", "scheduled")
      .order("scheduled_at", { ascending: true });

    if (queryError) {
      console.error("Gagal memuat jadwal Zoom:", queryError);
      setError(
        "Jadwal Zoom gagal dimuat: " + queryError.message
      );
      setMeetings([]);
    } else {
      setMeetings(data || []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    if (profile?.id && profile?.role === "siswa") {
      loadMeetings();
    } else {
      setLoading(false);
    }
  }, [profile?.id, profile?.role, loadMeetings]);

  if (profile?.role !== "siswa") {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        Halaman ini hanya tersedia untuk peserta didik.
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <section className="rounded-2xl bg-gradient-to-r from-blue-700 to-blue-500 p-6 text-white shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/20 p-3 text-2xl">
            🎥
          </div>

          <div>
            <h2 className="text-2xl font-bold">
              Pertemuan Virtual
            </h2>
            <p className="mt-1 text-sm text-blue-100">
              Kelas virtual Fisika Asas Kontinuitas.
            </p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-blue-50">
          Seluruh peserta didik yang memiliki akun LMS dapat
          melihat jadwal pertemuan yang dibuat oleh guru.
          Pilih Gabung Zoom untuk mengikuti pembelajaran.
        </p>
      </section>

      {/* DAFTAR JADWAL */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-slate-800">
              Jadwal Zoom
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Pertemuan yang tersedia untuk seluruh siswa.
            </p>
          </div>

          <button
            type="button"
            onClick={loadMeetings}
            disabled={loading}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {loading ? "Memuat..." : "↻ Perbarui"}
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Memuat jadwal pertemuan...
          </div>
        ) : meetings.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-8 text-center">
            <div className="mb-3 text-4xl">📅</div>

            <h3 className="font-bold text-slate-700">
              Belum Ada Jadwal Pertemuan
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Guru belum membagikan jadwal Zoom.
              Silakan periksa kembali nanti.
            </p>
          </div>
        ) : (
          <div className="space-y-4">

            {meetings.map((meeting) => (
              <article
                key={meeting.id}
                className="rounded-xl border border-slate-200 p-5 transition hover:border-blue-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-slate-800">
                    {meeting.title}
                  </h3>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    Tersedia
                  </span>
                </div>

                {meeting.agenda && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {meeting.agenda}
                  </p>
                )}

                <div className="mt-4 space-y-2 text-sm text-slate-600">

                  <p>
                    <span className="font-semibold">Tanggal:</span>{" "}
                    {new Intl.DateTimeFormat("id-ID", {
                      dateStyle: "full",
                      timeStyle: "short",
                      timeZone: "Asia/Jakarta",
                    }).format(new Date(meeting.scheduled_at))}
                    {" WIB"}
                  </p>

                  <p>
                    <span className="font-semibold">Durasi:</span>{" "}
                    {meeting.duration_minutes} menit
                  </p>

                  <p>
                    <span className="font-semibold">Meeting ID:</span>{" "}
                    {meeting.zoom_meeting_id}
                  </p>

                  {meeting.meeting_password && (
                    <p>
                      <span className="font-semibold">
                        Passcode:
                      </span>{" "}
                      {meeting.meeting_password}
                    </p>
                  )}

                </div>

                <a
                  href={meeting.join_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white transition hover:bg-blue-800"
                >
                  🎥 Gabung Zoom
                </a>

                <p className="mt-3 text-center text-xs text-slate-400">
                  Klik tombol untuk masuk ke ruang pertemuan Zoom.
                </p>
              </article>
            ))}

          </div>
        )}
      </section>

    </div>
  );
}
