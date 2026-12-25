import {
  PrismaClient,
  EventCategory,
  RegistrationStatus,
  SeatStatus,
} from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

try {
  process.loadEnvFile?.('.env');
  process.loadEnvFile?.('.env.local');
} catch {
  // Ignore if .env is not present
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL must be set to run seed.');
}

const prisma = new PrismaClient({ adapter: new PrismaMariaDb(connectionString) });

const PARTICIPANT_NAMES = [
  'Andi Pratama', 'Budi Santoso', 'Citra Lestari', 'Dewi Anggraini',
  'Eko Wijaya', 'Fajar Nugroho', 'Gita Permata', 'Hendra Kusuma',
  'Indah Sari', 'Joko Susilo', 'Kartika Putri', 'Lukman Hakim',
  'Maya Puspita', 'Nanda Saputra', 'Olivia Tan', 'Putra Mahendra',
  'Qori Ramadhan', 'Rina Hartati', 'Satrio Wibowo', 'Tari Wulandari',
  'Umar Faruq', 'Vina Melati', 'Wahyu Hidayat', 'Xena Natalia',
  'Yoga Prasetyo', 'Zahra Aulia', 'Bagas Aditya', 'Clara Wijaya',
  'Dimas Kurniawan', 'Elena Putri', 'Farhan Akbar', 'Grace Halim',
];

const ORGANIZATIONS = [
  'Tokopedia', 'Gojek', 'Traveloka', 'Bukalapak', 'Xendit', 'Bibit',
  'Ruangguru', 'Halodoc', 'ITB Bandung', 'UI Depok', 'UGM Yogyakarta', 'Freelance Studio',
];

