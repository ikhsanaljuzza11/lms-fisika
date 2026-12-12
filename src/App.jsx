
import { useEffect, useState } from "react";
import TeacherManagement from "./components/TeacherManagement";
import StudentManagement from "./components/StudentManagement";
import Pretest from "./components/Pretest";
import Posttest from "./components/Posttest";
import Remedial from "./components/Remedial";
import Pengayaan from "./components/Pengayaan";
import DiagnosticAssessment from "./components/DiagnosticAssessment";
import LearningActivity from "./components/LearningActivity";
import LearningActivityTeacher from "./components/LearningActivityTeacher";
import LearningContentTeacher from "./components/LearningContentTeacher";
import LKPDTeacher from "./components/LKPDTeacher";
import PracticalGuideTeacher from "./components/PracticalGuideTeacher";
import SimulationPhet from "./components/SimulationPhet";
import DataProcessing from "./components/DataProcessing";
import PracticalResults from "./components/PracticalResults";
import DiscussionTeacher from "./components/DiscussionTeacher";
import ZoomMeetingManager from "./components/ZoomMeetingManager";
import ZoomMeetingStudent from "./components/ZoomMeetingStudent";
import DiscussionPracticumTeacher from "./components/DiscussionPracticumTeacher";
import DiscussionPracticumStudent from "./components/DiscussionPracticumStudent";
import DiscussionForumStudent from "./components/DiscussionForumStudent";
import StudentQnA from "./components/StudentQnA";
import LearningContentStudent from "./components/LearningContentStudent";
import PracticalGuideStudent from "./components/PracticalGuideStudent";
import LKPDStudent from "./components/LKPDStudent";

import {
  Waves,
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  ClipboardCheck,
  FlaskConical,
  ChartNoAxesCombined,
  MessagesSquare,
  Video,
  CalendarDays,
  Library,
  UserRound,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  ArrowRight,
  Atom,
  FileText,
  Users,
  ChevronDown,
  Plus,
  Trash2,
  RefreshCw,
} from "lucide-react";

import { supabase } from "./lib/supabase";
import Attendance from "./components/Attendance";
import ProgresSiswa from "./components/ProgresSiswa";
import StudentProfile from "./components/StudentProfile";

const navigation = [
  {
    title: "DASHBOARD",
    items: [
      { name: "Dashboard", icon: LayoutDashboard },
      { name: "Presensi Siswa", icon: Users },
      { name: "Penggunaan LMS", icon: BookOpen },
      { name: "Perencanaan Pembelajaran", icon: BookOpen },
    ],
  },
{
  title: "RUANG BELAJAR",
  items: [
    {
      name: "Asesmen Awal",
      icon: ClipboardCheck,
      children: [
        { name: "Asesmen Diagnostik", icon: ClipboardCheck },
        { name: "Pre-test", icon: FileText },
      ],
    },
    { name: "Aktivitas Pembelajaran", icon: BookOpen },
  ],
},
  {
  title: "SIMULASI DAN PRAKTIKUM",
  items: [
    { name: "Panduan Praktikum", icon: BookOpen },
    { name: "Simulasi PhET", icon: FlaskConical },
    { name: "LKPD Digital", icon: FileText },
    { name: "Pengolahan Data", icon: ChartNoAxesCombined },
    { name: "Hasil Praktikum", icon: ClipboardCheck },
  ],
},
  {
  title: "RUANG DISKUSI",
  items: [
    { name: "Pertemuan Virtual", icon: Video },
    { name: "Forum Diskusi", icon: MessagesSquare },
    { name: "Diskusi Hasil Praktikum", icon: Users },
    { name: "Tanya Jawab", icon: MessagesSquare },
  ],
},
{
    title: "EVALUASI PEMBELAJARAN",
    items: [
      { name: "Post-test", icon: ClipboardCheck },
      { name: "Remedial", icon: BookOpen },
      { name: "Pengayaan", icon: GraduationCap },
    ],
  },
  {
    title: "DAFTAR PUSTAKA DAN GLOSARIUM",
    items: [
      { name: "Daftar Pustaka", icon: Library },
      { name: "Glosarium", icon: BookOpen },
    ],
  },
  {
    title: "MONITORING PEMBELAJARAN",
    items: [
      { name: "Progres Siswa", icon: ChartNoAxesCombined },
    ],
  },
  {
    title: "AKUN",
    items: [
      { name: "Profil Siswa", icon: UserRound },
      { name: "Logout", icon: LogOut },
    ],
  },
];

const adminNavigation = [
  {
    title: "MENU UTAMA",
    items: [
      { name: "Dashboard", icon: LayoutDashboard },
      { name: "Presensi Siswa", icon: Users },
      { name: "Penggunaan LMS", icon: BookOpen },
      { name: "Perencanaan Pembelajaran", icon: BookOpen },
    ],
  },
  {
    title: "MANAJEMEN PENGGUNA",
    items: [
      { name: "Manajemen Guru", icon: GraduationCap },
      { name: "Manajemen Siswa", icon: Users },
    ],
  },
  {
    title: "MANAJEMEN PEMBELAJARAN",
    items: [
      { name: "Kelas dan Mata Pelajaran", icon: Library },
      { name: "Materi Pembelajaran", icon: BookOpen },
      { name: "Asesmen dan Evaluasi", icon: ClipboardCheck },
    ],
  },
  {
    title: "DAFTAR PUSTAKA DAN GLOSARIUM",
    items: [
      { name: "Daftar Pustaka", icon: Library },
      { name: "Glosarium", icon: BookOpen },
    ],
  },
  {
    title: "MONITORING",
    items: [
      { name: "Monitoring Pembelajaran", icon: ChartNoAxesCombined },
      { name: "Laporan Pembelajaran", icon: ChartNoAxesCombined },
    ],
  },
  {
  title: "RUANG DISKUSI",
  items: [
    { name: "Pertemuan Virtual", icon: Video },
  ],
},
  {
    title: "AKUN",
    items: [
      { name: "Profil Admin", icon: UserRound },
      { name: "Logout", icon: LogOut },
    ],
  },
];

