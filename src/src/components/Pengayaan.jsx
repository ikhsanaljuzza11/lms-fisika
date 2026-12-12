import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { GraduationCap, CheckCircle2, ArrowLeft, ArrowRight, AlertTriangle } from "lucide-react";

const questions = [
  {
    question: "Sebuah selang taman memiliki ujung sempit. Mengapa air keluar lebih cepat pada bagian tersebut?",
    options: ["Tekanan atmosfer hilang", "Luas penampang mengecil sehingga kecepatan meningkat", "Massa air bertambah", "Debit menjadi nol", "Massa jenis air selalu berubah"],
    answer: 1,
  },
  {
    question: "Sebuah pipa menyempit dari 12 cm² menjadi 4 cm². Jika kecepatan awal 1,5 m/s, kecepatan pada bagian sempit adalah ...",
    options: ["0,5 m/s", "1,5 m/s", "3 m/s", "4,5 m/s", "6 m/s"],
    answer: 4,
  },
  {
    question: "Pada sistem distribusi air, debit tetap 0,03 m³/s. Jika luas penampang pipa 0,015 m², kecepatan aliran adalah ...",
    options: ["0,5 m/s", "1 m/s", "2 m/s", "3 m/s", "4,5 m/s"],
    answer: 2,
  },
  {
    question: "Pernyataan yang paling tepat tentang hubungan luas penampang dan kecepatan pada aliran tak termampatkan adalah ...",
    options: ["Berbanding lurus", "Tidak berhubungan", "Berbanding terbalik ketika debit tetap", "Keduanya selalu tetap", "Selalu bernilai nol"],
    answer: 2,
  },
  {
    question: "Ketika menganalisis data percobaan Asas Kontinuitas, pasangan besaran yang perlu dibandingkan untuk memeriksa debit adalah ...",
    options: ["Massa dan suhu", "Luas penampang dan kecepatan", "Tekanan dan warna", "Waktu dan massa jenis benda", "Gaya dan jarak"],
    answer: 1,
  },
];

