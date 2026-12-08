
import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Network,
  Target,
  ClipboardCheck,
  ListChecks,
  Workflow,
  GraduationCap,
  Lightbulb,
  ChevronRight,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { supabase } from "../lib/supabase";

const sections = [
  { id: "identitas", title: "Identitas Materi", icon: BookOpen },
  { id: "concept_map", title: "Peta Konsep", icon: Network },
  { id: "learning_outcomes", title: "Capaian Pembelajaran", icon: Target },
  { id: "learning_objectives", title: "Tujuan Pembelajaran", icon: ListChecks },
  { id: "kktp", title: "KKTP", icon: ClipboardCheck },
  { id: "learning_syntax", title: "Sintaks Pembelajaran", icon: Workflow },
  { id: "learning_model", title: "Model Pembelajaran", icon: GraduationCap },
  { id: "learning_method", title: "Metode Pembelajaran", icon: Lightbulb },
];

export default function LearningActivity() {
  const [activeSection, setActiveSection] = useState("identitas");
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Mengambil data terbaru yang disimpan guru.
  const loadActivity = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: fetchError } = await supabase
        .from("learning_activities")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(1);

      if (fetchError) throw fetchError;

      setActivity(data?.[0] || null);
    } catch (err) {
      console.error("Gagal memuat perencanaan pembelajaran:", err);
      setError(
        "Perencanaan pembelajaran gagal dimuat: " + err.message
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  // Menampilkan gambar yang diunggah guru.
  function renderImages(field) {
    const images = activity?.images?.[field] || [];

    if (images.length === 0) return null;

    return (
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {images.map((image, index) => (
          <figure
            key={image.path || image.url || index}
            className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
          >
            <img
              src={image.url}
              alt={image.name || "Gambar pembelajaran"}
              className="max-h-80 w-full object-contain"
              loading="lazy"
            />
            {image.name && (
              <figcaption className="border-t bg-white p-3 text-xs text-slate-500">
                {image.name}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    );
  }

  function renderContent() {
    if (activeSection === "identitas") {
      return (
        <>
          <h2 className="text-xl font-bold text-slate-800">
            Identitas Materi
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-600">
            Materi pembelajaran yang digunakan dalam LMS ini
            adalah Asas Kontinuitas pada fluida dinamis.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              ["Mata Pelajaran", "Fisika"],
              ["Materi", "Asas Kontinuitas"],
              ["Jenjang", "SMA/MA"],
              ["Pokok Bahasan", "Fluida Dinamis"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl bg-slate-50 p-4"
              >
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-2 font-semibold text-slate-800">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </>
      );
    }

    const current = sections.find(
      (section) => section.id === activeSection
    );

    if (!current) return null;

    const text = activity?.[current.id] || "";
    const images = activity?.images?.[current.id] || [];

    return (
      <>
        <h2 className="text-xl font-bold text-slate-800">
          {current.title}
        </h2>

        {text.trim() ? (
          <div className="mt-5 whitespace-pre-wrap text-sm leading-8 text-slate-700">
            {text}
          </div>
        ) : (
          <div className="mt-5 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
            Guru belum mengisi bagian {current.title}.
          </div>
        )}

        {renderImages(current.id)}
      </>
    );
  }

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center text-slate-500">
        Memuat Perencanaan Pembelajaran terbaru...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-6">
        <div className="flex items-start gap-2 text-sm text-red-700">
          <AlertCircle size={20} className="shrink-0" />
          {error}
        </div>

        <button
          onClick={loadActivity}
          className="mt-4 flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
        >
          <RefreshCw size={16} />
          Coba Lagi
        </button>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <BookOpen
          size={42}
          className="mx-auto mb-3 text-slate-300"
        />
        <h2 className="font-bold text-slate-800">
          Perencanaan Belum Tersedia
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Guru belum menyimpan Perencanaan Pembelajaran.
        </p>
        <button
          onClick={loadActivity}
          className="mt-5 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Periksa Kembali
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 p-7 text-white">
        <h1 className="text-2xl font-bold">
          Perencanaan Pembelajaran
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-blue-100">
          Pelajari perencanaan pembelajaran Fisika pada materi
          Asas Kontinuitas.
        </p>
      </section>

      {/* KONTEN */}
      <div className="grid items-start gap-5 lg:grid-cols-3">

        {/* DAFTAR BAGIAN */}
        <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between px-2">
            <h2 className="text-sm font-bold text-slate-800">
              Daftar Perencanaan
            </h2>

            <button
              type="button"
              onClick={loadActivity}
              disabled={loading}
              title="Muat ulang data terbaru"
              className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-700"
            >
              <RefreshCw size={16} />
            </button>
          </div>

          <div className="space-y-1">
            {sections.map((section) => {
              const Icon = section.icon;
              const active = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-3 text-left text-sm transition ${
                    active
                      ? "bg-blue-700 font-semibold text-white"
                      : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={18} />
                    {section.title}
                  </span>

                  <ChevronRight size={16} />
                </button>
              );
            })}
          </div>
        </section>

        {/* ISI PERENCANAAN */}
        <section className="min-h-[400px] rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-2">
          {renderContent()}

          {activity.updated_at && (
            <p className="mt-8 border-t border-slate-100 pt-4 text-right text-xs text-slate-400">
              Diperbarui guru:{" "}
              {new Date(activity.updated_at).toLocaleString("id-ID")}
            </p>
          )}
        </section>

      </div>
    </div>
  );
}
