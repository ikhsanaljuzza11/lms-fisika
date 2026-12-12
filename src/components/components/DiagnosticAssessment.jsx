
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { ClipboardList, Save, CheckCircle, ArrowLeft } from "lucide-react";

const questions = [
  "Menurut pemahamanmu, apa yang dimaksud dengan fluida? Berikan contoh fluida yang dapat ditemukan dalam kehidupan sehari-hari.",
  "Mengapa air yang mengalir melalui selang dengan ujung lebih kecil dapat terlihat keluar lebih deras?",
  "Apa yang kamu ketahui tentang luas penampang dan kecepatan aliran fluida?",
  "Menurutmu, apakah kecepatan aliran air selalu sama ketika melewati pipa yang memiliki ukuran berbeda? Jelaskan alasanmu.",
  "Pernahkah kamu mengamati aliran air dari keran atau selang? Ceritakan apa yang kamu amati dan hubungkan dengan konsep aliran fluida.",
];

export default function DiagnosticAssessment({ profile, onBack }) {
  const [answers, setAnswers] = useState(["", "", "", "", ""]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    async function loadAnswers() {
      if (!profile?.id) {
        setError("Identitas siswa tidak ditemukan. Silakan login kembali.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("diagnostic_responses")
        .select("answers")
        .eq("user_id", profile.id)
        .maybeSingle();

      if (error) {
        setError("Gagal mengambil jawaban: " + error.message);
      } else if (data?.answers) {
        setAnswers(
          questions.map((_, index) => data.answers[`question_${index + 1}`] || "")
        );
        setSubmitted(true);
      }

      setLoading(false);
    }

    loadAnswers();
  }, [profile?.id]);

  function handleChange(index, value) {
    setAnswers((previous) =>
      previous.map((answer, i) => (i === index ? value : answer))
    );
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!profile?.id) {
      setError("Identitas siswa tidak ditemukan. Silakan login kembali.");
      return;
    }

    const hasEmptyAnswer = answers.some((answer) => !answer.trim());

    if (hasEmptyAnswer) {
      setError("Silakan isi seluruh 5 pertanyaan sebelum menyimpan jawaban.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const answerData = {};
    answers.forEach((answer, index) => {
      answerData[`question_${index + 1}`] = answer.trim();
    });

    const { error } = await supabase
      .from("diagnostic_responses")
      .upsert(
        {
          user_id: profile.id,
          answers: answerData,
          submitted_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

    if (error) {
      setError("Jawaban gagal disimpan: " + error.message);
    } else {
      setSubmitted(true);
      setMessage("Jawaban Asesmen Diagnostik berhasil disimpan.");
    }

    setSaving(false);
  }

  if (loading) {
    return <p className="p-6 text-slate-500">Memuat Asesmen Diagnostik...</p>;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 p-7 text-white">
        <div className="flex items-center gap-3">
          <ClipboardList size={32} />
          <div>
            <p className="text-xs font-semibold tracking-widest text-blue-100">
              ASESMEN AWAL
            </p>
            <h1 className="mt-1 text-2xl font-bold">
              Asesmen Diagnostik
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-blue-100">
          Jawablah pertanyaan berikut sesuai dengan pengetahuan dan pengalamanmu.
          Tidak perlu khawatir tentang benar atau salah. Tuliskan pemahamanmu
          sendiri.
        </p>
      </section>

      <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <h2 className="font-bold text-blue-900">Petunjuk Pengerjaan</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-blue-800">
          <li>Terdapat 5 pertanyaan berbentuk esai.</li>
          <li>Jawablah setiap pertanyaan menggunakan bahasamu sendiri.</li>
          <li>Jawaban tidak dinilai dengan skor atau benar dan salah.</li>
          <li>Pastikan semua jawaban sudah terisi sebelum disimpan.</li>
        </ul>
      </section>

      {submitted && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
          <CheckCircle size={21} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Jawaban sudah tersimpan.</p>
            <p className="mt-1 text-sm">
              Kamu masih dapat memperbaiki jawaban dan menyimpannya kembali.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {questions.map((question, index) => (
          <section
            key={index}
            className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
          >
            <div className="mb-4 flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-700">
                {index + 1}
              </span>

              <h3 className="pt-1 text-sm font-semibold leading-relaxed text-slate-800">
                {question}
              </h3>
            </div>

            <textarea
              value={answers[index]}
              onChange={(event) => handleChange(index, event.target.value)}
              placeholder="Tuliskan jawabanmu di sini..."
              rows={5}
              className="w-full resize-y rounded-xl border border-slate-200 p-4 text-sm leading-relaxed outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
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
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            Kembali
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            <Save size={18} />
            {saving ? "Menyimpan..." : "Simpan Jawaban"}
          </button>
        </div>
      </form>
    </div>
  );
}
