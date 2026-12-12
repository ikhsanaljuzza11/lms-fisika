import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  ClipboardCheck,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
} from "lucide-react";

// Soal Post-test dibuat sama dengan 10 soal Pre-test agar hasilnya dapat dibandingkan.
const questions = [
  {
    question: "Apa yang dimaksud dengan Asas Kontinuitas dalam fluida?",
    options: [
      "Hukum yang menjelaskan hubungan tekanan dan kedalaman fluida",
      "Hukum kekekalan massa pada aliran fluida",
      "Hukum yang menjelaskan hubungan suhu dan tekanan",
      "Hukum tentang gaya apung benda",
      "Hukum yang menjelaskan perubahan massa jenis zat padat",
    ],
    answer: 1,
    explanation:
      "Asas Kontinuitas menyatakan bahwa massa fluida yang mengalir setiap satuan waktu tetap pada aliran tunak. Untuk fluida ideal tak termampatkan, debit aliran tetap.",
  },
  {
    question: "Persamaan kontinuitas untuk fluida ideal yang mengalir dalam pipa adalah ...",
    options: ["P = F/A", "F = m × a", "A₁v₁ = A₂v₂", "W = m × g", "P = ρgh"],
    answer: 2,
    explanation:
      "Pada fluida tak termampatkan berlaku Q = Av. Karena debit tetap, A₁v₁ = A₂v₂.",
  },
  {
    question: "Apa yang terjadi pada kecepatan aliran fluida ketika luas penampang pipa semakin kecil?",
    options: [
      "Kecepatan semakin kecil",
      "Kecepatan tetap",
      "Kecepatan menjadi nol",
      "Kecepatan semakin besar",
      "Kecepatan tidak dapat ditentukan",
    ],
    answer: 3,
    explanation:
      "Jika debit tetap, luas penampang yang lebih kecil menyebabkan kecepatan fluida lebih besar agar Q = Av tetap.",
  },
  {
    question: "Sebuah pipa memiliki luas penampang 8 cm² dan kecepatan aliran 2 m/s. Berapakah debit alirannya?",
    options: ["0,0008 m³/s", "0,0016 m³/s", "0,0040 m³/s", "0,0080 m³/s", "0,0160 m³/s"],
    answer: 1,
    explanation:
      "Ubah 8 cm² menjadi 0,0008 m². Debit Q = Av = 0,0008 × 2 = 0,0016 m³/s.",
  },
  {
    question: "Jika luas penampang pipa diperkecil menjadi setengahnya, sedangkan debit tetap, maka kecepatan fluida akan ...",
    options: [
      "Menjadi setengah",
      "Tetap sama",
      "Menjadi dua kali lipat",
      "Menjadi empat kali lipat",
      "Menjadi nol",
    ],
    answer: 2,
    explanation:
      "Karena Q = Av tetap, jika A menjadi setengah, v harus menjadi dua kali agar hasil perkalian Av tetap.",
  },
  {
    question: "Satuan SI untuk debit aliran fluida adalah ...",
    options: ["m/s", "m²", "kg/m³", "m³/s", "N/m²"],
    answer: 3,
    explanation:
      "Debit adalah volume per satuan waktu sehingga satuan SI-nya meter kubik per sekon (m³/s).",
  },
  {
    question: "Air mengalir melalui pipa dengan luas penampang 4 cm² dan kecepatan 3 m/s. Jika luas penampang berikutnya 2 cm², berapakah kecepatan pada bagian tersebut?",
    options: ["1,5 m/s", "3 m/s", "4 m/s", "6 m/s", "8 m/s"],
    answer: 3,
    explanation:
      "Gunakan A₁v₁ = A₂v₂. Maka v₂ = (4 × 3) / 2 = 6 m/s.",
  },
  {
    question: "Contoh penerapan Asas Kontinuitas dalam kehidupan sehari-hari adalah ...",
    options: [
      "Es mencair ketika dipanaskan",
      "Air mengalir lebih cepat pada ujung selang yang dipersempit",
      "Benda terapung di permukaan air",
      "Logam memuai ketika dipanaskan",
      "Cahaya dipantulkan oleh cermin",
    ],
    answer: 1,
    explanation:
      "Ketika ujung selang dipersempit, luas penampang mengecil dan kecepatan air meningkat agar debit aliran tetap.",
  },
  {
    question: "Pada aliran fluida ideal yang tidak termampatkan, besaran yang tetap sepanjang pipa adalah ...",
    options: ["Luas penampang", "Kecepatan aliran", "Debit aliran", "Tekanan fluida", "Ketinggian pipa"],
    answer: 2,
    explanation:
      "Untuk aliran tunak fluida tak termampatkan, debit Q = Av bernilai sama di setiap penampang pipa.",
  },
  {
    question: "Air mengalir dengan debit 0,02 m³/s melalui pipa berluas penampang 0,01 m². Berapakah kecepatan aliran air?",
    options: ["0,2 m/s", "0,5 m/s", "1 m/s", "2 m/s", "4 m/s"],
    answer: 3,
    explanation:
      "Gunakan Q = Av, sehingga v = Q/A = 0,02/0,01 = 2 m/s.",
  },
];

