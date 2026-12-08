
import { useCallback, useEffect, useState } from "react";
import {
  MessageCircle,
  Send,
  Sparkles,
  RefreshCw,
  Clock,
  Bot,
  User,
  AlertCircle,
} from "lucide-react";
import { supabase } from "../lib/supabase";

export default function StudentQnA({ profile }) {
  const [question, setQuestion] = useState("");
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Mengambil riwayat pertanyaan siswa.
  const loadQuestions = useCallback(async () => {
    if (!profile?.id) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { data, error: fetchError } = await supabase
        .from("student_questions")
        .select(
          "id, question, ai_answer, ai_status, created_at"
        )
        .eq("user_id", profile.id)
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      setQuestions(data || []);
    } catch (err) {
      console.error("Gagal memuat Tanya Jawab:", err);
      setError("Gagal memuat riwayat pertanyaan: " + err.message);
    } finally {
      setLoading(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    if (profile?.role === "siswa") {
      loadQuestions();
    } else {
      setLoading(false);
    }
  }, [profile?.id, profile?.role, loadQuestions]);

  // Meminta Gemini menjawab pertanyaan.
  const requestAIAnswer = async (questionId) => {
    setProcessingId(questionId);
    setError("");
    setNotice("");

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke(
          "student-qna-ai",
          {
            body: {
              questionId,
            },
          }
        );

      if (functionError) throw functionError;

      if (!data?.success) {
        throw new Error(
          data?.error || "Gemini belum berhasil menjawab."
        );
      }

      setNotice("Gemini berhasil menjawab pertanyaan kamu.");
    } catch (err) {
      console.error("Gemini Tanya Jawab error:", err);
      setError(
        "Pertanyaan tersimpan, tetapi AI belum berhasil menjawab. Kamu dapat mencoba kembali."
      );
    } finally {
      setProcessingId(null);
      await loadQuestions();
    }
  };

  // Mengirim pertanyaan baru.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setNotice("");

    const cleanQuestion = question.trim();

    if (cleanQuestion.length < 5) {
      setError("Pertanyaan minimal 5 karakter.");
      return;
    }

    if (cleanQuestion.length > 5000) {
      setError("Pertanyaan maksimal 5.000 karakter.");
      return;
    }

    if (!profile?.id || profile?.role !== "siswa") {
      setError("Profil siswa tidak ditemukan. Silakan login kembali.");
      return;
    }

    setSending(true);

    try {
      // Menyimpan pertanyaan ke Supabase.
      const { data: savedQuestion, error: insertError } =
        await supabase
          .from("student_questions")
          .insert({
            user_id: profile.id,
            question: cleanQuestion,
            ai_status: "pending",
          })
          .select("id")
          .single();

      if (insertError) throw insertError;

      setQuestion("");

      await loadQuestions();

      // Mengirim ID pertanyaan ke Edge Function Gemini.
      await requestAIAnswer(savedQuestion.id);
    } catch (err) {
      console.error("Gagal mengirim pertanyaan:", err);
      setError("Pertanyaan gagal dikirim: " + err.message);
    } finally {
      setSending(false);
    }
  };

  // Format tanggal.
  const formatDate = (date) => {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(date));
  };

  // Hanya akun siswa yang dapat membuka halaman.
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
      <section className="rounded-2xl bg-gradient-to-r from-blue-900 to-blue-600 p-6 text-white">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/20 p-3">
            <MessageCircle size={30} />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Tanya Jawab Fisika
            </h2>
            <p className="mt-1 text-sm text-blue-100">
              Ruang konsultasi belajar bersama Gemini AI.
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-blue-50">
          Tanyakan materi yang belum kamu pahami.
          Gemini AI akan membantu menjelaskan konsep,
          rumus, perhitungan, dan contoh soal Fisika
          dengan bahasa yang mudah dipahami.
        </p>
      </section>

      {/* FORM PERTANYAAN */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <MessageCircle size={22} />
          </div>

          <div>
            <h3 className="font-bold text-slate-800">
              Apa yang Belum Kamu Pahami?
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Tuliskan pertanyaanmu di bawah ini.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Contoh: Mengapa kecepatan air meningkat ketika luas penampang pipa semakin kecil?"
            rows={5}
            maxLength={5000}
            required
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              {question.length}/5000 karakter
            </span>

            <button
              type="submit"
              disabled={sending || processingId !== null}
              className="flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={16} />
              {sending || processingId
                ? "Memproses..."
                : "Kirim Pertanyaan"}
            </button>
          </div>
        </form>
      </section>

      {/* PESAN */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {notice}
        </div>
      )}

      {/* RIWAYAT PERTANYAAN */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-slate-800">
              Riwayat Tanya Jawab
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Daftar pertanyaan dan jawaban yang pernah kamu kirim.
            </p>
          </div>

          <button
            type="button"
            onClick={loadQuestions}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Perbarui
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
            Memuat riwayat pertanyaan...
          </div>
        ) : questions.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
            <MessageCircle
              size={42}
              className="mx-auto mb-3 text-slate-300"
            />
            <h4 className="font-bold text-slate-700">
              Belum Ada Pertanyaan
            </h4>
            <p className="mt-2 text-sm text-slate-500">
              Pertanyaan yang kamu kirim akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {questions.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >

                {/* PERTANYAAN SISWA */}
                <div className="p-5 md:p-6">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="rounded-full bg-blue-50 p-2 text-blue-700">
                        <User size={17} />
                      </div>
                      <span className="text-sm font-bold text-slate-800">
                        Pertanyaan Kamu
                      </span>
                    </div>

                    <span className="flex items-center gap-1 text-xs text-slate-400">
                      <Clock size={13} />
                      {formatDate(item.created_at)}
                    </span>
                  </div>

                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                    {item.question}
                  </p>
                </div>

                {/* JAWABAN AI */}
                <div className="border-t border-slate-100 bg-blue-50/60 p-5 md:p-6">
                  <div className="mb-3 flex items-center gap-2">
                    <div className="rounded-full bg-blue-100 p-2 text-blue-700">
                      <Bot size={19} />
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-blue-900">
                        Jawaban Gemini AI
                      </h4>
                      <p className="text-[11px] text-blue-600">
                        Asisten Pembelajaran Fisika
                      </p>
                    </div>

                    <div className="ml-auto">
                      {item.ai_status === "completed" ? (
                        <span className="rounded-full bg-green-100 px-3 py-1 text-[10px] font-semibold text-green-700">
                          Terjawab
                        </span>
                      ) : item.ai_status === "failed" ? (
                        <span className="rounded-full bg-red-100 px-3 py-1 text-[10px] font-semibold text-red-700">
                          Gagal
                        </span>
                      ) : item.ai_status === "processing" ? (
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-[10px] font-semibold text-blue-700">
                          Memproses
                        </span>
                      ) : (
                        <span className="rounded-full bg-orange-100 px-3 py-1 text-[10px] font-semibold text-orange-700">
                          Menunggu
                        </span>
                      )}
                    </div>
                  </div>

                  {item.ai_status === "completed" && item.ai_answer ? (
                    <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                      {item.ai_answer}
                    </div>
                  ) : item.ai_status === "failed" ||
                    item.ai_status === "pending" ? (
                    <div>
                      <p className="text-sm text-slate-500">
                        Jawaban AI belum tersedia.
                      </p>

                      <button
                        type="button"
                        onClick={() => requestAIAnswer(item.id)}
                        disabled={processingId !== null}
                        className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                      >
                        Coba Proses Kembali
                      </button>
                    </div>
                  ) : (
                    <p className="text-sm text-blue-700">
                      Gemini sedang menyusun jawaban untuk pertanyaanmu...
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* INFORMASI */}
      <div className="rounded-xl border border-blue-100 bg-white p-4">
        <div className="flex items-center gap-2 text-blue-800">
          <Sparkles size={17} />
          <span className="text-sm font-semibold">
            Tips Belajar
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          Tuliskan pertanyaan secara jelas dan sertakan angka,
          rumus, atau bagian soal yang membingungkan agar
          Gemini dapat memberikan penjelasan yang lebih tepat.
        </p>
      </div>
    </div>
  );
}
