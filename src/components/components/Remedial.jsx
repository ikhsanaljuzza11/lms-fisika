import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { BookOpen, CheckCircle2, ArrowRight, AlertTriangle } from "lucide-react";

const questions = [
  {
    question: "Pada aliran tunak fluida tak termampatkan, besaran yang tetap di setiap penampang adalah ...",
    options: ["Tekanan", "Debit aliran", "Luas penampang", "Kecepatan", "Ketinggian"],
    answer: 1,
    explanation: "Debit aliran Q = Av tetap sepanjang pipa pada aliran tunak fluida tak termampatkan.",
  },
  {
    question: "Jika luas penampang pipa menjadi sepertiga semula dan debit tetap, kecepatan fluida menjadi ...",
    options: ["Sepertiga semula", "Tetap", "Tiga kali semula", "Enam kali semula", "Nol"],
    answer: 2,
    explanation: "Karena Q = Av tetap, luas penampang menjadi sepertiga membuat kecepatan menjadi tiga kali.",
  },
  {
    question: "Air mengalir pada pipa dengan luas penampang 0,005 m² dan kecepatan 4 m/s. Debitnya adalah ...",
    options: ["0,002 m³/s", "0,01 m³/s", "0,02 m³/s", "0,2 m³/s", "2 m³/s"],
    answer: 2,
    explanation: "Q = Av = 0,005 × 4 = 0,02 m³/s.",
  },
  {
    question: "Pada bagian pertama pipa, luas penampang 6 cm² dan kecepatan 2 m/s. Jika luas bagian kedua 3 cm², kecepatan bagian kedua adalah ...",
    options: ["1 m/s", "2 m/s", "3 m/s", "4 m/s", "6 m/s"],
    answer: 3,
    explanation: "A₁v₁ = A₂v₂, sehingga v₂ = (6 × 2) / 3 = 4 m/s.",
  },
  {
    question: "Satuan SI debit aliran adalah ...",
    options: ["m/s", "m²", "kg/m³", "m³/s", "Pa"],
    answer: 3,
    explanation: "Debit menyatakan volume fluida per satuan waktu, sehingga satuannya m³/s.",
  },
];

