
import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Target,
  FlaskConical,
  ListChecks,
  RefreshCw,
  AlertCircle,
  ClipboardCheck,
} from "lucide-react";
import { supabase } from "../lib/supabase";

export default function PracticalGuideStudent() {
  const [guide, setGuide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadGuide = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error: fetchError } = await supabase
        .from("practical_guides")
        .select("title, objectives, tools_materials, steps, updated_at")
        .eq("slug", "asas-kontinuitas")
        .maybeSingle();

      if (fetchError) throw fetchError;

      setGuide(data);
    } catch (err) {
      console.error("Gagal memuat panduan praktikum:", err);
      setError("Panduan gagal dimuat: " + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGuide();
  }, [loadGuide]);

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center text-slate-500">
        Memuat panduan praktikum dari guru...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 text-sm text-red-700">
          <AlertCircle size={19} />
          {error}
        </div>
        <button
          onClick={loadGuide}
          className="mt-4 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  if (!guide) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <BookOpen size={42} className="mx-auto mb-3 text-slate-300" />
        <h2 className="font-bold text-slate-800">
          Panduan Praktikum Belum Tersedia
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Guru belum menyimpan panduan praktikum.
        </p>
        <button
          onClick={loadGuide}
          className="mt-4 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Periksa Kembali
        </button>
      </div>
    );
  }

  const sections = [
    {
      title: "Tujuan Praktikum",
      icon: Target,
      items: guide.objectives,
      empty: "Tujuan praktikum belum diisi.",
    },
    {
      title: "Perangkat dan Media Simulasi",
      icon: FlaskConical,
      items: guide.tools_materials,
      empty: "Perangkat dan media belum diisi.",
    },
    {
      title: "Langkah-Langkah Praktikum",
      icon: ListChecks,
      items: guide.steps,
      empty: "Langkah praktikum belum diisi.",
    },
  ];

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 p-6 text-white md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/20 p-3">
              <BookOpen size={30} />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wider text-blue-100">
                RUANG EKSPERIMEN
              </p>
              <h1 className="mt-1 text-2xl font-bold">
                Panduan Praktikum
              </h1>
            </div>
          </div>

          <button
            onClick={loadGuide}
            className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold hover:bg-white/25"
          >
            <RefreshCw size={16} />
            Perbarui
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-blue-50">
          Pelajari tujuan, perangkat, dan prosedur eksperimen
          sebelum melaksanakan praktikum Asas Kontinuitas.
        </p>
      </section>

      {/* JUDUL PRAKTIKUM */}
      <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <ClipboardCheck size={24} />
          </div>
          <div>
            <p className="text-xs text-slate-500">Judul Kegiatan</p>
            <h2 className="text-lg font-bold text-slate-800">
              {guide.title}
            </h2>
          </div>
        </div>
      </section>

      {/* ISI PANDUAN */}
      {sections.map((section, index) => {
        const Icon = section.icon;
        const items = Array.isArray(section.items)
          ? section.items.filter((item) => item?.trim())
          : [];

        return (
          <section
            key={section.title}
            className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <Icon size={22} />
              </div>
              <h2 className="text-lg font-bold text-slate-800">
                {index + 1}. {section.title}
              </h2>
            </div>

            {items.length > 0 ? (
              <ol className="space-y-3">
                {items.map((item, itemIndex) => (
                  <li
                    key={itemIndex}
                    className="flex gap-3 rounded-xl bg-slate-50 p-4"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                      {itemIndex + 1}
                    </span>
                    <p className="whitespace-pre-wrap pt-1 text-sm leading-relaxed text-slate-700">
                      {item}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                {section.empty}
              </p>
            )}
          </section>
        );
      })}

      {guide.updated_at && (
        <p className="text-right text-xs text-slate-400">
          Pembaruan terakhir guru:{" "}
          {new Date(guide.updated_at).toLocaleString("id-ID")}
        </p>
      )}
    </div>
  );
}
