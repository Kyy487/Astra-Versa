export type WorkshopTaskStatus = "completed" | "in-progress" | "upcoming";

export type WorkshopActivity =
  | "assembly-lead"
  | "assembly-fetch"
  | "design-print"
  | "monitor-dev"
  | "diagnose"
  | "research-board";

export type WorkshopStation = "assembly" | "fabrication" | "developer" | "diagnostic";

export type WorkshopSkillIcon =
  | "cad"
  | "assembly"
  | "sensor"
  | "wrench"
  | "design"
  | "print"
  | "code"
  | "telemetry"
  | "dashboard"
  | "database"
  | "server"
  | "research"
  | "mission"
  | "lead"
  | "diagnostic"
  | "monitor"
  | "calibration";

export type WorkshopOnSiteIcon = "assembly" | "calibration" | "design" | "monitor" | "diagnostic" | "research";

export type WorkshopTask = {
  id: string;
  title: string;
  description: string;
  status: WorkshopTaskStatus;
  progress: number;
};

export type WorkshopSkill = {
  label: string;
  icon: WorkshopSkillIcon;
};

export type WorkshopOnSiteRole = {
  label: string;
  icon: WorkshopOnSiteIcon;
};

export type WorkshopMember = {
  id: string;
  name: string;
  nrp?: string;
  cohortYear?: string;
  instagram?: string;
  whatsapp?: string;
  linkedin?: string;
  photo?: string;
  skills?: WorkshopSkill[];
  isOnline?: boolean;
  onSiteRole?: WorkshopOnSiteRole[];
  contribution?: string;
  quote?: string;
  quoteBy?: string;
  role: string;
  division: string;
  workstation: string;
  status: string;
  activeTaskSummary: string;
  hardwareHandled: string[];
  bio: string;
  tasks: WorkshopTask[];
  activity: WorkshopActivity;
  station: WorkshopStation;
  position: [number, number];
  facing: number;
  shirt: string;
  accent: string;
};

