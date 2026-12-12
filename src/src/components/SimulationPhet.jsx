
import {
  FlaskConical,
  ExternalLink,
  Monitor,
  BookOpen,
  ArrowUpRight,
} from "lucide-react";

export default function SimulationPhet() {
  const simulationUrl =
    "https://phet.colorado.edu/sims/html/fluid-pressure-and-flow/latest/fluid-pressure-and-flow_all.html?locale=id";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-sky-100 to-blue-50 p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3 text-white">
            <FlaskConical size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Simulasi PhET
            </h1>
            <p className="text-sm text-slate-600">
              Eksperimen Virtual Asas Kontinuitas
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <Monitor className="text-blue-600" size={25} />
          <h2 className="text-xl font-bold text-slate-800">
            Fluid Pressure and Flow
          </h2>
        </div>

        <p className="mt-4 leading-relaxed text-slate-600">
          Pada kegiatan ini, kamu akan melakukan eksperimen virtual
          menggunakan simulasi PhET untuk mempelajari hubungan luas
          penampang, kecepatan aliran, dan debit fluida.
        </p>

        <div className="mt-6 rounded-xl bg-sky-50 p-5">
          <h3 className="font-bold text-slate-800">
            Sebelum Memulai Eksperimen
          </h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
            <li>Siapkan laptop atau komputer.</li>
            <li>Pastikan koneksi internet tersedia.</li>
            <li>Gunakan browser seperti Google Chrome.</li>
            <li>Baca panduan praktikum terlebih dahulu.</li>
            <li>Siapkan LKPD Digital untuk mencatat hasil pengamatan.</li>
          </ul>
        </div>

        <a
          href={simulationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 px-6 py-4 font-bold text-white shadow-md transition hover:bg-blue-700"
        >
          <ExternalLink size={20} />
          Buka Simulasi PhET
          <ArrowUpRight size={19} />
        </a>

        <p className="mt-3 text-center text-xs text-slate-500">
          Simulasi akan terbuka pada tab browser baru.
        </p>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <BookOpen size={24} className="text-blue-600" />
          <h2 className="text-lg font-bold text-slate-800">
            Petunjuk Eksperimen
          </h2>
        </div>

        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-relaxed text-slate-700">
          <li>Buka simulasi PhET melalui tombol di atas.</li>
          <li>Pilih bagian simulasi yang berkaitan dengan aliran fluida.</li>
          <li>Amati bentuk dan ukuran penampang pipa.</li>
          <li>Ubah luas penampang pipa untuk melihat perubahan aliran.</li>
          <li>Amati perubahan kecepatan fluida.</li>
          <li>Catat hasil pengamatan pada LKPD Digital.</li>
          <li>Gunakan data untuk melakukan pengolahan dan analisis.</li>
        </ol>
      </div>
    </div>
  );
}
