
import { useState } from "react";
import { supabase } from "../lib/supabase";
import {
  ClipboardCheck,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
} from "lucide-react";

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
  },
  {
    question: "Persamaan kontinuitas untuk fluida ideal yang mengalir dalam pipa adalah ...",
    options: [
      "P = F/A",
      "F = m × a",
      "A₁v₁ = A₂v₂",
      "W = m × g",
      "P = ρgh",
    ],
    answer: 2,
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
  },
  {
    question: "Sebuah pipa memiliki luas penampang 8 cm² dan kecepatan aliran 2 m/s. Berapakah debit alirannya?",
    options: [
      "0,0008 m³/s",
      "0,0016 m³/s",
      "0,0040 m³/s",
      "0,0080 m³/s",
      "0,0160 m³/s",
    ],
    answer: 1,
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
  },
  {
    question: "Satuan SI untuk debit aliran fluida adalah ...",
    options: [
      "m/s",
      "m²",
      "kg/m³",
      "m³/s",
      "N/m²",
    ],
    answer: 3,
  },
  {
    question: "Air mengalir melalui pipa dengan luas penampang 4 cm² dan kecepatan 3 m/s. Jika luas penampang berikutnya 2 cm², berapakah kecepatan pada bagian tersebut?",
    options: [
      "1,5 m/s",
      "3 m/s",
      "4 m/s",
      "6 m/s",
      "8 m/s",
    ],
    answer: 3,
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
  },
  {
    question: "Pada aliran fluida ideal yang tidak termampatkan, besaran yang tetap sepanjang pipa adalah ...",
    options: [
      "Luas penampang",
      "Kecepatan aliran",
      "Debit aliran",
      "Tekanan fluida",
      "Ketinggian pipa",
    ],
    answer: 2,
  },
  {
    question: "Air mengalir dengan debit 0,02 m³/s melalui pipa berluas penampang 0,01 m². Berapakah kecepatan aliran air?",
    options: [
      "0,2 m/s",
      "0,5 m/s",
      "1 m/s",
      "2 m/s",
      "4 m/s",
    ],
    answer: 3,
  },
];

export default function Pretest({ profile, onBack, onSaved }) {
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [finalScore, setFinalScore] = useState(null);
  const [alreadyDone, setAlreadyDone] = useState(false);

  const question = questions[currentQuestion];
  const answeredCount = Object.keys(answers).length;

  function selectAnswer(index) {
    setAnswers((previous) => ({
      ...previous,
      [currentQuestion]: index,
    }));
    setError("");
  }

  async function finishTest() {
    if (answeredCount !== questions.length) {
      setError("Silakan jawab semua soal sebelum menyelesaikan tes.");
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

    try {
      const { error: saveError } = await supabase
        .from("assessment_results")
        .insert({
          user_id: profile.id,
          assessment_type: "pretest",
          score: score,
        });

      if (saveError) {
        if (saveError.code === "23505") {
          setError(
            "Pre-test sudah pernah dikerjakan. Silakan hubungi guru jika membutuhkan pengulangan."
          );
        } else {
          setError("Nilai gagal disimpan: " + saveError.message);
        }

        setSaving(false);
        return;
      }

      // Tampilkan skor setelah berhasil disimpan
      setFinalScore(score);
      setAlreadyDone(true);
    } catch (err) {
      setError("Terjadi kesalahan saat menyimpan nilai.");
    }

    setSaving(false);
  }

  function returnToDashboard() {
    if (onSaved) onSaved();
    if (onBack) onBack();
  }

  // HALAMAN HASIL AKHIR
  if (alreadyDone) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm">
        <CheckCircle2
          size={55}
          className="mx-auto mb-4 text-green-600"
        />

        <h1 className="text-2xl font-bold text-slate-800">
          Pre-test Selesai!
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Kamu telah menyelesaikan Pre-test Asas Kontinuitas.
        </p>

        <div className="my-8 rounded-2xl bg-blue-50 p-7">
          <p className="text-sm font-medium text-blue-700">
            Skor Akhir Kamu
          </p>

          <h2 className="mt-2 text-5xl font-extrabold text-blue-800">
            {finalScore}
          </h2>

          <p className="mt-2 text-xs text-blue-600">
            Dari 100 poin
          </p>
        </div>

        <p className="mb-6 text-sm text-slate-500">
          Nilai Pre-test berhasil disimpan.
        </p>

        <button
          onClick={returnToDashboard}
          className="rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800"
        >
          Kembali ke Dashboard
        </button>
      </div>
    );
  }

  // HALAMAN PENGERJAAN SOAL
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 p-7 text-white">
        <div className="flex items-center gap-3">
          <ClipboardCheck size={30} />

          <div>
            <h1 className="text-2xl font-bold">
              Pre-test
            </h1>
            <p className="mt-1 text-sm text-blue-100">
              Asas Kontinuitas
            </p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-blue-100">
          Jawablah seluruh pertanyaan berikut sesuai pemahaman awal
          kamu. Skor akhir akan ditampilkan setelah semua soal selesai
          dikerjakan.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700">
            Soal {currentQuestion + 1} dari {questions.length}
          </span>

          <span className="flex items-center gap-2 text-xs text-slate-500">
            <Clock size={15} />
            {answeredCount} dari {questions.length} dijawab
          </span>
        </div>

        <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all"
            style={{
              width: `${((currentQuestion + 1) / questions.length) * 100}%`,
            }}
          />
        </div>

        <h2 className="mb-6 text-lg font-bold leading-relaxed text-slate-800">
          {currentQuestion + 1}. {question.question}
        </h2>

        <div className="space-y-3">
          {question.options.map((option, index) => {
            const selected = answers[currentQuestion] === index;

            return (
              <button
                key={index}
                type="button"
                onClick={() => selectAnswer(index)}
                className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left text-sm transition ${
                  selected
                    ? "border-blue-600 bg-blue-50 text-blue-800"
                    : "border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                    selected
                      ? "bg-blue-700 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {String.fromCharCode(65 + index)}
                </span>

                <span className="pt-1">{option}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={currentQuestion === 0 || saving}
            onClick={() => {
              setError("");
              setCurrentQuestion((value) => value - 1);
            }}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 disabled:opacity-40"
          >
            <ChevronLeft size={17} />
            Sebelumnya
          </button>

          {currentQuestion < questions.length - 1 ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setError("");
                setCurrentQuestion((value) => value + 1);
              }}
              className="flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              Selanjutnya
              <ChevronRight size={17} />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={finishTest}
              className="rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : "Selesaikan Tes"}
            </button>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-100 bg-white p-5">
        <p className="mb-3 text-sm font-bold text-slate-700">
          Navigasi Nomor Soal
        </p>

        <div className="flex flex-wrap gap-2">
          {questions.map((_, index) => (
            <button
              key={index}
              type="button"
              disabled={saving}
              onClick={() => {
                setError("");
                setCurrentQuestion(index);
              }}
              className={`h-10 w-10 rounded-lg text-xs font-bold ${
                currentQuestion === index
                  ? "bg-blue-700 text-white"
                  : answers[index] !== undefined
                    ? "bg-blue-100 text-blue-800"
                    : "bg-slate-100 text-slate-600"
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