export const WORKSHOP_TEAM: WorkshopMember[] = [
  {
    id: "Perakit",
    whatsapp: "https://wa.me/6281200000001",
    linkedin: "https://linkedin.com/in/fathan-kairu",
    skills: [
      { label: "CAD Mechanical", icon: "cad" },
      { label: "Assembly", icon: "assembly" },
      { label: "Propulsion Setup", icon: "wrench" },
      { label: "Troubleshooting", icon: "sensor" },
    ],
    isOnline: true,
    onSiteRole: [
      { label: "Airframe Assembly", icon: "assembly" },
      { label: "Hardware Integration", icon: "calibration" },
    ],
    contribution: "Memimpin perakitan rangka Astra-01 dan memastikan setiap sambungan mekanis siap untuk tahap kalibrasi.",
    quote: "Presisi di meja perakitan adalah fondasi penerbangan yang aman.",
    quoteBy: "Fathan Kairu",
    name: "Fathan Kairu",
    nrp: "5026231001",
    cohortYear: "2023",
    instagram: "@fathan.k",
    photo: "/assets/team/Fathan.jpeg",
    role: "Mechanical engineer",
    division: "Perakitan Rangka",
    workstation: "Meja Perakitan Bersama 01",
    status: "Aktif",
    activeTaskSummary: "Memasang bracket dan mengencangkan baut rangka Astra-01 di meja bersama.",
    hardwareHandled: ["Astra-01 Airframe", "Propulsion Mount", "Assembly Jig"],
    bio: "Fathan memastikan setiap rangka drone stabil sebelum masuk ke tahap kalibrasi.",
    tasks: [
      {
        id: "rangka-01",
        title: "Merakit rangka utama",
        description: "Menyusun frame, dudukan motor, dan penguat sambungan.",
        status: "completed",
        progress: 100,
      },
      {
        id: "propulsi-01",
        title: "Menyelaraskan propulsi",
        description: "Mengatur empat motor dan memeriksa keseimbangan baling-baling.",
        status: "in-progress",
        progress: 72,
      },
      {
        id: "guard-01",
        title: "Memasang pelindung rotor",
        description: "Menambah pelindung rotor untuk uji terbang di area bengkel.",
        status: "upcoming",
        progress: 10,
      },
    ],
    activity: "assembly-lead",
    station: "assembly",
    position: [-6, -3.15],
    facing: 0,
    shirt: "#f26a1b",
    accent: "#16211c",
  },
  {
    id: "avionik",
    whatsapp: "https://wa.me/6281200000002",
    linkedin: "https://linkedin.com/in/najwa-hikmatyar",
    skills: [
      { label: "Flight Controller", icon: "sensor" },
      { label: "IMU Calibration", icon: "wrench" },
      { label: "Sensor Check", icon: "telemetry" },
      { label: "Avionik Wiring", icon: "assembly" },
    ],
    isOnline: true,
    onSiteRole: [
      { label: "Avionics Calibration", icon: "calibration" },
      { label: "Sensor Validation", icon: "diagnostic" },
    ],
    contribution: "Menangani kalibrasi flight controller dan validasi sensor agar orientasi drone tetap stabil saat misi.",
    quote: "Data sensor yang bersih membuat keputusan terbang lebih tenang.",
    quoteBy: "Najwa Hikmatyar",
    name: "Najwa Hikmatyar",
    nrp: "5026231002",
    cohortYear: "2023",
    instagram: "@najwa.h",
    photo: "/assets/team/Najwa.JPG",
    role: "Teknisi pengecekan drone",
    division: "Kalibrasi Flight Controller & Avionik",
    workstation: "Meja Perakitan Bersama 01",
    status: "Aktif",
    activeTaskSummary: "Mengambil modul dari side tray lalu memasang flight controller ke drone.",
    hardwareHandled: ["Flight Controller", "IMU Sensor", "Side Tray Module"],
    bio: "Najwa menjaga kestabilan orientasi dan sinyal sensor sebelum drone diuji.",
    tasks: [
      {
        id: "fetch-01",
        title: "Ambil modul dari tray",
        description: "Mengambil modul avionik dari side tray dan membawanya ke meja perakitan.",
        status: "completed",
        progress: 100,
      },
      {
        id: "imu-01",
        title: "Kalibrasi IMU",
        description: "Menyesuaikan accelerometer dan gyroscope pada posisi netral.",
        status: "in-progress",
        progress: 64,
      },
      {
        id: "gps-01",
        title: "Cek sinyal GPS",
        description: "Memastikan fix satelit terbaca sebelum misi reboisasi.",
        status: "completed",
        progress: 100,
      },
      {
        id: "esc-01",
        title: "Uji respons ESC",
        description: "Mencatat respons motor dari throttle rendah hingga menengah.",
        status: "upcoming",
        progress: 18,
      },
    ],
    activity: "assembly-fetch",
    station: "assembly",
    position: [-4.4, -3.15],
    facing: 0,
    shirt: "#4c86b8",
    accent: "#ffffff",
  },
  {
    id: "payload",
    whatsapp: "https://wa.me/6281200000003",
    linkedin: "https://linkedin.com/in/gathan-fairu",
    skills: [
      { label: "UI/UX Design", icon: "design" },
      { label: "3D Printing", icon: "print" },
      { label: "Prototyping", icon: "assembly" },
      { label: "Payload Design", icon: "cad" },
    ],
    isOnline: true,
    onSiteRole: [
      { label: "Payload Prototyping", icon: "design" },
      { label: "3D Print Ops", icon: "assembly" },
    ],
    contribution: "Merancang dan memvalidasi modul payload seeder agar distribusi benih konsisten dan mudah dirawat.",
    quote: "Desain yang baik adalah desain yang tetap bekerja di lapangan.",
    quoteBy: "Gathan Fairu",
    name: "Gathan Fairu",
    nrp: "5026231003",
    cohortYear: "2024",
    instagram: "@gathan.f",
    photo: "",
    role: "UI/UX Designer",
    division: "Sistem Penabur Benih / Payload Seeder",
    workstation: "Pojok UI/UX & 3D Print",
    status: "Aktif",
    activeTaskSummary: "Mengetik di laptop sambil memantau housing seeder yang sedang dicetak.",
    hardwareHandled: ["Astra-01 Seeder Payload", "3D Printed Housing", "Print Profile"],
    bio: "Gathan menerjemahkan kebutuhan lapangan menjadi modul penabur yang mudah dikalibrasi.",
    tasks: [
      {
        id: "print-01",
        title: "Cetak housing seeder",
        description: "Menjalankan profil cetak untuk housing ringan di 3D printer pojok lab.",
        status: "in-progress",
        progress: 47,
      },
      {
        id: "seeder-01",
        title: "Rangkai modul seeder",
        description: "Memasang hopper, relay, dan jalur keluaran benih.",
        status: "completed",
        progress: 100,
      },
      {
        id: "drop-01",
        title: "Uji jatuh benih",
        description: "Mengukur konsistensi jatuh pada beberapa ketinggian.",
        status: "in-progress",
        progress: 58,
      },
      {
        id: "map-01",
        title: "Petakan titik tanam",
        description: "Menandai titik tanam prioritas untuk misi pertama.",
        status: "upcoming",
        progress: 24,
      },
    ],
    activity: "design-print",
    station: "fabrication",
    position: [-6.9, 0.8],
    facing: 0,
    shirt: "#5f8f6f",
    accent: "#ffffff",
  },
  {
    id: "telemetri",
    whatsapp: "https://wa.me/6283130565795",
    linkedin: "www.linkedin.com/in/riezky-dwi-421339389",
    skills: [
      { label: "Frontend Development", icon: "code" },
      { label: "Mobile App", icon: "dashboard" },
      { label: "Database Management", icon: "database" },
      { label: "Website Development", icon: "code" },
    ],
    isOnline: true,
    onSiteRole: [
      { label: "Ground Control", icon: "monitor" },
      { label: "Telemetri MQTT", icon: "calibration" },
    ],
    contribution: "Membangun antarmuka command center dan alur telemetri agar status misi terbaca cepat oleh tim.",
    quote: "Antarmuka yang jelas membantu tim membuat keputusan yang tepat waktu.",
    quoteBy: "Moch Riezky Dwi Kuswanto",
    name: "Moch Riezky Dwi Kuswanto",
    nrp: "152024133",
    cohortYear: "2024",
    instagram: "@rzkydk_24",
    photo: "/assets/team/Riezky.JPG",
    role: "Website developer & Mobile app developer",
    division: "Ground Control & Telemetri MQTT",
    workstation: "Dinding Monitor Developer 04",
    status: "Aktif",
    activeTaskSummary: "Memantau telemetri MQTT dan memindahkan status ke dua monitor dinding.",
    hardwareHandled: ["MAVLink / Telemetry Node", "Dual Monitor Dashboard", "Status Card"],
    bio: "Riezky menghubungkan data drone ke antarmuka yang dibaca tim lapangan.",
    tasks: [
      {
        id: "mqtt-01",
        title: "Hubungkan topik MQTT",
        description: "Memetakan status baterai, ketinggian, dan posisi ke dashboard.",
        status: "completed",
        progress: 100,
      },
      {
        id: "ui-01",
        title: "Rapikan kartu status",
        description: "Menyusun kartu status agar mudah dibaca saat misi berjalan.",
        status: "in-progress",
        progress: 76,
      },
      {
        id: "alert-01",
        title: "Tambah peringatan sinyal",
        description: "Menandai koneksi telemetri yang mulai tidak stabil.",
        status: "upcoming",
        progress: 12,
      },
    ],
    activity: "monitor-dev",
    station: "developer",
    position: [4.85, -5.55],
    facing: Math.PI,
    shirt: "#2f9e5e",
    accent: "#16211c",
  },
  {
    id: "diagnostik",
    whatsapp: "https://wa.me/6281200000005",
    linkedin: "https://linkedin.com/in/zakhwa-am",
    skills: [
      { label: "Mission Planning", icon: "mission" },
      { label: "Flight Test", icon: "diagnostic" },
      { label: "Diagnostics", icon: "sensor" },
      { label: "Team Coordination", icon: "lead" },
    ],
    isOnline: true,
    onSiteRole: [
      { label: "Mission Diagnostics", icon: "diagnostic" },
      { label: "Flight Readiness", icon: "monitor" },
    ],
    contribution: "Memimpin evaluasi kesiapan terbang dan memastikan setiap anomali ditangani sebelum drone dikerahkan.",
    quote: "Keputusan misi harus lahir dari data, bukan asumsi.",
    quoteBy: "Zakhwa Aliya Maryam",
    name: "Zakhwa Aliya Maryam",
    nrp: "5026231005",
    cohortYear: "2023",
    instagram: "@zakhwa.am",
    photo: "/assets/team/Zakhwa.JPG",
    role: "Pimpinan Divisi Drone",
    division: "Uji Terbang & Diagnostik",
    workstation: "Meja Diagnostik 05",
    status: "Aktif",
    activeTaskSummary: "Meninjau log di monitor diagnostik dan menandai anomali sebelum uji terbang.",
    hardwareHandled: ["Diagnostic Monitor", "Mission Planner", "Flight Log"],
    bio: "Zakhwa menjaga keputusan uji terbang tetap berbasis data yang terbaca.",
    tasks: [
      {
        id: "log-01",
        title: "Tinjau log penerbangan",
        description: "Membaca catatan gyro, GPS, dan drop sebelum uji lanjutan.",
        status: "in-progress",
        progress: 68,
      },
      {
        id: "check-01",
        title: "Tandatangani checklist",
        description: "Mengesahkan checklist kesiapan drone untuk uji terbang.",
        status: "completed",
        progress: 100,
      },
      {
        id: "flight-01",
        title: "Jadwalkan uji terbang",
        description: "Menentukan jendela uji ketika kondisi lapangan aman.",
        status: "upcoming",
        progress: 20,
      },
    ],
    activity: "diagnose",
    station: "diagnostic",
    position: [0.8, -3.15],
    facing: 0,
    shirt: "#16211c",
    accent: "#f26a1b",
  },
  {
    id: "backend",
    whatsapp: "https://wa.me/6281200000006",
    linkedin: "https://linkedin.com/in/farhan-kamil",
    skills: [
      { label: "Backend API", icon: "server" },
      { label: "Database", icon: "database" },
      { label: "Telemetry Logging", icon: "telemetry" },
      { label: "System Reliability", icon: "code" },
    ],
    isOnline: true,
    onSiteRole: [
      { label: "Backend Reliability", icon: "monitor" },
      { label: "Telemetry Logging", icon: "calibration" },
    ],
    contribution: "Menjaga pipeline data telemetri dan backend command center tetap stabil untuk kebutuhan pemantauan misi.",
    quote: "Sistem yang andal membuat tim bisa fokus pada misi, bukan pada gangguan.",
    quoteBy: "Farhan Kamil",
    name: "Farhan Kamil",
    nrp: "5026231006",
    cohortYear: "2023",
    instagram: "@farhan.k",
    photo: "/assets/team/Farhan.JPG",
    role: "Backend developer",
    division: "Ground Control & Telemetri MQTT",
    workstation: "Dinding Monitor Developer 06",
    status: "Aktif",
    activeTaskSummary: "Menjaga server rack dan memantau log API di dua monitor paling kanan.",
    hardwareHandled: ["Telemetry API", "Flight Log Store", "Dual Monitor Console"],
    bio: "Farhan memastikan data penerbangan tersimpan rapi dan dapat dipakai ulang.",
    tasks: [
      {
        id: "store-01",
        title: "Simpan log telemetri",
        description: "Menulis log penerbangan ke penyimpanan yang dapat diunduh.",
        status: "completed",
        progress: 100,
      },
      {
        id: "api-01",
        title: "Siapkan endpoint misi",
        description: "Menyiapkan payload misi untuk dipakai dashboard dan detail.",
        status: "in-progress",
        progress: 54,
      },
      {
        id: "retention-01",
        title: "Atur retensi log",
        description: "Menentukan batas penyimpanan log lama agar tetap ringan.",
        status: "upcoming",
        progress: 8,
      },
    ],
    activity: "monitor-dev",
    station: "developer",
    position: [6.65, -5.55],
    facing: Math.PI,
    shirt: "#e6a817",
    accent: "#2f9e5e",
  },
  {
    id: "adika",
    whatsapp: "https://wa.me/6281200000007",
    linkedin: "https://linkedin.com/in/adika-pratama",
    skills: [
      { label: "Drone Research", icon: "research" },
      { label: "Flight Data Analysis", icon: "telemetry" },
      { label: "Mission Planning", icon: "mission" },
      { label: "Documentation", icon: "design" },
    ],
    isOnline: true,
    onSiteRole: [
      { label: "Mission Research", icon: "research" },
      { label: "Data Analysis", icon: "monitor" },
    ],
    contribution: "Menganalisis kebutuhan misi dan data penerbangan untuk merumuskan rekomendasi uji yang lebih tepat sasaran.",
    quote: "Setiap data penerbangan adalah petunjuk untuk misi yang lebih baik.",
    quoteBy: "Adika Pratama",
    name: "Adika Pratama",
    nrp: "0000000000",
    cohortYear: "2024",
    instagram: "@adika.research",
    photo: "",
    role: "Drone Researcher",
    division: "Riset Drone & Operasi Lapangan",
    workstation: "Papan Proyek Lab",
    status: "Aktif",
    activeTaskSummary: "Mengkaji peta misi di whiteboard dan berdiskusi singkat dengan pimpinan divisi.",
    hardwareHandled: ["Flight Data Log", "Mission Planner", "Research Notebook"],
    bio: "Adika meneliti perilaku drone dan kebutuhan misi sebelum pengujian lapangan.",
    tasks: [
      {
        id: "research-01",
        title: "Analisis kebutuhan misi",
        description: "Membaca target proyek dan menandai kebutuhan riset drone.",
        status: "in-progress",
        progress: 62,
      },
      {
        id: "research-02",
        title: "Review data penerbangan",
        description: "Membandingkan hasil uji dengan target misi reboisasi.",
        status: "completed",
        progress: 100,
      },
      {
        id: "research-03",
        title: "Susun rekomendasi uji",
        description: "Menyiapkan catatan rekomendasi untuk uji terbang berikutnya.",
        status: "upcoming",
        progress: 18,
      },
    ],
    activity: "research-board",
    station: "diagnostic",
    position: [-0.9, -5.85],
    facing: Math.PI,
    shirt: "#4f8f6f",
    accent: "#e46b24",
  },
];