export default function Pengayaan({ profile, onBack }) {
  const [loading, setLoading] = useState(true);
  const [eligible, setEligible] = useState(false);
  const [accessMessage, setAccessMessage] = useState("");
  const [existing, setExisting] = useState(null);
  const [answers, setAnswers] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    async function checkAccess() {
      if (!profile?.id) {
        setAccessMessage("Identitas akun tidak ditemukan. Silakan login kembali.");
        setLoading(false);
        return;
      }
      const [{ data: postRows, error: postError }, { data: remedialRows, error: remedialError }, { data: enrichmentRows, error: enrichmentError }] = await Promise.all([
        supabase.from("assessment_results").select("score").eq("user_id", profile.id).eq("assessment_type", "posttest").limit(1),
        supabase.from("assessment_followups").select("score").eq("user_id", profile.id).eq("assessment_type", "remedial").limit(1),
        supabase.from("assessment_followups").select("score, completed_at").eq("user_id", profile.id).eq("assessment_type", "pengayaan").limit(1),
      ]);
      if (!active) return;
      if (postError || remedialError || enrichmentError) {
        setAccessMessage("Gagal memeriksa akses Pengayaan. Pastikan SQL pendamping sudah dijalankan.");
      } else {
        const postScore = postRows?.length ? Number(postRows[0].score) : null;
        const remedialScore = remedialRows?.length ? Number(remedialRows[0].score) : null;
        const allowed = (postScore !== null && postScore > 70) || (remedialScore !== null && remedialScore >= 70);
        setEligible(allowed);
        if (!allowed) {
          setAccessMessage(postScore === null ? "Selesaikan Post-test terlebih dahulu." : "Pengayaan terbuka untuk siswa dengan nilai Post-test di atas 70 atau siswa yang berhasil pada Remedial dengan nilai minimal 70.");
        }
        if (enrichmentRows?.length) setExisting(enrichmentRows[0]);
      }
      setLoading(false);
    }
    checkAccess();
    return () => { active = false; };
  }, [profile?.id]);

  function choose(index, value) {
    setAnswers((current) => ({ ...current, [index]: value }));
    setError("");
  }

  async function submitEnrichment() {
    if (Object.keys(answers).length !== questions.length) {
      setError("Jawab semua pertanyaan Pengayaan terlebih dahulu.");
      return;
    }
    setSaving(true);
    setError("");
    const correctCount = questions.filter((q, i) => answers[i] === q.answer).length;
    const score = correctCount * 20;
    const { error: saveError } = await supabase.from("assessment_followups").insert({
      user_id: profile.id,
      assessment_type: "pengayaan",
      score,
      answers,
    });
    if (saveError) {
      setError(saveError.code === "23505" ? "Kegiatan Pengayaan sudah pernah dikumpulkan." : "Hasil Pengayaan gagal disimpan: " + saveError.message);
      setSaving(false);
      return;
    }
    setResult(score);
    setExisting({ score });
    setSaving(false);
  }

  if (loading) return <div className="rounded-2xl bg-white p-8 text-center text-slate-500">Memeriksa akses Pengayaan...</div>;
  if (!eligible) {
    return (
      <section className="mx-auto max-w-2xl rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
        <AlertTriangle size={42} className="mx-auto mb-4 text-amber-500" />
        <h1 className="text-xl font-bold text-slate-800">Pengayaan belum terbuka</h1>
        <p className="mt-2 text-sm text-slate-500">{accessMessage}</p>
        <button onClick={onBack} className="mt-6 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">Kembali ke Dashboard</button>
      </section>
    );
  }
  if (existing && result === null) {
    return (
      <section className="mx-auto max-w-2xl rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 size={48} className="mx-auto mb-4 text-green-600" />
        <h1 className="text-xl font-bold text-slate-800">Pengayaan sudah diselesaikan</h1>
        <p className="mt-2 text-sm text-slate-500">Nilai Pengayaan: <b>{existing.score}/100</b></p>
        <button onClick={onBack} className="mt-6 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">Kembali ke Dashboard</button>
      </section>
    );
  }
  if (result !== null) {
    return (
      <section className="mx-auto max-w-2xl rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 size={52} className="mx-auto mb-4 text-green-600" />
        <h1 className="text-2xl font-bold text-slate-800">Pengayaan Selesai!</h1>
        <p className="mt-3 text-sm text-slate-500">Nilai kegiatan Pengayaan kamu</p>
        <p className="my-4 text-5xl font-extrabold text-blue-800">{result}<span className="text-lg">/100</span></p>
        <button onClick={onBack} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">Kembali ke Dashboard</button>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-indigo-900 to-blue-600 p-7 text-white">
        <div className="flex items-center gap-3"><GraduationCap size={32} /><div><h1 className="text-2xl font-bold">Pengayaan Asas Kontinuitas</h1><p className="text-sm text-blue-100">Studi kasus penerapan fluida dalam kehidupan sehari-hari.</p></div></div>
        <div className="mt-5 rounded-2xl bg-white/10 p-4 text-sm leading-relaxed text-blue-50">
          <b>Studi kasus: Sistem distribusi air.</b> Sebuah instalasi air menggunakan pipa utama yang bercabang menjadi pipa berdiameter lebih kecil. Ketika luas penampang saluran mengecil, kecepatan aliran berubah agar debit tetap. Analisis hubungan luas penampang, kecepatan, dan debit dengan persamaan Q = Av serta A₁v₁ = A₂v₂.
        </div>
      </section>
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-slate-800">Kuis Pengayaan</h2>
        <div className="space-y-6">
          {questions.map((q, i) => (
            <div key={i} className="border-b border-slate-100 pb-5 last:border-0">
              <p className="mb-3 font-semibold text-slate-800">{i + 1}. {q.question}</p>
              <div className="space-y-2">
                {q.options.map((option, j) => (
                  <label key={j} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm ${answers[i] === j ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:bg-slate-50"}`}>
                    <input type="radio" name={`pengayaan-${i}`} checked={answers[i] === j} onChange={() => choose(i, j)} className="mt-1" />
                    <span><b>{String.fromCharCode(65 + j)}.</b> {option}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        {error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-between gap-3">
          <button onClick={onBack} className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"><ArrowLeft size={16} />Kembali</button>
          <button onClick={submitEnrichment} disabled={saving} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Menyimpan..." : "Kumpulkan Pengayaan"}</button>
        </div>
      </section>
    </div>
  );
}