const statistics = [
  {
    title: "Materi Dipelajari",
    value: "0 / 4",
    description: "Materi pembelajaran",
    icon: BookOpen,
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "Praktikum",
    value: "0 / 1",
    description: "Eksperimen selesai",
    icon: FlaskConical,
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Nilai Evaluasi",
    value: "0",
    description: "Belum ada nilai",
    icon: ClipboardCheck,
    color: "bg-orange-100 text-orange-700",
  },
  {
    title: "Progres Belajar",
    value: "0%",
    description: "Capaian pembelajaran",
    icon: ChartNoAxesCombined,
    color: "bg-green-100 text-green-700",
  },
];


const bibliographyEntries = [
  {
    authors: "Halliday, D., Resnick, R., & Walker, J.",
    year: "2014",
    title: "Fundamentals of Physics (10th ed.).",
    publisher: "John Wiley & Sons.",
    note: "Rujukan fisika dasar, termasuk pembahasan fluida.",
    url: "https://opac.northsouth.edu/cgi-bin/koha/opac-MARCdetail.pl?biblionumber=28882",
    linkLabel: "Lihat data katalog buku",
  },
  {
    authors: "Serway, R. A., & Jewett, J. W.",
    year: "2014",
    title: "Physics for Scientists and Engineers (9th ed.).",
    publisher: "Cengage Learning.",
    note: "Rujukan konsep dan penerapan fisika pada tingkat pengantar.",
    url: "https://www.cengage.com/c/physics-for-scientists-and-engineers-9e-serway-jewett/9781133947271",
    linkLabel: "Lihat halaman penerbit",
  },
  {
    authors: "Wolfe, G., Gasper, E., Stoke, J., Kretchman, J., Anderson, D., Czuba, N., Oberoi, S., Pujji, L., Lyublinskaya, I., & Ingram, D.",
    year: "2022",
    title: "College Physics for AP® Courses 2e.",
    publisher: "OpenStax, Rice University.",
    note: "Sumber terbuka; Bagian 12.1 membahas laju aliran, kecepatan, dan persamaan kontinuitas.",
    url: "https://openstax.org/books/college-physics-ap-courses-2e/pages/12-1-flow-rate-and-its-relation-to-velocity",
    linkLabel: "Baca Bagian 12.1 tentang laju aliran",
  },
];

function DaftarPustakaPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 via-blue-700 to-blue-600 p-7 text-white">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/15 p-3">
            <Library size={30} />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-widest text-blue-100">SUMBER REFERENSI</p>
            <h1 className="text-2xl font-extrabold">Daftar Pustaka</h1>
          </div>
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-blue-50">
          Referensi yang dapat digunakan untuk memperdalam konsep fluida, debit aliran,
          kecepatan fluida, dan Asas Kontinuitas.
        </p>
      </section>

      <section className="space-y-4">
        {bibliographyEntries.map((entry, index) => (
          <article key={entry.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-700">
                {index + 1}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-relaxed text-slate-800">
                  {entry.authors} ({entry.year}). <span className="italic">{entry.title}</span> {entry.publisher}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{entry.note}</p>
                <a
                  href={entry.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
                >
                  {entry.linkLabel}
                  <ArrowRight size={15} />
                </a>
              </div>
            </div>
          </article>
        ))}
      </section>

      <p className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs leading-relaxed text-blue-800">
        Catatan: daftar ini merupakan referensi awal. Guru dapat menambahkan sumber lain
        yang benar-benar digunakan dalam materi, LKPD, dan kegiatan pembelajaran.
      </p>
    </div>
  );
}

const glossaryEntries = [
  { term: "Aliran fluida", definition: "Gerakan zat cair atau gas dari satu tempat ke tempat lain. Pada materi ini, fluida yang dibahas terutama air yang mengalir melalui pipa atau saluran." },
  { term: "Aliran tunak", definition: "Aliran yang kecepatan fluida pada suatu titik tidak berubah terhadap waktu." },
  { term: "Asas Kontinuitas", definition: "Prinsip kekekalan massa pada aliran fluida. Untuk fluida tak termampatkan dalam aliran tunak, hasil kali luas penampang dan kecepatan aliran tetap: A₁v₁ = A₂v₂." },
  { term: "Debit aliran (Q)", definition: "Volume fluida yang melewati suatu penampang setiap satuan waktu. Secara umum ditulis Q = V/t; untuk aliran tegak lurus penampang, Q = Av." },
  { term: "Fluida", definition: "Zat yang dapat mengalir dan mengikuti bentuk wadahnya, seperti zat cair dan gas." },
  { term: "Fluida ideal", definition: "Model penyederhanaan fluida yang dianggap tidak kental dan tidak mengalami perubahan massa jenis selama aliran, sehingga analisis fisikanya lebih sederhana." },
  { term: "Fluida tak termampatkan", definition: "Fluida yang massa jenisnya dianggap tetap selama proses aliran. Air sering dimodelkan sebagai fluida tak termampatkan dalam pembelajaran dasar." },
  { term: "Kecepatan aliran (v)", definition: "Kecepatan rata-rata fluida yang melintasi penampang dalam arah aliran." },
  { term: "Luas penampang (A)", definition: "Luas bidang potong saluran yang tegak lurus terhadap arah aliran fluida. Satuan SI-nya adalah meter persegi (m²)." },
  { term: "Massa jenis (ρ)", definition: "Massa fluida per satuan volume, dirumuskan ρ = m/V. Satuan SI-nya kilogram per meter kubik (kg/m³)." },
  { term: "Persamaan kontinuitas", definition: "Bentuk matematis Asas Kontinuitas. Untuk aliran tunak fluida tak termampatkan pada dua penampang, A₁v₁ = A₂v₂." },
  { term: "Viskositas", definition: "Ukuran kekentalan fluida atau hambatan internal fluida ketika bagian-bagiannya bergerak relatif satu sama lain." },
];

function GlosariumPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const filteredEntries = glossaryEntries.filter((entry) =>
    `${entry.term} ${entry.definition}`.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 via-blue-700 to-blue-600 p-7 text-white">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/15 p-3">
            <BookOpen size={30} />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-widest text-blue-100">KAMUS ISTILAH FISIKA</p>
            <h1 className="text-2xl font-extrabold">Glosarium Asas Kontinuitas</h1>
          </div>
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-blue-50">
          Kenali istilah penting yang digunakan dalam pembelajaran fluida dan Asas Kontinuitas.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <label htmlFor="glossary-search" className="mb-2 block text-sm font-semibold text-slate-700">
          Cari istilah
        </label>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
          <Search size={18} className="shrink-0 text-slate-400" />
          <input
            id="glossary-search"
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Contoh: debit, luas penampang, kecepatan..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <p className="mt-2 text-xs text-slate-400">Menampilkan {filteredEntries.length} dari {glossaryEntries.length} istilah.</p>
      </section>

      {filteredEntries.length > 0 ? (
        <section className="grid gap-4 md:grid-cols-2">
          {filteredEntries.map((entry) => (
            <article key={entry.term} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-bold text-blue-800">{entry.term}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{entry.definition}</p>
            </article>
          ))}
        </section>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Istilah yang dicari belum ditemukan. Coba kata kunci lain.
        </div>
      )}
    </div>
  );
}