async function main() {
  console.log('Seeding KieeraFest database...');
  const passwordHash = await bcrypt.hash('KieeraDemo123!', 10);

  // 1. Organizers
  const org1 = await prisma.user.upsert({
    where: { email: 'organizer1@kieerafest.id' },
    update: {},
    create: {
      email: 'organizer1@kieerafest.id',
      passwordHash,
      fullName: 'Raka Mahendra',
      role: 'organizer',
      organization: 'KieeraLabs',
      phone: '081210001001',
    },
  });

  const org2 = await prisma.user.upsert({
    where: { email: 'organizer2@kieerafest.id' },
    update: {},
    create: {
      email: 'organizer2@kieerafest.id',
      passwordHash,
      fullName: 'Nadia Larasati',
      role: 'organizer',
      organization: 'Nusantara Creative',
      phone: '081210001002',
    },
  });

  // 2. 32 Participants
  const participants = [];
  for (let i = 0; i < 32; i++) {
    const idx = i + 1;
    const email = `peserta${String(idx).padStart(2, '0')}@example.com`;
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        passwordHash,
        fullName: PARTICIPANT_NAMES[i],
        role: 'participant',
        organization: ORGANIZATIONS[i % ORGANIZATIONS.length],
        phone: `0813${String(10000000 + idx * 1234).padStart(8, '0')}`,
      },
    });
    participants.push(user);
  }

  // Clear existing events/registrations for idempotent re-seed
  await prisma.checkInLog.deleteMany();
  await prisma.registration.deleteMany();
  await prisma.seat.deleteMany();
  await prisma.ticketTier.deleteMany();
  await prisma.eventSession.deleteMany();
  await prisma.speaker.deleteMany();
  await prisma.event.deleteMany();

  // 3. Seed 5 Events + Speakers + Sessions + Tiers + Seats
  const ev1 = await prisma.event.create({
    data: {
      organizerId: org1.id,
      slug: 'kieeratech-summit-2027',
      title: 'KieeraTech Summit 2027',
      subtitle: 'Konferensi Rekayasa Perangkat Lunak, Cloud & AI Terbesar di Jakarta',
      description:
        'Bergabunglah bersama 1.000+ software engineer, architect, dan AI builder untuk membahas arsitektur sistem terdistribusi, edge computing, dan pengembangan produk AI skala produksi selama dua hari penuh.',
      category: EventCategory.Technology,
      status: 'published',
      isFeatured: true,
      coverImageUrl:
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      venueName: 'Jakarta Convention Center (Hall A)',
      venueAddress: 'Jl. Gatot Subroto No.1, Senayan',
      city: 'Jakarta',
      startDate: new Date('2027-02-14T08:30:00+07:00'),
      endDate: new Date('2027-02-15T17:30:00+07:00'),
      totalQuota: 120,
      hasSeatMap: true,
    },
  });

  const ev2 = await prisma.event.create({
    data: {
      organizerId: org2.id,
      slug: 'nusantara-design-systems-conf',
      title: 'Nusantara Design Systems Conf',
      subtitle: 'Menyatukan Desain Produk, Aksesibilitas, dan Token Sistem Modern',
      description:
        'Dua hari eksplorasi mendalam tentang design tokens, komponen aksesibel WCAG, motion choreography, dan kolaborasi antara product designer dan frontend engineer.',
      category: EventCategory.Design,
      status: 'published',
      isFeatured: true,
      coverImageUrl:
        'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
      venueName: 'Gedung Sate Convention Hall',
      venueAddress: 'Jl. Diponegoro No.22, Citarum',
      city: 'Bandung',
      startDate: new Date('2027-03-06T09:00:00+07:00'),
      endDate: new Date('2027-03-07T17:00:00+07:00'),
      totalQuota: 80,
      hasSeatMap: true,
    },
  });

  const ev3 = await prisma.event.create({
    data: {
      organizerId: org1.id,
      slug: 'founder-growth-forum-id',
      title: 'Founder & Growth Forum ID',
      subtitle: 'Strategi Ekspansi Startup, Unit Economics & Pendanaan Seri A',
      description:
        'Forum eksklusif bagi pendiri startup, operator produk, dan investor untuk membedah studi kasus pertumbuhan berkelanjutan di pasar Asia Tenggara.',
      category: EventCategory.Business,
      status: 'published',
      isFeatured: true,
      coverImageUrl:
        'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
      venueName: 'Shangri-La Grand Ballroom',
      venueAddress: 'Jl. Mayjen Sungkono No.120',
      city: 'Surabaya',
      startDate: new Date('2027-03-20T09:00:00+07:00'),
      endDate: new Date('2027-03-20T18:00:00+07:00'),
      totalQuota: 60,
      hasSeatMap: true,
    },
  });

  const ev4 = await prisma.event.create({
    data: {
      organizerId: org2.id,
      slug: 'indie-sound-visual-art-fest',
      title: 'Indie Sound & Visual Art Fest',
      subtitle: 'Festival Musik Eksperimental, Instalasi Cahaya & Pasar Kreatif',
      description:
        'Nikmati pertunjukan audio-visual imersif dari musisi independen dan seniman media baru di ruang terbuka hijau Yogyakarta.',
      category: EventCategory.MusicAndArts,
      status: 'published',
      isFeatured: false,
      coverImageUrl:
        'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=80',
      venueName: 'Taman Budaya Yogyakarta',
      venueAddress: 'Jl. Sriwedani No.1, Ngupasan',
      city: 'Yogyakarta',
      startDate: new Date('2027-04-10T14:00:00+07:00'),
      endDate: new Date('2027-04-11T22:00:00+07:00'),
      totalQuota: 200,
      hasSeatMap: false,
    },
  });

  const ev5 = await prisma.event.create({
    data: {
      organizerId: org1.id,
      slug: 'fullstack-ai-engineering-workshop',
      title: 'Full-Stack AI Engineering Workshop',
      subtitle: 'Hands-On Next.js, Vector Search & Evaluasi Agen LLM',
      description:
        'Workshop intensif satu hari membangun aplikasi AI end-to-end dengan arsitektur streaming, structured output, dan pengujian otomatis.',
      category: EventCategory.Workshop,
      status: 'published',
      isFeatured: false,
      coverImageUrl:
        'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
      venueName: 'KieeraHub Co-Working Space',
      venueAddress: 'Jl. Kemang Raya No.45',
      city: 'Jakarta',
      startDate: new Date('2027-04-24T09:00:00+07:00'),
      endDate: new Date('2027-04-24T17:00:00+07:00'),
      totalQuota: 40,
      hasSeatMap: true,
    },
  });

  // Speakers & Sessions
  const [sp1, sp2, sp3, sp4, sp5, sp6, sp7, sp8] = await Promise.all([
    prisma.speaker.create({ data: { eventId: ev1.id, name: 'Dr. Aris Wibowo', roleTitle: 'VP of Infrastructure', company: 'NusaCloud', bio: 'Memimpin arsitektur multi-region cloud untuk 40 juta pengguna aktif.', sortOrder: 1 } }),
    prisma.speaker.create({ data: { eventId: ev1.id, name: 'Sinta Dewi', roleTitle: 'Principal AI Engineer', company: 'Karsa AI', bio: 'Peneliti terapan LLM evaluation dan agentic workflows.', sortOrder: 2 } }),
    prisma.speaker.create({ data: { eventId: ev1.id, name: 'Bima Pratama', roleTitle: 'Staff Frontend Architect', company: 'LayarTech', bio: 'Kontributor open-source React dan performa web.', sortOrder: 3 } }),
    prisma.speaker.create({ data: { eventId: ev2.id, name: 'Maya Kusuma', roleTitle: 'Head of Design Systems', company: 'RuangKarya', bio: 'Membangun sistem desain lintas platform untuk 12 lini produk.', sortOrder: 1 } }),
    prisma.speaker.create({ data: { eventId: ev2.id, name: 'Reza Pahlevi', roleTitle: 'Motion & Interaction Lead', company: 'Studio Aksara', bio: 'Spesialis micro-interaction dan aksesibilitas web.', sortOrder: 2 } }),
    prisma.speaker.create({ data: { eventId: ev3.id, name: 'Hendra Tanoto', roleTitle: 'Managing Partner', company: 'Archipelago Ventures', bio: 'Investor tahap awal di lebih dari 25 startup teknologi Asia Tenggara.', sortOrder: 1 } }),
    prisma.speaker.create({ data: { eventId: ev4.id, name: 'Senja & Cahaya', roleTitle: 'Audio-Visual Collective', company: 'Jogja New Media', bio: 'Kolektif seni suara dan proyeksi pemetaan arsitektur.', sortOrder: 1 } }),
    prisma.speaker.create({ data: { eventId: ev5.id, name: 'Damar Setiawan', roleTitle: 'Lead AI Instructor', company: 'KieeraLabs', bio: 'Praktisi full-stack TypeScript dan sistem RAG produksi.', sortOrder: 1 } }),
  ]);

  await prisma.eventSession.createMany({
    data: [
      { eventId: ev1.id, speakerId: sp1.id, dayNumber: 1, sessionDate: new Date('2027-02-14'), startTime: '09:00', endTime: '10:30', title: 'Keynote: Resilient Systems at 100k RPS', description: 'Pelajaran nyata menjaga latensi rendah dan zero-downtime deployment.', room: 'Main Hall A', track: 'Architecture' },
      { eventId: ev1.id, speakerId: sp2.id, dayNumber: 1, sessionDate: new Date('2027-02-14'), startTime: '11:00', endTime: '12:30', title: 'Production Agentic Workflows & Evals', description: 'Membangun pipeline evaluasi otomatis untuk agen AI di produksi.', room: 'Main Hall A', track: 'AI & Data' },
      { eventId: ev1.id, speakerId: sp3.id, dayNumber: 2, sessionDate: new Date('2027-02-15'), startTime: '09:30', endTime: '11:00', title: 'React Server Components & Streaming UX', description: 'Optimasi Core Web Vitals untuk aplikasi web berskala besar.', room: 'Stage B', track: 'Frontend' },
      { eventId: ev2.id, speakerId: sp4.id, dayNumber: 1, sessionDate: new Date('2027-03-06'), startTime: '09:30', endTime: '11:00', title: 'Multi-Brand Design Tokens Architecture', description: 'Mengelola tema, kontras, dan konsistensi antar produk.', room: 'Sate Hall', track: 'Systems' },
      { eventId: ev2.id, speakerId: sp5.id, dayNumber: 2, sessionDate: new Date('2027-03-07'), startTime: '10:00', endTime: '11:30', title: 'Accessible Motion with Framer Motion', description: 'Menghormati prefers-reduced-motion tanpa kehilangan karakter brand.', room: 'Sate Hall', track: 'Motion' },
      { eventId: ev3.id, speakerId: sp6.id, dayNumber: 1, sessionDate: new Date('2027-03-20'), startTime: '10:00', endTime: '11:30', title: 'Unit Economics Before Scaling', description: 'Metrik penting yang dicari investor Seri A di 2027.', room: 'Grand Ballroom', track: 'Growth' },
      { eventId: ev4.id, speakerId: sp7.id, dayNumber: 1, sessionDate: new Date('2027-04-10'), startTime: '19:00', endTime: '21:30', title: 'Opening Audio-Visual Projection Mapping', description: 'Pertunjukan pembuka di panggung utama Taman Budaya.', room: 'Outdoor Stage', track: 'Live Art' },
      { eventId: ev5.id, speakerId: sp8.id, dayNumber: 1, sessionDate: new Date('2027-04-24'), startTime: '09:30', endTime: '16:30', title: 'Building & Evaluating Full-Stack AI Apps', description: 'Sesi praktik langsung dari nol hingga deployment.', room: 'Lab Alpha', track: 'Hands-On' },
    ],
  });

  // Ticket Tiers
  const t1Reg = await prisma.ticketTier.create({ data: { eventId: ev1.id, name: 'Regular Pass', description: 'Akses penuh 2 hari konferensi & area eksibisi.', priceIdr: 450000, quota: 90, benefits: ['Akses semua sesi 2 hari', 'E-Certificate', 'Makan siang & coffee break'], sortOrder: 1 } });
  const t1Vip = await prisma.ticketTier.create({ data: { eventId: ev1.id, name: 'VIP Summit Pass', description: 'Kursi baris depan, akses lounge pembicara & makan malam networking.', priceIdr: 1250000, quota: 30, benefits: ['Kursi zona VIP baris depan', 'VIP Lounge & Speaker Dinner', 'Merchandise eksklusif'], sortOrder: 2 } });
  const t2Free = await prisma.ticketTier.create({ data: { eventId: ev2.id, name: 'Community Pass', description: 'Tiket gratis untuk pelajar dan komunitas desain.', priceIdr: 0, quota: 40, benefits: ['Akses sesi utama Hari 1 & 2', 'E-Certificate'], sortOrder: 1 } });
  const t2Pro = await prisma.ticketTier.create({ data: { eventId: ev2.id, name: 'Pro Designer Pass', description: 'Akses penuh termasuk sesi klinik portofolio & design token kit.', priceIdr: 350000, quota: 40, benefits: ['Akses semua sesi', 'Design Token Starter Kit', 'Klinik portofolio 1-on-1'], sortOrder: 2 } });
  const t3Reg = await prisma.ticketTier.create({ data: { eventId: ev3.id, name: 'Executive Pass', description: 'Akses forum, makan siang bisnis, dan direktori peserta.', priceIdr: 750000, quota: 60, benefits: ['Akses Grand Ballroom', 'Business Lunch', 'Networking Matchmaking'], sortOrder: 1 } });
  const t4Free = await prisma.ticketTier.create({ data: { eventId: ev4.id, name: 'Festival Free Entry', description: 'Masuk gratis ke area pameran dan panggung luar.', priceIdr: 0, quota: 150, benefits: ['Akses panggung utama', 'Pasar kreatif & instalasi'], sortOrder: 1 } });
  const t4Vip = await prisma.ticketTier.create({ data: { eventId: ev4.id, name: 'Backstage & Print Pack', description: 'Akses area dekat panggung dan poster edisi terbatas.', priceIdr: 150000, quota: 50, benefits: ['Zona depan panggung', 'Art Print edisi terbatas'], sortOrder: 2 } });
  const t5Ws = await prisma.ticketTier.create({ data: { eventId: ev5.id, name: 'Workshop Seat', description: 'Termasuk modul kode, kredit API sandbox, dan makan siang.', priceIdr: 550000, quota: 40, benefits: ['Starter repo & modul', 'Sandbox API credits', 'Sertifikat kelulusan'], sortOrder: 1 } });

  // Seats
  const seatData: Array<{ eventId: string; zone: string; rowLabel: string; seatNumber: number; seatCode: string }> = [];
  for (let i = 1; i <= 8; i++) {
    seatData.push({ eventId: ev1.id, zone: 'VIP', rowLabel: 'A', seatNumber: i, seatCode: `VIP-A${i}` });
    seatData.push({ eventId: ev1.id, zone: 'Regular', rowLabel: 'B', seatNumber: i, seatCode: `REG-B${i}` });
    seatData.push({ eventId: ev1.id, zone: 'Regular', rowLabel: 'C', seatNumber: i, seatCode: `REG-C${i}` });
    seatData.push({ eventId: ev3.id, zone: 'Executive', rowLabel: 'A', seatNumber: i, seatCode: `EXE-A${i}` });
    seatData.push({ eventId: ev3.id, zone: 'Executive', rowLabel: 'B', seatNumber: i, seatCode: `EXE-B${i}` });
    seatData.push({ eventId: ev5.id, zone: 'Lab', rowLabel: 'A', seatNumber: i, seatCode: `LAB-A${i}` });
    seatData.push({ eventId: ev5.id, zone: 'Lab', rowLabel: 'B', seatNumber: i, seatCode: `LAB-B${i}` });
  }
  for (let i = 1; i <= 10; i++) {
    seatData.push({ eventId: ev2.id, zone: 'Pro', rowLabel: 'A', seatNumber: i, seatCode: `PRO-A${i}` });
    seatData.push({ eventId: ev2.id, zone: 'Community', rowLabel: 'B', seatNumber: i, seatCode: `COM-B${i}` });
  }
  await prisma.seat.createMany({ data: seatData });

  const allSeats = await prisma.seat.findMany();
  const findSeat = (eventId: string, code: string) =>
    allSeats.find((s) => s.eventId === eventId && s.seatCode === code);

  // 4. 32 Registrations
  const eventCounts: Record<string, number> = {};
  const tierCounts: Record<string, number> = {};

  for (let i = 0; i < 32; i++) {
    const idx = i + 1;
    const p = participants[i];
    let eventId = ev1.id;
    let tier = t1Reg;
    let seat = undefined;

    if (idx <= 10) {
      eventId = ev1.id;
      if (idx <= 4) {
        tier = t1Vip;
        seat = findSeat(ev1.id, `VIP-A${idx}`);
      } else {
        tier = t1Reg;
        seat = findSeat(ev1.id, `REG-B${idx - 4}`);
      }
    } else if (idx <= 18) {
      eventId = ev2.id;
      if (idx <= 14) {
        tier = t2Pro;
        seat = findSeat(ev2.id, `PRO-A${idx - 10}`);
      } else {
        tier = t2Free;
        seat = findSeat(ev2.id, `COM-B${idx - 14}`);
      }
    } else if (idx <= 23) {
      eventId = ev3.id;
      tier = t3Reg;
      seat = findSeat(ev3.id, `EXE-A${idx - 18}`);
    } else if (idx <= 28) {
      eventId = ev4.id;
      tier = idx <= 26 ? t4Free : t4Vip;
    } else {
      eventId = ev5.id;
      tier = t5Ws;
      seat = findSeat(ev5.id, `LAB-A${idx - 28}`);
    }

    let status: RegistrationStatus = RegistrationStatus.confirmed;
    if ([3, 7, 12, 19, 25, 30].includes(idx)) {
      status = RegistrationStatus.checked_in;
    } else if ([10, 28].includes(idx)) {
      status = RegistrationStatus.cancelled;
    }

    const assignedSeatId = status === 'cancelled' ? null : (seat?.id ?? null);

    await prisma.registration.create({
      data: {
        eventId,
        participantId: p.id,
        ticketTierId: tier.id,
        seatId: assignedSeatId,
        ticketCode: `KF-2612-${String(idx).padStart(4, '0')}A`,
        qrToken: `seed-qr-${String(idx).padStart(4, '0')}-${crypto.createHash('md5').update(String(idx)).digest('hex').slice(0, 12)}`,
        attendeeName: p.fullName,
        attendeeEmail: p.email,
        attendeeOrg: p.organization,
        totalPaidIdr: tier.priceIdr,
        status,
        checkedInAt: status === 'checked_in' ? new Date(Date.now() - 7200_000) : null,
        cancelledAt: status === 'cancelled' ? new Date(Date.now() - 86400_000) : null,
        createdAt: new Date(Date.now() - ((32 - idx) % 10) * 86400_000),
      },
    });

    if (assignedSeatId) {
      await prisma.seat.update({
        where: { id: assignedSeatId },
        data: { status: SeatStatus.booked },
      });
    }

    if (status !== 'cancelled') {
      eventCounts[eventId] = (eventCounts[eventId] ?? 0) + 1;
      tierCounts[tier.id] = (tierCounts[tier.id] ?? 0) + 1;
    }
  }

  for (const [eventId, count] of Object.entries(eventCounts)) {
    await prisma.event.update({
      where: { id: eventId },
      data: { registeredCount: count },
    });
  }

  for (const [tierId, count] of Object.entries(tierCounts)) {
    await prisma.ticketTier.update({
      where: { id: tierId },
      data: { soldCount: count },
    });
  }

  console.log('Seeded 5 events, 2 organizers, 32 participants, and 32 registrations.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
