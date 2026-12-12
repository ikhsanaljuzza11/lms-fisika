import ZoomableImage from "./ZoomableImage";

import { useCallback, useEffect, useState } from "react";
import {
  MessageSquare,
  Send,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { supabase } from "../lib/supabase";

export default function DiscussionForumStudent({ profile }) {
  const [topics, setTopics] = useState([]);
  const [replies, setReplies] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [sendingTopic, setSendingTopic] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadDiscussion = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      // Mengambil topik Forum Diskusi yang aktif.
      const { data: topicData, error: topicError } =
        await supabase
          .from("discussion_topics")
          .select("*")
          .eq("category", "forum")
          .eq("is_active", true)
          .order("created_at", { ascending: false });

      if (topicError) throw topicError;

      const activeTopics = topicData || [];
      setTopics(activeTopics);

      if (activeTopics.length === 0) {
        setReplies([]);
        return;
      }

      // Mengambil jawaban siswa.
      const topicIds = activeTopics.map((topic) => topic.id);

      const { data: replyData, error: replyError } =
        await supabase
          .from("discussion_replies")
          .select("*")
          .in("topic_id", topicIds)
          .is("parent_id", null)
          .order("created_at", { ascending: true });

      if (replyError) throw replyError;

      const replyRows = replyData || [];
      const userIds = [
        ...new Set(replyRows.map((reply) => reply.user_id)),
      ];

      // Mengambil nama siswa.
      let profilesById = {};

      if (userIds.length > 0) {
        const { data: profileData, error: profileError } =
          await supabase
            .from("profiles")
            .select("id, display_name")
            .in("id", userIds);

        if (profileError) {
          console.error("Gagal mengambil nama siswa:", profileError.message);
        } else {
          profilesById = Object.fromEntries(
            (profileData || []).map((person) => [
              person.id,
              person.display_name,
            ])
          );
        }
      }

      setReplies(
        replyRows.map((reply) => ({
          ...reply,
          display_name:
            profilesById[reply.user_id] || "Peserta Didik",
        }))
      );
    } catch (err) {
      console.error("Gagal memuat forum:", err);
      setError("Forum gagal dimuat: " + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (profile?.id && profile?.role === "siswa") {
      loadDiscussion();
    } else {
      setLoading(false);
    }
  }, [profile?.id, profile?.role, loadDiscussion]);

  const handleSubmit = async (event, topicId) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const content = (drafts[topicId] || "").trim();

    if (!content) {
      setError("Tanggapan diskusi belum diisi.");
      return;
    }

    if (content.length < 10) {
      setError("Tulis tanggapan minimal 10 karakter.");
      return;
    }

    if (!profile?.id) {
      setError("Profil siswa tidak ditemukan. Silakan login kembali.");
      return;
    }

    setSendingTopic(topicId);

    try {
      // Menyimpan jawaban siswa.
      const { data: savedReply, error: insertError } =
        await supabase
          .from("discussion_replies")
          .insert({
            topic_id: topicId,
            user_id: profile.id,
            content,
            ai_status: "pending",
          })
          .select("id")
          .single();

      if (insertError) throw insertError;

      setDrafts((previous) => ({
        ...previous,
        [topicId]: "",
      }));

      setSuccess(
        "Tanggapan berhasil disimpan. Gemini sedang menganalisis jawaban kamu..."
      );

      // Memanggil fungsi Gemini khusus Forum Diskusi.
      const { data: aiData, error: aiError } =
        await supabase.functions.invoke("forum-ai-feedback", {
          body: {
            replyId: savedReply.id,
          },
        });

      if (aiError || !aiData?.success) {
        console.error(
          "Forum AI feedback error:",
          aiError || aiData?.error
        );

        setSuccess(
          "Tanggapan tetap tersimpan, tetapi umpan balik AI belum berhasil dibuat."
        );

        await loadDiscussion();
        return;
      }

      setSuccess(
        "Tanggapan berhasil dikirim! Umpan balik Gemini sudah tersedia."
      );

      await loadDiscussion();
    } catch (err) {
      console.error("Gagal mengirim tanggapan:", err);
      setError("Tanggapan gagal dikirim: " + err.message);
    } finally {
      setSendingTopic(null);
    }
  };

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
            <MessageSquare size={30} />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              Forum Diskusi
            </h2>
            <p className="mt-1 text-sm text-blue-100">
              Berbagi pendapat dan berdiskusi tentang konsep Asas Kontinuitas.
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-blue-50">
          Bacalah pertanyaan dari guru, sampaikan pendapat,
          berikan alasan berdasarkan konsep fisika, dan
          pelajari tanggapan dari teman-temanmu.
        </p>
      </section>

      {/* INFORMASI */}
      <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <div className="flex items-center gap-2">
          <Sparkles size={20} className="text-blue-700" />
          <h3 className="font-bold text-blue-900">
            Diskusi Interaktif dengan Gemini AI
          </h3>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-blue-800">
          Setiap tanggapan yang dikirim akan dianalisis oleh
          Gemini AI. Kamu akan mendapatkan umpan balik mengenai
          pemahaman konsep, ketepatan penjelasan, dan saran
          untuk memperbaiki jawaban.
        </p>
      </section>

      {/* PESAN */}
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

      {/* TOPIK */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-slate-800">
              Topik Diskusi dari Guru
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Pilih topik dan sampaikan pendapatmu.
            </p>
          </div>

          <button
            type="button"
            onClick={loadDiscussion}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Perbarui
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white p-10 text-center text-sm text-slate-500">
            Memuat topik diskusi...
          </div>
        ) : topics.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <MessageSquare
              size={40}
              className="mx-auto mb-3 text-slate-400"
            />
            <h3 className="font-bold text-slate-700">
              Belum Ada Topik Diskusi
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Guru belum memublikasikan topik Forum Diskusi.
              Silakan periksa kembali nanti.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {topics.map((topic) => {
              const topicReplies = replies.filter(
                (reply) => reply.topic_id === topic.id
              );

              return (
                <article
                  key={topic.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >

                  {/* ISI TOPIK */}
                  <div className="p-6">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                      Forum Diskusi
                    </span>

                    <h3 className="mt-3 text-lg font-bold text-slate-800">
                      {topic.title}
                    </h3>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                      {topic.description}
                    </p>

                    {topic.image_url && (
                      <div className="mt-4">
                        <ZoomableImage
                          src={topic.image_url}
                          alt="Gambar topik diskusi"
                          className="max-h-80 rounded-xl border border-slate-200 object-contain"
                        />
                      </div>
                    )}
                  </div>

                  {/* FORM TANGGAPAN */}
                  <div className="border-t border-slate-100 bg-slate-50 p-6">
                    <h4 className="mb-3 font-bold text-slate-800">
                      Sampaikan Pendapatmu
                    </h4>

                    <form
                      onSubmit={(event) =>
                        handleSubmit(event, topic.id)
                      }
                    >
                      <textarea
                        value={drafts[topic.id] || ""}
                        onChange={(event) => {
                          const value = event.target.value;

                          setDrafts((previous) => ({
                            ...previous,
                            [topic.id]: value,
                          }));
                        }}
                        placeholder="Tuliskan pendapat, alasan, dan penjelasanmu berdasarkan konsep Asas Kontinuitas..."
                        rows={5}
                        maxLength={10000}
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-slate-400">
                          {(drafts[topic.id] || "").length}/10000 karakter
                        </span>

                        <button
                          type="submit"
                          disabled={sendingTopic === topic.id}
                          className="flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Send size={16} />
                          {sendingTopic === topic.id
                            ? "Mengirim..."
                            : "Kirim Tanggapan"}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* TANGGAPAN SISWA */}
                  <div className="border-t border-slate-100 p-6">
                    <div className="mb-4 flex items-center gap-2">
                      <MessageSquare
                        size={19}
                        className="text-blue-700"
                      />
                      <h4 className="font-bold text-slate-800">
                        Tanggapan Peserta Didik ({topicReplies.length})
                      </h4>
                    </div>

                    {topicReplies.length === 0 ? (
                      <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                        Belum ada tanggapan. Jadilah siswa pertama
                        yang menyampaikan pendapat.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {topicReplies.map((reply) => (
                          <div
                            key={reply.id}
                            className="rounded-xl border border-slate-200 p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="font-semibold text-slate-800">
                                {reply.display_name}
                              </p>

                              <span className="text-xs text-slate-400">
                                {new Intl.DateTimeFormat("id-ID", {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                }).format(new Date(reply.created_at))}
                              </span>
                            </div>

                            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                              {reply.content}
                            </p>

                            <div className="mt-4 rounded-lg bg-blue-50 p-3">
                              <div className="flex items-center gap-2">
                                <Sparkles
                                  size={15}
                                  className="text-blue-700"
                                />
                                <p className="text-xs font-semibold text-blue-800">
                                  Umpan Balik Gemini AI
                                </p>
                              </div>

                              {reply.ai_status === "completed" &&
                              reply.ai_feedback ? (
                                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-blue-900">
                                  {reply.ai_feedback}
                                </p>
                              ) : reply.ai_status === "failed" ? (
                                <p className="mt-2 text-xs text-red-700">
                                  Umpan balik AI belum berhasil diproses.
                                </p>
                              ) : reply.ai_status === "processing" ? (
                                <p className="mt-2 text-xs text-blue-700">
                                  Gemini sedang menganalisis tanggapan.
                                </p>
                              ) : (
                                <p className="mt-2 text-xs text-blue-700">
                                  Tanggapan tersimpan dan menunggu analisis AI.
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