export default function Remedial({ profile, onBack, onNavigate }) {
  const [loading, setLoading] = useState(true);
  const [eligible, setEligible] = useState(false);
  const [postScore, setPostScore] = useState(null);
  const [previousResult, setPreviousResult] = useState(null);
  const [answers, setAnswers] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadEligibility() {
      if (!profile?.id) {
        setLoading(false);
        return;
      }
      const [{ data: testRows, error: testError }, { data: followRows, error: followError }] = await Promise.all([
        supabase.from("assessment_results").select("score").eq("user_id", profile.id).eq("assessment_type", "posttest").limit(1),
        supabase.from("assessment_followups").select("score, answers, completed_at").eq("user_id", profile.id).eq("assessment_type", "remedial").limit(1),
      ]);
      if (!active) return;
      if (testError || followError) {
        setError("Gagal memeriksa status remedial. Pastikan SQL pendamping sudah dijalankan. " + (testError?.message || followError?.message || ""));
      } else {
        const score = testRows?.length ? Number(testRows[0].score) : null;
        setPostScore(score);
        setEligible(score !== null && score <= 70);
        if (followRows?.length) setPreviousResult(followRows[0]);
      }
      setLoading(false);
    }
    loadEligibility();
    return () => { active = false; };
  }, [profile?.id]);

  function choose(index, value) {
    setAnswers((current) => ({ ...current, [index]: value }));
    setError("");
  }

  async function submitRemedial() {
    if (Object.keys(answers).length !== questions.length) {
      setError("Jawab semua soal remedial terlebih dahulu.");
      return;
    }
    setSaving(true);
    setError("");
    const correctCount = questions.filter((q, i) => answers[i] === q.answer).length;
    const score = correctCount * 20;
    const { error: saveError } = await supabase.from("assessment_followups").insert({
      user_id: profile.id,
      assessment_type: "remedial",
      score,
      answers,
    });
    if (saveError) {
      setError(saveError.code === "23505" ? "Kesempatan remedial sudah digunakan. Sistem tidak mengizinkan percobaan kedua." : "Hasil remedial gagal disimpan: " + saveError.message);
      setSaving(false);
      return;
    }
    const saved = { score, answers };
    setResult(saved);
    setPreviousResult(saved);
    setSaving(false);
  }

  if (loading) return <div className="rounded-2xl bg-white p-8 text-center text-slate-500">Memeriksa hak akses remedial...</div>;

  if (postScore === null) {
    return <StatusCard title="Post-test belum dikerjakan" description="Selesaikan Post-test terlebih dahulu. Remedial hanya dibuka berdasarkan hasil Post-test." onBack={onBack} />;
  }
  if (!eligible) {
    return <StatusCard title="Remedial tidak diperlukan" description={`Nilai Post-test kamu ${postScore}. Karena nilainya di atas 70, kamu dapat langsung melanjutkan ke Pengayaan.`} actionLabel="Menu Pengayaan" onAction={() => onNavigate?.("Pengayaan")} onBack={onBack} />;
  }

  const completed = result || (previousResult ? { score: Number(previousResult.score), answers: previousResult.answers || null } : null);
  if (completed) {
    const passed = Number(completed.score) >= 70;
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <section className="rounded-3xl bg-gradient-to-r from-amber-700 to-orange-500 p-7 text-white">
          <div className="flex items-center gap-3"><CheckCircle2 size={30} /><div><h1 className="text-2xl font-bold">Remedial Selesai</h1><p className="text-sm text-orange-100">Kesempatan remedial hanya satu kali.</p></div></div>
          <p className="mt-5 text-5xl font-extrabold">{completed.score}<span className="ml-2 text-lg font-medium">/ 100</span></p>
        </section>
        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-slate-800">Hasil remedial</h2>
          <p className="mt-2 text-sm text-slate-600">{passed ? "Kamu mencapai nilai ketuntasan remedial. Silakan lanjut ke Pengayaan." : "Nilai remedial masih di bawah 70. Kesempatan remedial sudah digunakan. Pelajari kembali materi dan hubungi guru untuk arahan berikutnya."}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={onBack} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600">Kembali ke Dashboard</button>
            {passed && <button onClick={() => onNavigate?.("Pengayaan")} className="flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">Lanjut ke Pengayaan<ArrowRight size={16} /></button>}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-amber-800 to-orange-500 p-7 text-white">
        <div className="flex items-center gap-3"><BookOpen size={30} /><div><h1 className="text-2xl font-bold">Remedial Asas Kontinuitas</h1><p className="mt-1 text-sm text-orange-100">Penguatan konsep dan latihan perbaikan.</p></div></div>
        <p className="mt-4 text-sm text-orange-50">Nilai Post-test kamu {postScore}. Kerjakan 5 soal berikut. Nilai minimal 70 dinyatakan berhasil dan membuka akses Pengayaan. Kesempatan hanya satu kali.</p>
      </section>
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-slate-800">Latihan Remedial</h2>
        <div className="space-y-6">
          {questions.map((q, i) => (
            <div key={i} className="border-b border-slate-100 pb-5 last:border-0">
              <p className="mb-3 font-semibold text-slate-800">{i + 1}. {q.question}</p>
              <div className="space-y-2">
                {q.options.map((option, j) => (
                  <label key={j} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm ${answers[i] === j ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:bg-slate-50"}`}>
                    <input type="radio" name={`remedial-${i}`} checked={answers[i] === j} onChange={() => choose(i, j)} className="mt-1" />
                    <span><b>{String.fromCharCode(65 + j)}.</b> {option}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        {error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-between gap-3">
          <button onClick={onBack} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600">Kembali</button>
          <button onClick={submitRemedial} disabled={saving} className="rounded-xl bg-amber-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Menyimpan..." : "Kumpulkan Remedial"}</button>
        </div>
      </section>
    </div>
  );
}

function StatusCard({ title, description, actionLabel, onAction, onBack }) {
  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
      <AlertTriangle size={42} className="mx-auto mb-4 text-amber-500" />
      <h1 className="text-xl font-bold text-slate-800">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">{description}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button onClick={onBack} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600">Kembali ke Dashboard</button>
        {actionLabel && <button onClick={onAction} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">{actionLabel}</button>}
      </div>
    </section>
  );
}