export default function Posttest({ profile, onBack, onSaved, onNavigate }) {
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [existingScore, setExistingScore] = useState(null);

  const question = questions[currentQuestion];
  const answeredCount = Object.keys(answers).length;
  const nextStep = result?.score < 75 ? "Remedial" : "Pengayaan";

  useEffect(() => {
    let active = true;

    async function loadPreviousResult() {
      if (!profile?.id) {
        setLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from("assessment_results")
        .select("score")
        .eq("user_id", profile.id)
        .eq("assessment_type", "posttest")
        .limit(1);

      if (!active) return;
      if (fetchError) {
        setError("Gagal memeriksa riwayat Post-test: " + fetchError.message);
      } else if (data?.length) {
        setExistingScore(Number(data[0].score));
      }
      setLoading(false);
    }

    loadPreviousResult();
    return () => {
      active = false;
    };
  }, [profile?.id]);

  function selectAnswer(index) {
    // Satu soal hanya dapat dijawab sekali dalam satu percobaan.
    // Setelah dipilih, umpan balik langsung ditampilkan.
    if (answers[currentQuestion] !== undefined || saving) return;

    setAnswers((previous) => ({ ...previous, [currentQuestion]: index }));
    setError("");
  }

  function startNewAttempt() {
    // Reset hanya state pengerjaan di layar. Nilai lama di database
    // tetap tersimpan sampai percobaan baru berhasil dikumpulkan.
    setAnswers({});
    setCurrentQuestion(0);
    setResult(null);
    setError("");
    setExistingScore(null);
  }

  async function finishTest() {
    if (answeredCount !== questions.length) {
      setError("Silakan jawab semua soal sebelum menyelesaikan Post-test.");
      return;
    }
    if (!profile?.id) {
      setError("Identitas siswa tidak ditemukan. Silakan login kembali.");
      return;
    }

    setSaving(true);
    setError("");

    const correctCount = questions.filter(
      (item, index) => answers[index] === item.answer
    ).length;
    const score = correctCount * 10;

    // Memperbarui nilai post-test milik siswa jika sudah ada,
    // atau membuat baris baru jika ini percobaan pertama.
    const { error: saveError } = await supabase
      .from("assessment_results")
      .upsert(
        {
          user_id: profile.id,
          assessment_type: "posttest",
          score,
        },
        { onConflict: "user_id,assessment_type" }
      );

    if (saveError) {
      setError(
        "Nilai Post-test gagal disimpan: " +
          saveError.message +
          ". Pastikan tabel assessment_results memiliki UNIQUE(user_id, assessment_type)."
      );
      setSaving(false);
      return;
    }

    setResult({ score, correctCount, answers: { ...answers } });
    setExistingScore(score);
    await onSaved?.();
    setSaving(false);
  }

  function goToNextStage() {
    if (result?.score < 75) {
      onNavigate?.("Remedial");
    } else {
      onNavigate?.("Pengayaan");
    }
  }

  if (loading) {
    return <div className="rounded-2xl bg-white p-8 text-center text-slate-500">Memeriksa riwayat Post-test...</div>;
  }

  if (existingScore !== null && !result) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 size={52} className="mx-auto mb-4 text-green-600" />
        <h1 className="text-2xl font-bold text-slate-800">Post-test sudah dikerjakan</h1>
        <p className="mt-2 text-sm text-slate-500">Nilai Post-test yang tersimpan:</p>
        <div className="my-6 rounded-2xl bg-blue-50 p-7">
          <p className="text-sm font-medium text-blue-700">Skor Akhir</p>
          <p className="mt-2 text-5xl font-extrabold text-blue-800">{existingScore}</p>
          <p className="mt-2 text-xs text-blue-600">Dari 100 poin</p>
        </div>
        <p className="mb-5 text-sm text-slate-600">
          {existingScore < 75
            ? "Nilai kamu belum mencapai KKM 75. Silakan mengikuti Remedial."
            : "Nilai kamu sudah mencapai KKM 75. Kamu dapat melanjutkan ke Pengayaan."}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={onBack} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600">Kembali ke Dashboard</button>
          <button onClick={startNewAttempt} className="rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-white hover:bg-amber-600">
            Ulangi Post-test
          </button>
          <button onClick={() => onNavigate?.(existingScore < 75 ? "Remedial" : "Pengayaan")} className="flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white">
            Lanjut ke {existingScore < 75 ? "Remedial" : "Pengayaan"}<ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 p-7 text-white">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={32} />
            <div>
              <h1 className="text-2xl font-bold">Post-test Selesai!</h1>
              <p className="mt-1 text-sm text-blue-100">Hasil dan pembahasan jawaban Asas Kontinuitas.</p>
            </div>
          </div>
          <div className="mt-6 rounded-2xl bg-white/10 p-5">
            <p className="text-sm text-blue-100">Nilai Akhir</p>
            <p className="text-5xl font-extrabold">{result.score}<span className="ml-2 text-lg font-medium">/ 100</span></p>
            <p className="mt-2 text-sm text-blue-100">Benar {result.correctCount} dari 10 soal · Salah {10 - result.correctCount} soal</p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-800">Pembahasan Jawaban</h2>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${result.score < 75 ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"}`}>
              {result.score < 75 ? "Perlu Remedial" : "Lulus · Pengayaan tersedia"}
            </span>
          </div>
          <div className="space-y-4">
            {questions.map((item, index) => {
              const selected = result.answers[index];
              const isCorrect = selected === item.answer;
              return (
                <article key={index} className={`rounded-xl border p-4 ${isCorrect ? "border-green-200 bg-green-50/60" : "border-red-200 bg-red-50/60"}`}>
                  <div className="flex items-start gap-2">
                    {isCorrect ? <CheckCircle2 className="mt-0.5 shrink-0 text-green-600" size={19} /> : <XCircle className="mt-0.5 shrink-0 text-red-600" size={19} />}
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-800">{index + 1}. {item.question}</p>
                      <p className={`mt-2 text-sm ${isCorrect ? "text-green-800" : "text-red-800"}`}>
                        Jawaban kamu: {String.fromCharCode(65 + selected)}. {item.options[selected]}
                      </p>
                      {!isCorrect && (
                        <p className="mt-1 text-sm font-semibold text-green-800">
                          Jawaban benar: {String.fromCharCode(65 + item.answer)}. {item.options[item.answer]}
                        </p>
                      )}
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.explanation}</p>
                    </div>
                    <span className={`shrink-0 text-xs font-bold ${isCorrect ? "text-green-700" : "text-red-700"}`}>{isCorrect ? "Benar" : "Salah"}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <div className="flex flex-wrap justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <button onClick={onBack} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600">Kembali ke Dashboard</button>
          <div className="flex flex-wrap gap-3">
            <button onClick={startNewAttempt} className="rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-white hover:bg-amber-600">
              Ulangi Post-test
            </button>
            <button onClick={goToNextStage} className="flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">
              Lanjut ke {nextStep}<ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 p-7 text-white">
        <div className="flex items-center gap-3">
          <ClipboardCheck size={30} />
          <div>
            <h1 className="text-2xl font-bold">Post-test</h1>
            <p className="mt-1 text-sm text-blue-100">Evaluasi Pembelajaran · Asas Kontinuitas</p>
          </div>
        </div>
        <p className="mt-5 text-sm leading-relaxed text-blue-100">Jawablah 10 pertanyaan berikut. Setiap jawaban benar bernilai 10 poin. Setelah memilih jawaban, kamu langsung mendapatkan umpan balik dan pembahasan untuk soal tersebut.</p>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700">Soal {currentQuestion + 1} dari {questions.length}</span>
          <span className="flex items-center gap-2 text-xs text-slate-500"><Clock size={15} />{answeredCount} dari {questions.length} dijawab</span>
        </div>
        <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }} /></div>
        <h2 className="mb-6 text-lg font-bold leading-relaxed text-slate-800">{currentQuestion + 1}. {question.question}</h2>
        <div className="space-y-3">
          {question.options.map((option, index) => {
            const selected = answers[currentQuestion] === index;
            return (
              <button key={index} type="button" onClick={() => selectAnswer(index)} className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left text-sm transition ${selected ? "border-blue-600 bg-blue-50 text-blue-800" : "border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-slate-50"}`}>
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${selected ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-600"}`}>{String.fromCharCode(65 + index)}</span>
                <span className="pt-1">{option}</span>
              </button>
            );
          })}
        </div>

        {answers[currentQuestion] !== undefined && (
          <div className={`mt-5 rounded-2xl border p-4 ${
            answers[currentQuestion] === question.answer
              ? "border-green-200 bg-green-50"
              : "border-amber-200 bg-amber-50"
          }`}>
            <div className="flex items-center gap-2">
              {answers[currentQuestion] === question.answer ? (
                <CheckCircle2 size={20} className="text-green-600" />
              ) : (
                <XCircle size={20} className="text-amber-600" />
              )}
              <h3 className={`font-bold ${
                answers[currentQuestion] === question.answer
                  ? "text-green-800"
                  : "text-amber-800"
              }`}>
                {answers[currentQuestion] === question.answer
                  ? "Jawaban kamu benar!"
                  : "Jawaban kamu belum tepat."}
              </h3>
            </div>
            {answers[currentQuestion] !== question.answer && (
              <p className="mt-2 text-sm font-semibold text-slate-700">
                Jawaban yang benar: {String.fromCharCode(65 + question.answer)}. {question.options[question.answer]}
              </p>
            )}
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {question.explanation}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Umpan balik pembelajaran berdasarkan kunci jawaban dan pembahasan soal.
            </p>
          </div>
        )}

        {error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <button type="button" disabled={currentQuestion === 0 || saving} onClick={() => setCurrentQuestion((value) => value - 1)} className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 disabled:opacity-40"><ChevronLeft size={17} />Sebelumnya</button>
          {currentQuestion < questions.length - 1 ? (
            <button type="button" disabled={saving} onClick={() => setCurrentQuestion((value) => value + 1)} className="flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50">Selanjutnya<ChevronRight size={17} /></button>
          ) : (
            <button type="button" disabled={saving} onClick={finishTest} className="rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60">{saving ? "Menyimpan..." : "Selesaikan Tes"}</button>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-5">
        <p className="mb-3 text-sm font-bold text-slate-700">Navigasi Nomor Soal</p>
        <div className="flex flex-wrap gap-2">
          {questions.map((_, index) => (
            <button key={index} type="button" disabled={saving} onClick={() => setCurrentQuestion(index)} className={`h-10 w-10 rounded-lg text-xs font-bold ${currentQuestion === index ? "bg-blue-700 text-white" : answers[index] !== undefined ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-600"}`}>{index + 1}</button>
          ))}
        </div>
      </section>
    </div>
  );
}