function PenggunaanLMSPage({ profile }) {
  const isTeacher = profile?.role === "guru" || profile?.role === "admin";

  const sections = [
    {
      title: "1. Masuk dan mengenal dashboard",
      steps: [
        "Login menggunakan akun yang telah terdaftar.",
        "Kenali menu navigasi di sebelah kiri. Pilih menu sesuai kegiatan yang ingin dilakukan.",
        "Dashboard menampilkan ringkasan pembelajaran, nilai asesmen, dan progres belajar.",
      ],
    },
    {
      title: "2. Presensi siswa",
      steps: [
        "Buka menu Presensi Siswa.",
        "Ikuti instruksi presensi yang diberikan guru, misalnya dengan memindai kode QR jika tersedia.",
        "Pastikan status kehadiran berhasil tercatat.",
      ],
    },
    {
      title: "3. Asesmen awal dan pre-test",
      steps: [
        "Buka menu Asesmen Awal, lalu pilih Asesmen Diagnostik atau Pre-test.",
        "Baca petunjuk sebelum mulai mengerjakan.",
        "Jawab seluruh pertanyaan dan ikuti tombol navigasi pada halaman asesmen.",
        "Periksa hasil sesuai informasi yang ditampilkan setelah pengumpulan.",
      ],
    },
    {
      title: "4. Aktivitas pembelajaran Asas Kontinuitas",
      steps: [
        "Buka menu Aktivitas Pembelajaran.",
        "Pelajari peta konsep, kasus dan permasalahan, serta video fenomena.",
        "Baca Pertanyaan Pemantik, tuliskan jawaban pada kolom yang tersedia, lalu kirim jawaban.",
        "Pelajari uraian materi. Jika tersedia PDF, buka langsung melalui penampil PDF di halaman LMS.",
      ],
    },
    {
      title: "5. Simulasi dan praktikum",
      steps: [
        "Buka Panduan Praktikum untuk membaca tujuan, alat dan bahan, serta langkah kerja.",
        "Gunakan Simulasi PhET sesuai arahan pembelajaran.",
        "Buka LKPD Digital untuk membaca lembar kerja dan mengerjakan tugas yang diberikan.",
        "Gunakan Pengolahan Data untuk membantu mengolah hasil pengamatan, lalu buka Hasil Praktikum untuk melihat atau melengkapi hasil sesuai instruksi.",
      ],
    },
    {
      title: "6. Diskusi dan pertemuan virtual",
      steps: [
        "Gunakan Forum Diskusi untuk berdiskusi dengan guru dan teman.",
        "Gunakan Diskusi Hasil Praktikum untuk membahas hasil eksperimen.",
        "Gunakan Tanya Jawab untuk menyampaikan pertanyaan.",
        "Periksa Jadwal Pertemuan dan buka menu Pertemuan Virtual ketika guru menyelenggarakan kelas daring.",
      ],
    },
    {
      title: "7. Post-test, remedial, dan pengayaan",
      steps: [
        "Setelah menyelesaikan pembelajaran, buka Post-test dan kerjakan sesuai petunjuk.",
        "Perhatikan nilai dan umpan balik yang ditampilkan.",
        "Jika diarahkan oleh sistem atau guru, lanjutkan ke Remedial atau Pengayaan.",
      ],
    },
    {
      title: "8. Memantau progres dan mengakhiri sesi",
      steps: [
        "Periksa ringkasan nilai dan progres pada Dashboard.",
        "Baca Informasi Pembelajaran dan pengumuman dari guru secara berkala.",
        "Setelah selesai menggunakan LMS, pilih Logout pada menu Akun.",
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-blue-900 via-blue-700 to-cyan-600 p-7 text-white">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/15 p-3">
            <BookOpen size={30} />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-widest text-blue-100">
              PUSAT BANTUAN CONTIFLOW
            </p>
            <h1 className="text-2xl font-extrabold">Panduan Penggunaan LMS</h1>
          </div>
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-blue-50">
          Panduan langkah demi langkah untuk menggunakan fitur pembelajaran
          Asas Kontinuitas di CONTIFLOW. Ikuti urutan kegiatan sesuai arahan guru.
        </p>
        <p className="mt-3 text-xs text-blue-100">
          Pengguna: {isTeacher ? "Guru / Admin" : "Siswa"}
        </p>
      </section>

      <section className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <h2 className="font-bold text-blue-900">Alur penggunaan yang disarankan</h2>
        <p className="mt-2 text-sm leading-relaxed text-blue-800">
          Login → Dashboard dan Presensi → Asesmen Awal → Aktivitas Pembelajaran
          → Simulasi dan Praktikum → Diskusi → Post-test → Monitoring Progres → Logout.
        </p>
      </section>

      <div className="space-y-4">
        {sections.map((section) => (
          <section
            key={section.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="font-bold text-slate-800">{section.title}</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
              {section.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      {isTeacher && (
        <section className="rounded-2xl border border-cyan-100 bg-cyan-50 p-5">
          <h2 className="font-bold text-cyan-900">Catatan untuk guru dan admin</h2>
          <p className="mt-2 text-sm leading-relaxed text-cyan-900">
            Gunakan halaman pengelolaan materi dan aktivitas untuk memperbarui
            konten sebelum siswa mengaksesnya. Periksa presensi, hasil pekerjaan,
            diskusi, dan progres siswa secara berkala. Berikan instruksi serta
            tenggat kegiatan melalui informasi pembelajaran.
          </p>
        </section>
      )}
    </div>
  );
}

function App({ profile, onLogout }) {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [asesmenAwalOpen, setAsesmenAwalOpen] = useState(false);
  const [pretestScore, setPretestScore] = useState(null);
const [posttestScore, setPosttestScore] = useState(null);
const [learningProgress, setLearningProgress] = useState(0);

const loadDashboardData = async () => {
  if (!profile?.id) return;

  // Nilai yang ditampilkan hanya milik akun yang sedang login.
  const { data: results, error: resultsError } = await supabase
    .from("assessment_results")
    .select("assessment_type, score")
    .eq("user_id", profile.id);

  if (resultsError) {
    console.error("Gagal mengambil nilai:", resultsError.message);
  } else {
    const pretest = results?.find(
      (item) => item.assessment_type === "pretest"
    );
    const posttest = results?.find(
      (item) => item.assessment_type === "posttest"
    );

    setPretestScore(pretest ? Number(pretest.score) : null);
    setPosttestScore(posttest ? Number(posttest.score) : null);
  }

  // Menghitung progres dari 8 aktivitas wajib.
  const { data: activities, error: progressError } = await supabase
    .from("student_progress")
    .select("activity_key, completed")
    .eq("user_id", profile.id);

  if (progressError) {
    console.error("Gagal mengambil progres:", progressError.message);
  } else {
    const totalActivities = 8;
    const completedActivities = activities?.filter(
      (item) => item.completed
    ).length || 0;

    setLearningProgress(
      Math.round((completedActivities / totalActivities) * 100)
    );
  }
};

useEffect(() => {
  loadDashboardData();
}, [profile?.id]);

// Arahkan siswa ke menu Presensi saat membuka tautan QR dari kamera ponsel.
useEffect(() => {
  if (!profile?.id || typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  if (params.has("attendance_code")) {
    setActiveMenu("Presensi Siswa");
  }
}, [profile?.id]);


  const isDashboard = activeMenu === "Dashboard";
  const isAdmin = profile?.role === "admin";

const activeNavigation = isAdmin
  ? adminNavigation
  : navigation;

  return (
    <div className="min-h-screen bg-[#EEF4FA] text-slate-800 selection:bg-cyan-100">

      {/* MOBILE BACKDROP */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200/80 bg-white transition-transform duration-300 shadow-[8px_0_35px_rgba(16,45,85,0.04)]
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0`}
      >
        {/* LOGO KEMENTERIAN, UNIVERSITAS, DAN CONTIFLOW */}
        <div className="flex h-24 items-center justify-between border-b border-slate-100 px-3">
          <div className="flex min-w-0 items-center gap-1.5">
            {/* Urutan logo: Tut Wuri Handayani terlebih dahulu, kemudian Universitas Sriwijaya */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-0.5 shadow-sm">
              <img
                src="/logo-tut-wuri-handayani.jpeg"
                alt="Logo Tut Wuri Handayani"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-0.5 shadow-sm">
              <img
                src="/logo-universitas-sriwijaya.jpeg"
                alt="Logo Universitas Sriwijaya"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#102D55] via-[#087DAA] to-[#16B8CE] shadow-md shadow-cyan-200/70">
              <div className="absolute inset-1 rounded-lg border border-white/20" />
              <svg viewBox="0 0 64 64" className="relative z-10 h-9 w-9" aria-label="Logo CONTIFLOW">
                <path d="M43 14H29C18 14 12 21 12 32s6 18 17 18h14" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
                <path d="M21 25c4 0 4-4 8-4s4 4 8 4 4-4 8-4" fill="none" stroke="#67F3FF" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M21 34c4 0 4-4 8-4s4 4 8 4 4-4 8-4" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="48" cy="43" r="3" fill="#67F3FF" />
              </svg>
            </div>
            <div className="min-w-0 pl-0.5">
              <h1 className="whitespace-nowrap text-[17px] font-black tracking-tight text-[#102D55]">CONTIFLOW</h1>
              <p className="whitespace-nowrap text-[7px] font-semibold tracking-[0.11em] text-slate-400">DIGITAL PHYSICS LEARNING</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="ml-1 shrink-0 md:hidden" aria-label="Tutup menu">
            <X size={20} />
          </button>
        </div>

        {/* NAVIGATION */}
<div className="flex-1 overflow-y-auto px-4 py-5">
  {activeNavigation.map((group) => (
    <div key={group.title} className="mb-6">
      <p className="mb-3 px-3 text-[10px] font-bold tracking-widest text-slate-400">
        {group.title}
      </p>

      <div className="space-y-1">
        {group.items.map((item) => {
          const Icon = item.icon;
          const active = activeMenu === item.name;

          if (item.children) {
            return (
              <div key={item.name}>
                <button
                  onClick={() =>
                    setAsesmenAwalOpen((previous) => !previous)
                  }
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-xs font-medium transition ${
                    item.children.some(
                      (child) => child.name === activeMenu
                    )
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={17} />
                    {item.name}
                  </span>

                  <ChevronDown
                    size={16}
                    className={`transition-transform ${
                      asesmenAwalOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {asesmenAwalOpen && (
                  <div className="ml-5 mt-1 space-y-1 border-l-2 border-blue-100 pl-3">
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;
                      const childActive = activeMenu === child.name;

                      return (
                        <button
                          key={child.name}
                          onClick={() => {
                            setActiveMenu(child.name);
                            setSidebarOpen(false);
                          }}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium transition ${
                            childActive
                              ? "bg-blue-700 text-white shadow-md shadow-blue-200"
                              : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                          }`}
                        >
                          <ChildIcon size={16} />
                          <span>{child.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <button
              key={item.name}
              onClick={() => {
                if (item.name === "Logout") {
                  onLogout();
                  return;
                }

                setActiveMenu(item.name);
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-medium transition ${
                active
                  ? "bg-blue-700 text-white shadow-md shadow-blue-200"
                  : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              <Icon size={17} className="shrink-0" />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  ))}
</div>


        {/* SIDEBAR FOOTER */}
        <div className="border-t border-slate-100 bg-white p-4">
          <div className="rounded-2xl border border-cyan-100 bg-gradient-to-br from-[#EEF8FF] to-[#E5F8FA] p-4">
            <div className="flex items-center gap-2 text-blue-800">
              <Atom size={20} />
              <span className="text-xs font-bold">
                PEMBELAJARAN FISIKA
              </span>
            </div>
            <p className="mt-2 text-[10px] text-slate-500">
              Belajar, bereksperimen, dan memahami fenomena fisika.
            </p>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="min-h-screen md:ml-72">

        {/* HEADER */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl md:px-8">

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 hover:bg-slate-100 md:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h2 className="text-sm font-bold text-slate-800">
                {activeMenu}
              </h2>
              <p className="text-[10px] text-slate-400">
                CONTIFLOW • Asas Kontinuitas / {activeMenu}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            <button className="hidden rounded-xl bg-slate-50 p-2.5 text-slate-500 sm:block">
              <Search size={19} />
            </button>

            <button className="relative rounded-xl bg-slate-50 p-2.5 text-slate-500">
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-800">
  {profile?.display_name?.charAt(0)?.toUpperCase() || "S"}
</div>

              <div className="hidden sm:block">
                <p className="text-xs font-bold">
  {profile?.display_name || "Pengguna"}
</p>
<p className="text-[10px] text-slate-400">
  {profile?.role || "siswa"}
</p>
              </div>

              <ChevronDown size={15} className="hidden text-slate-400 sm:block" />
            </div>
        </header>

        {/* PAGE */}
        <div className="p-4 md:p-8 xl:p-9">
          {activeMenu === "Penggunaan LMS" ? (
            <PenggunaanLMSPage profile={profile} />
          ) : activeMenu === "Presensi Siswa" ? (
  <Attendance profile={profile} />
) : activeMenu === "Perencanaan Pembelajaran" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <LearningActivityTeacher profile={profile} />
  ) : (
    <LearningActivity />
  
  )
  ) : activeMenu === "Aktivitas Pembelajaran" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <LearningContentTeacher profile={profile} />
  ) : (
    <LearningContentStudent />
  )

) : activeMenu === "Panduan Praktikum" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <PracticalGuideTeacher profile={profile} />
  ) : (
    <PracticalGuideStudent />
  )
) : activeMenu === "Simulasi PhET" ? (
  <SimulationPhet />
  ) : activeMenu === "Pengolahan Data" ? (
  <DataProcessing profile={profile} />
  ) : activeMenu === "Hasil Praktikum" ? (
  <PracticalResults profile={profile} />

) : activeMenu === "LKPD Digital" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <LKPDTeacher profile={profile} />
  ) : (
    <LKPDStudent profile={profile} />
  )
) : activeMenu === "Pertemuan Virtual" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <ZoomMeetingManager profile={profile} />
  ) : (
    <ZoomMeetingStudent profile={profile} />
  )

) : activeMenu === "Forum Diskusi" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <DiscussionTeacher profile={profile} />
  ) : (
    <DiscussionForumStudent profile={profile} />
  )
) : activeMenu === "Diskusi Hasil Praktikum" ? (
  profile?.role === "guru" || profile?.role === "admin" ? (
    <DiscussionPracticumTeacher profile={profile} />
  ) : (
    <DiscussionPracticumStudent profile={profile} />
  )
) : activeMenu === "Tanya Jawab" ? (
  <StudentQnA profile={profile} />
  ) : activeMenu === "Asesmen Diagnostik" ? (
    <DiagnosticAssessment
      profile={profile}
      onBack={() => setActiveMenu("Dashboard")}
    />

) : activeMenu === "Pre-test" ? (
  <Pretest
    profile={profile}
    onSaved={loadDashboardData}
    onBack={() => setActiveMenu("Dashboard")}
  />
) : activeMenu === "Post-test" ? (
  <Posttest
    profile={profile}
    onSaved={loadDashboardData}
    onBack={() => setActiveMenu("Dashboard")}
    onNavigate={setActiveMenu}
  />
) : activeMenu === "Remedial" ? (
  <Remedial
    profile={profile}
    onBack={() => setActiveMenu("Dashboard")}
    onNavigate={setActiveMenu}
  />
) : activeMenu === "Pengayaan" ? (
  <Pengayaan
    profile={profile}
    onBack={() => setActiveMenu("Dashboard")}
  />
) : activeMenu === "Progres Siswa" ? (
  <ProgresSiswa profile={profile} />
) : activeMenu === "Profil Siswa" || activeMenu === "Profil Admin" ? (
  <StudentProfile profile={profile} />
) : activeMenu === "Daftar Pustaka" ? (
  <DaftarPustakaPage />
) : activeMenu === "Glosarium" ? (
  <GlosariumPage />
) : activeMenu === "Manajemen Siswa" ? (
  <StudentManagement />
) : activeMenu === "Manajemen Guru" ? (
  <TeacherManagement />
) : isDashboard && isAdmin ? (
  <>
    {/* DASHBOARD ADMIN */}
    <section className="mb-8 rounded-3xl bg-gradient-to-r from-blue-900 via-blue-700 to-blue-500 p-8 text-white">
      <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[10px] font-bold tracking-[0.22em] text-cyan-100 backdrop-blur">
        ADMINISTRATOR
      </p>

      <h1 className="text-3xl font-extrabold">
        Selamat Datang, {profile?.display_name || "Admin"}!
      </h1>

      <p className="mt-3 max-w-xl text-sm leading-relaxed text-blue-100">
        Kelola pengguna, kelas, materi, asesmen, dan aktivitas
        pembelajaran pada platform CONTIFLOW.
      </p>
    </section>

    <section className="mb-8">
      <h2 className="mb-5 text-lg font-bold">
        Ringkasan Sistem
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { title: "Total Guru", value: "Belum tersedia", icon: GraduationCap },
          { title: "Total Siswa", value: "Belum tersedia", icon: Users },
          { title: "Materi Pembelajaran", value: "Belum tersedia", icon: BookOpen },
          { title: "Aktivitas Pembelajaran", value: "Belum tersedia", icon: ChartNoAxesCombined },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_8px_28px_rgba(16,45,85,0.045)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_35px_rgba(16,45,85,0.09)]"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                <Icon size={22} />
              </div>

              <p className="text-xs text-slate-500">
                {item.title}
              </p>

              <h3 className="mt-2 text-lg font-bold">
                {item.value}
              </h3>
            </div>
          );
        })}
      </div>
    </section>

    <section>
      <h2 className="mb-5 text-lg font-bold">
        Pengelolaan LMS
      </h2>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[
          {
            title: "Manajemen Guru",
            description: "Mengelola akun dan data guru.",
            menu: "Manajemen Guru",
            icon: GraduationCap,
          },
          {
            title: "Manajemen Siswa",
            description: "Melihat dan mengelola akun siswa.",
            menu: "Manajemen Siswa",
            icon: Users,
          },
          {
            title: "Materi Pembelajaran",
            description: "Mengelola materi pembelajaran.",
            menu: "Materi Pembelajaran",
            icon: BookOpen,
          },
          {
            title: "Kelas dan Mata Pelajaran",
            description: "Mengatur kelas pembelajaran.",
            menu: "Kelas dan Mata Pelajaran",
            icon: Library,
          },
          {
            title: "Asesmen dan Evaluasi",
            description: "Mengelola asesmen dan evaluasi.",
            menu: "Asesmen dan Evaluasi",
            icon: ClipboardCheck,
          },
          {
            title: "Monitoring Pembelajaran",
            description: "Memantau aktivitas guru dan siswa.",
            menu: "Monitoring Pembelajaran",
            icon: ChartNoAxesCombined,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.title}
              onClick={() => setActiveMenu(item.menu)}
              className="rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <Icon size={24} />
              </div>

              <h3 className="font-bold text-slate-800">
                {item.title}
              </h3>

              <p className="mt-2 text-xs text-slate-500">
                {item.description}
              </p>

              <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-blue-700">
                Kelola Sekarang
                <ArrowRight size={15} />
              </span>
            </button>
          );
        })}
      </div>
    </section>
 </>
) : isDashboard ? (
  <>
                  {/* CONTIFLOW PHYSICS INNOVATION HERO */}
              <section className="group relative isolate mb-9 min-h-[420px] overflow-hidden rounded-[30px] border border-white/10 bg-gradient-to-br from-[#102D55] via-[#12518A] to-[#087F9D] p-7 text-white shadow-[0_22px_55px_rgba(16,45,85,0.20)] md:min-h-[440px] md:p-12">
                {/* Atmospheric glow and scientific grid */}
                <div className="pointer-events-none absolute -right-20 -top-36 h-[420px] w-[420px] rounded-full bg-cyan-400/20 blur-[90px]" />
                <div className="pointer-events-none absolute -bottom-40 left-1/3 h-[350px] w-[350px] rounded-full bg-blue-400/20 blur-[80px]" />
                <div className="pointer-events-none absolute inset-0 opacity-[0.09]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.35) 1px, transparent 1px)", backgroundSize: "38px 38px" }} />

                {/* Large orbit structures */}
                <div className="pointer-events-none absolute -right-16 -top-20 hidden h-[440px] w-[440px] rounded-full border-[42px] border-white/[0.055] md:block" />
                <div className="pointer-events-none absolute right-8 top-8 hidden h-[330px] w-[330px] rounded-full border border-cyan-100/20 md:block" />
                <div className="pointer-events-none absolute right-24 top-20 hidden h-[210px] w-[210px] rounded-full border border-white/10 md:block" />

                {/* Physics illustration */}
                <div className="pointer-events-none absolute right-5 top-8 hidden h-[350px] w-[440px] md:block">
                  <div className="absolute right-20 top-0 flex h-36 w-36 items-center justify-center rounded-full border border-cyan-200/25 bg-white/[0.045] shadow-[0_0_65px_rgba(22,184,206,0.16)]">
                    <Atom size={104} strokeWidth={1.05} className="text-cyan-100/80" />
                    <span className="absolute h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_22px_#67F3FF]" />
                  </div>
                  <div className="absolute right-0 top-40 space-y-1 text-cyan-100/60">
                    <Waves size={150} strokeWidth={1.5} />
                    <Waves size={150} strokeWidth={1.5} />
                  </div>
                  <div className="absolute left-0 top-36 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 shadow-xl backdrop-blur-md">
                    <FlaskConical size={27} className="text-cyan-200" />
                    <div><p className="text-[9px] font-bold tracking-[0.18em] text-cyan-100">EXPERIMENT</p><p className="text-xs font-semibold text-white">Physics Laboratory</p></div>
                  </div>
                  <div className="absolute bottom-0 left-14 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 shadow-xl backdrop-blur-md">
                    <ChartNoAxesCombined size={25} className="text-cyan-200" />
                    <div><p className="text-[9px] font-bold tracking-[0.18em] text-cyan-100">DATA ANALYSIS</p><p className="text-xs font-semibold text-white">Explore the Results</p></div>
                  </div>
                  <span className="absolute right-8 top-7 h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_20px_#67F3FF]" />
                  <span className="absolute right-52 top-5 h-2 w-2 rounded-full bg-white/80" />
                  <span className="absolute bottom-16 right-44 h-2 w-2 rounded-full bg-cyan-200" />
                  <span className="absolute bottom-24 left-0 h-2 w-2 rounded-full bg-white/70" />
                </div>

                {/* Hero copy */}
                <div className="relative z-10 max-w-[650px]">
                  <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200/30 bg-white/10 px-4 py-2 text-[10px] font-bold tracking-[0.22em] text-cyan-100 backdrop-blur-md">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
                    DIGITAL PHYSICS LEARNING
                  </p>
                  <p className="mb-3 text-xs font-bold tracking-[0.22em] text-cyan-200">WELCOME TO YOUR LEARNING SPACE</p>
                  <h1 className="mb-5 text-3xl font-black leading-[1.12] tracking-tight md:text-5xl">
                    Selamat Datang di<br />
                    <span className="bg-gradient-to-r from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent">CONTIFLOW!</span>
                  </h1>
                  <p className="max-w-xl text-sm leading-7 text-blue-100 md:text-base">
                    Jelajahi dunia fisika melalui pembelajaran interaktif, simulasi digital, eksperimen, dan eksplorasi fenomena sains yang menarik.
                  </p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <button onClick={() => setActiveMenu("Perencanaan Pembelajaran")} className="group/button inline-flex items-center gap-3 rounded-2xl bg-white px-6 py-3.5 text-sm font-extrabold text-[#102D55] shadow-xl shadow-black/10 transition duration-300 hover:-translate-y-1 hover:bg-cyan-50">
                      Mulai Belajar <ArrowRight size={19} className="transition-transform group-hover/button:translate-x-1" />
                    </button>
                    <button onClick={() => setActiveMenu("Simulasi PhET")} className="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20">
                      <FlaskConical size={18} /> Jelajahi Simulasi
                    </button>
                  </div>
                  <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[9px] font-bold tracking-[0.16em] text-cyan-100/80">
                    <span>✦ EXPLORE PHYSICS</span><span>✦ EXPERIMENT</span><span>✦ DISCOVER SCIENCE</span>
                  </div>
                </div>

                {/* Formula accents */}
                <div className="pointer-events-none absolute bottom-7 right-8 hidden gap-2 lg:flex">
                  <span className="rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-cyan-100 backdrop-blur-md">A₁v₁ = A₂v₂</span>
                  <span className="rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-cyan-100 backdrop-blur-md">Q = Av</span>
                </div>
                <div className="pointer-events-none absolute -bottom-20 left-0 h-36 w-full rounded-[50%] bg-cyan-300/10 blur-3xl" />
              </section>

              
{/* STATISTICS - NILAI DAN PROGRES */}
<section className="mb-9">
  <div className="mb-5">
    <h2 className="text-xl font-extrabold tracking-tight text-[#102D55]">
      Ringkasan Pembelajaran
    </h2>
    <p className="mt-1 text-xs text-slate-400">
      Pantau nilai dan perkembangan aktivitas belajar Anda.
    </p>
  </div>

  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

    {/* NILAI PRE-TEST */}
    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_8px_28px_rgba(16,45,85,0.045)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_35px_rgba(16,45,85,0.09)]">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
        <ClipboardCheck size={21} />
      </div>
      <p className="text-xs text-slate-500">Nilai Pre-test</p>
      <h3 className="my-2 text-3xl font-extrabold text-slate-800">
        {pretestScore !== null ? pretestScore : "-"}
        <span className="ml-1 text-sm font-medium text-slate-400">
          / 100
        </span>
      </h3>
      <p className="text-[11px] text-slate-400">
        {pretestScore !== null ? "Sudah dikerjakan" : "Belum dikerjakan"}
      </p>
    </div>

    {/* NILAI POST-TEST */}
    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_8px_28px_rgba(16,45,85,0.045)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_35px_rgba(16,45,85,0.09)]">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700">
        <GraduationCap size={21} />
      </div>
      <p className="text-xs text-slate-500">Nilai Post-test</p>
      <h3 className="my-2 text-3xl font-extrabold text-slate-800">
        {posttestScore !== null ? posttestScore : "-"}
        <span className="ml-1 text-sm font-medium text-slate-400">
          / 100
        </span>
      </h3>
      <p className="text-[11px] text-slate-400">
        {posttestScore !== null ? "Sudah dikerjakan" : "Belum dikerjakan"}
      </p>
    </div>

    {/* PROGRES PEMBELAJARAN */}
    <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_8px_28px_rgba(16,45,85,0.045)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_35px_rgba(16,45,85,0.09)]">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
        <ChartNoAxesCombined size={21} />
      </div>
      <p className="text-xs text-slate-500">Progres Pengerjaan</p>
      <h3 className="my-2 text-3xl font-extrabold text-slate-800">
        {learningProgress}%
      </h3>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-500"
          style={{ width: `${learningProgress}%` }}
        />
      </div>
      <p className="mt-2 text-[11px] text-slate-400">
        Persentase aktivitas yang selesai
      </p>
    </div>

  </div>
</section>

              <section className="mb-9">

                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-extrabold tracking-tight text-[#102D55]">
                      Ruang Belajar
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Materi pembelajaran Fisika.
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveMenu("Perencanaan Pembelajaran")}
                    className="text-xs font-bold text-blue-700"
                  >
                    Lihat Semua
                  </button>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">

                  {/* MATERIAL */}
                  <div className="overflow-hidden rounded-[22px] border border-slate-200/70 bg-white shadow-[0_10px_30px_rgba(16,45,85,0.06)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(16,45,85,0.11)]">
                    <div className="relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br from-[#DCEEFF] via-[#E7F5FB] to-[#C7F0F2]">
                      <BookOpen size={60} className="text-blue-700/70" />
                    </div>

                    <div className="p-5">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold text-blue-700">
                        MATERI FISIKA
                      </span>

                      <h3 className="mb-2 mt-3 font-bold">
                        Asas Kontinuitas
                      </h3>

                      <p className="text-xs leading-relaxed text-slate-500">
                        Pelajari hubungan luas penampang, kecepatan
                        aliran, dan debit fluida dalam persamaan
                        kontinuitas.
                      </p>

                      <button
                        onClick={() => setActiveMenu("Perencanaan Pembelajaran")}
                        className="mt-5 flex items-center gap-2 text-xs font-bold text-blue-700"
                      >
                        Pelajari Materi
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>

                  {/* EXPERIMENT */}
                  <div className="overflow-hidden rounded-[22px] border border-slate-200/70 bg-white shadow-[0_10px_30px_rgba(16,45,85,0.06)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(16,45,85,0.11)]">
                    <div className="relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br from-[#E6E8FF] via-[#E7F5FB] to-[#C9EEF2]">
                      <FlaskConical size={60} className="text-purple-700/70" />
                    </div>

                    <div className="p-5">
                      <span className="rounded-full bg-purple-50 px-3 py-1 text-[10px] font-bold text-purple-700">
                        EKSPERIMEN
                      </span>

                      <h3 className="mb-2 mt-3 font-bold">
                        Praktikum Asas Kontinuitas
                      </h3>

                      <p className="text-xs leading-relaxed text-slate-500">
                        Amati perubahan kecepatan fluida ketika
                        melewati saluran dengan luas penampang
                        yang berbeda.
                      </p>

                      <button
                        onClick={() => setActiveMenu("Panduan Praktikum")}
                        className="mt-5 flex items-center gap-2 text-xs font-bold text-purple-700"
                      >
                        Mulai Praktikum
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* BOTTOM CARDS */}
              <section className="grid gap-5 lg:grid-cols-2">

                <div className="rounded-2xl border border-slate-100 bg-white p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                      <CalendarDays size={21} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold">
                        Jadwal Pembelajaran
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Informasi pertemuan berikutnya
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-sm font-semibold">
                      Belum ada jadwal pertemuan
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Jadwal akan ditampilkan setelah guru menambahkannya.
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-xl bg-green-50 p-3 text-green-700">
                      <BookOpen size={21} />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold">
                        Aktivitas Pembelajaran
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Aktivitas yang dapat dilakukan
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={() => setActiveMenu("Pre-test")}
                      className="flex w-full items-center justify-between rounded-xl bg-slate-50 p-3 text-left text-xs hover:bg-blue-50"
                    >
                      Kerjakan Pre-test
                      <ArrowRight size={16} className="text-blue-700" />
                    </button>

                    <button
                      onClick={() => setActiveMenu("Panduan Praktikum")}
                      className="flex w-full items-center justify-between rounded-xl bg-slate-50 p-3 text-left text-xs hover:bg-blue-50"
                    >
                      Pelajari Panduan Praktikum
                      <ArrowRight size={16} className="text-blue-700" />
                    </button>
                  </div>
                </div>
              </section>
                        </>
          ) : activeMenu === "Manajemen Guru" ? (
            <TeacherManagement />
          ) : (
            /* TEMPORARY PAGE */
            <section className="flex min-h-[450px] flex-col items-center justify-center rounded-3xl border border-slate-100 bg-white p-8 text-center shadow-sm">

              <div className="mb-5 rounded-2xl bg-blue-50 p-5 text-blue-700">
                <Waves size={45} />
              </div>

              <h1 className="text-2xl font-bold">
                {activeMenu}
              </h1>

              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
                Halaman {activeMenu} sudah tersedia dalam navigasi
                CONTIFLOW. Fitur dan kontennya akan kita
                bangun pada tahap berikutnya.
              </p>

              <button
                onClick={() => setActiveMenu("Dashboard")}
                className="mt-6 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Kembali ke Dashboard
              </button>
            </section>
          )}

          {/* FOOTER */}
          <footer className="mt-10 border-t border-slate-200 py-5 text-center text-[11px] text-slate-400">
            CONTIFLOW © 2026 | Digital Physics Learning
          </footer>

        </div>
      </main>
    </div>
  );
}

export default App;
