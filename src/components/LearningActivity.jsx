
import { useState } from "react";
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
} from "lucide-react";

const sections = [
  { id: "identitas", title: "Identitas Materi", icon: BookOpen },
  { id: "peta", title: "Peta Konsep", icon: Network },
  { id: "cp", title: "Capaian Pembelajaran", icon: Target },
  { id: "tp", title: "Tujuan Pembelajaran", icon: ListChecks },
  { id: "kktp", title: "KKTP", icon: ClipboardCheck },
  { id: "sintaks", title: "Sintaks Pembelajaran", icon: Workflow },
  { id: "model", title: "Model Pembelajaran", icon: GraduationCap },
  { id: "metode", title: "Metode Pembelajaran", icon: Lightbulb },
];

export default function LearningActivity() {
  const [activeSection, setActiveSection] = useState("identitas");

  function renderContent() {
    switch (activeSection) {
      case "identitas":
        return (
          <>
            <h2 className="text-xl font-bold">Identitas Materi</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Materi pembelajaran yang digunakan dalam LMS ini adalah Asas
              Kontinuitas pada fluida dinamis.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                ["Mata Pelajaran", "Fisika"],
                ["Materi", "Asas Kontinuitas"],
                ["Jenjang", "SMA/MA"],
                ["Topik", "Fluida Dinamis"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-2 font-semibold text-slate-800">{value}</p>
                </div>
              ))}
            </div>
          </>
        );

      case "peta":
        return (
          <>
            <h2 className="text-xl font-bold">Peta Konsep</h2>
            <div className="mt-6 flex flex-col items-center gap-3 text-center">
              <div className="rounded-xl bg-blue-700 px-8 py-4 font-bold text-white">
                Asas Kontinuitas
              </div>
              <div className="h-7 border-l-2 border-blue-300" />
              <div className="grid w-full gap-3 sm:grid-cols-3">
                {[
                  "Debit Aliran",
                  "Luas Penampang",
                  "Kecepatan Fluida",
                ].map((item) => (
                  <div key={item} className="rounded-xl border border-blue-200 bg-blue-50 p-4 font-semibold text-blue-800">
                    {item}
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl bg-slate-100 p-5">
                <p className="font-bold text-slate-800">Persamaan Kontinuitas</p>
                <p className="mt-2 text-xl font-bold text-blue-700">
                  A₁v₁ = A₂v₂
                </p>
              </div>
            </div>
          </>
        );

      case "cp":
        return (
          <>
            <h2 className="text-xl font-bold">Capaian Pembelajaran</h2>
            <p className="mt-4 leading-7 text-slate-600">
              Peserta didik mampu menerapkan konsep fluida dinamis,
              menganalisis hubungan antara luas penampang dan kecepatan
              aliran fluida, serta menggunakan prinsip kontinuitas untuk
              menjelaskan fenomena dalam kehidupan sehari-hari.
            </p>
            <p className="mt-4 text-xs text-slate-400">
              Catatan: Rumusan CP ini merupakan draf dan perlu disesuaikan
              dengan dokumen kurikulum yang digunakan sekolah.
            </p>
          </>
        );

      case "tp":
        return (
          <>
            <h2 className="text-xl font-bold">Tujuan Pembelajaran</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 leading-7 text-slate-600">
              <li>Menjelaskan pengertian Asas Kontinuitas.</li>
              <li>Menjelaskan hubungan luas penampang dengan kecepatan aliran fluida.</li>
              <li>Menggunakan persamaan kontinuitas untuk menyelesaikan permasalahan fisika.</li>
              <li>Menganalisis penerapan Asas Kontinuitas dalam kehidupan sehari-hari.</li>
            </ol>
          </>
        );

      case "kktp":
        return (
          <>
            <h2 className="text-xl font-bold">Kriteria Ketercapaian Tujuan Pembelajaran</h2>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="p-3">Aspek</th>
                    <th className="p-3">Kriteria</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Pemahaman konsep", "Menjelaskan prinsip kontinuitas."],
                    ["Analisis", "Menganalisis hubungan luas penampang dan kecepatan."],
                    ["Perhitungan", "Menggunakan persamaan A₁v₁ = A₂v₂."],
                    ["Penerapan", "Memberikan contoh penerapan dalam kehidupan."],
                  ].map(([aspect, criteria]) => (
                    <tr key={aspect} className="border-b border-slate-100">
                      <td className="p-3 font-semibold">{aspect}</td>
                      <td className="p-3 text-slate-600">{criteria}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        );

      case "sintaks":
        return (
          <>
            <h2 className="text-xl font-bold">Sintaks Pembelajaran</h2>
            <p className="mt-3 text-sm text-slate-500">
              Tahapan kegiatan pembelajaran.
            </p>
            <ol className="mt-5 space-y-4">
              {[
                "Orientasi peserta didik terhadap masalah",
                "Mengorganisasikan peserta didik untuk belajar",
                "Membimbing penyelidikan individu maupun kelompok",
                "Mengembangkan dan menyajikan hasil karya",
                "Menganalisis dan mengevaluasi proses pemecahan masalah",
              ].map((item, index) => (
                <li key={item} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                    {index + 1}
                  </span>
                  <p className="pt-1 text-sm text-slate-700">{item}</p>
                </li>
              ))}
            </ol>
          </>
        );

      case "model":
        return (
          <>
            <h2 className="text-xl font-bold">Model Pembelajaran</h2>
            <div className="mt-5 rounded-xl bg-blue-50 p-5">
              <p className="font-bold text-blue-800">
                Problem Based Learning (PBL)
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Model pembelajaran berbasis masalah yang mengajak peserta
                didik mengamati fenomena, mengidentifikasi permasalahan,
                melakukan penyelidikan, dan menyusun kesimpulan berdasarkan
                konsep Asas Kontinuitas.
              </p>
            </div>
          </>
        );

      case "metode":
        return (
          <>
            <h2 className="text-xl font-bold">Metode Pembelajaran</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                "Diskusi kelompok",
                "Tanya jawab",
                "Eksperimen atau praktikum",
                "Demonstrasi",
                "Pemecahan masalah",
                "Presentasi hasil",
              ].map((item) => (
                <div key={item} className="rounded-xl border border-slate-200 p-4 text-sm font-medium text-slate-700">
                  {item}
                </div>
              ))}
            </div>
          </>
        );

      default:
        return null;
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 to-blue-600 p-7 text-white">
        <h1 className="text-2xl font-bold">Aktivitas Belajar</h1>
        <p className="mt-2 text-sm text-blue-100">
          Pelajari identitas materi, tujuan, dan perencanaan pembelajaran
          Asas Kontinuitas.
        </p>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <h2 className="mb-3 px-2 text-sm font-bold text-slate-800">
            Daftar Aktivitas
          </h2>
          <div className="space-y-1">
            {sections.map((section) => {
              const Icon = section.icon;
              const active = activeSection === section.id;

              return (
                <button
                  key={section.id}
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

        <section className="min-h-[400px] rounded-2xl border border-slate-100 bg-white p-6 shadow-sm lg:col-span-2">
          {renderContent()}
        </section>
      </div>
    </div>
  );
}