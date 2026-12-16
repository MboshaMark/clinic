import "dotenv/config";
import { db } from "./index";
import {
  users,
  services,
  doctors,
  appointments,
  hciTeamMembers,
  blockedSlots,
} from "./schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { addDaysEat, DEMO_ACCOUNTS, getTodayEat } from "../lib/constants";

async function seed() {
  const demoAccountsOnly = process.argv.includes("--accounts-only");
  console.log("Seeding CarePoint Outpatient Clinic database...");
  const demoPasswordHash = await bcrypt.hash("DemoUser123!", 10);
  const demoAccountEmails = new Set(DEMO_ACCOUNTS.map((account) => account.email));

  // 1. Seed Users (4 demo roles + extra fictional demo patients)
  const userSeeds = [
    {
      email: "patient.demo@carepoint.example",
      fullName: "Amina Mwangi",
      phone: "+254 712 345 678",
      dateOfBirth: "1992-05-14",
      role: "patient",
    },
    {
      email: "reception.demo@carepoint.example",
      fullName: "Grace Wambui",
      phone: "+254 720 111 222",
      dateOfBirth: "1989-11-03",
      role: "receptionist",
    },
    {
      email: "doctor.demo@carepoint.example",
      fullName: "Dr. Wanjiku Mwangi",
      phone: "+254 722 333 444",
      dateOfBirth: "1984-02-19",
      role: "doctor",
    },
    {
      email: "admin.demo@carepoint.example",
      fullName: "Samuel Kiprop",
      phone: "+254 733 555 666",
      dateOfBirth: "1981-08-27",
      role: "admin",
    },
    {
      email: "david.ochieng@carepoint.example",
      fullName: "David Ochieng",
      phone: "+254 718 222 901",
      dateOfBirth: "1987-03-11",
      role: "patient",
    },
    {
      email: "faith.njoroge@carepoint.example",
      fullName: "Faith Njoroge",
      phone: "+254 725 890 123",
      dateOfBirth: "1995-09-22",
      role: "patient",
    },
    {
      email: "peter.kamau.patient@carepoint.example",
      fullName: "Peter Mutua",
      phone: "+254 711 456 789",
      dateOfBirth: "1976-12-04",
      role: "patient",
    },
  ];

  for (const u of userSeeds) {
    const isDemoAccount = demoAccountEmails.has(u.email);
    if (demoAccountsOnly && !isDemoAccount) continue;

    const userInsert = db
      .insert(users)
      .values({
        email: u.email,
        passwordHash: demoPasswordHash,
        fullName: u.fullName,
        phone: u.phone,
        dateOfBirth: u.dateOfBirth,
        role: u.role,
        isActive: true,
      });

    if (isDemoAccount) {
      await userInsert.onConflictDoUpdate({
        target: users.email,
        set: {
          passwordHash: demoPasswordHash,
          fullName: u.fullName,
          phone: u.phone,
          dateOfBirth: u.dateOfBirth,
          role: u.role,
          isActive: true,
        },
      });
    } else {
      await userInsert.onConflictDoNothing({ target: users.email });
    }
  }

  if (demoAccountsOnly) {
    console.log("Demo accounts seeded successfully!");
    process.exit(0);
  }

  const allUsers = await db.select().from(users);
  const byEmail = new Map(allUsers.map((u) => [u.email, u]));

  // 2. Seed Services (7 core outpatient services matching prompt)
  const serviceSeeds = [
    {
      slug: "general-consultation",
      name: "General Outpatient Consultation",
      category: "Primary Care",
      description:
        "Comprehensive adult outpatient evaluation for everyday health concerns, symptoms review, and care planning.",
      durationMinutes: 30,
      feeKes: 1500,
      iconName: "Stethoscope",
    },
    {
      slug: "family-healthcare",
      name: "Family Healthcare",
      category: "Family Medicine",
      description:
        "Coordinated preventive and continuity care tailored for households, parents, and elderly relatives.",
      durationMinutes: 40,
      feeKes: 2000,
      iconName: "Users",
    },
    {
      slug: "general-medical-checkup",
      name: "General Medical Check-up",
      category: "Preventive Care",
      description:
        "Routine wellness screening including blood pressure, BMI, lifestyle consultation, and basic vitals review.",
      durationMinutes: 45,
      feeKes: 2500,
      iconName: "ClipboardCheck",
    },
    {
      slug: "paediatric-consultation",
      name: "Paediatric Consultation",
      category: "Child Health",
      description:
        "Gentle, child-friendly outpatient appointments for infants, children, and adolescents including growth checks.",
      durationMinutes: 30,
      feeKes: 1800,
      iconName: "Baby",
    },
    {
      slug: "minor-illness-consultation",
      name: "Minor Illness Consultation",
      category: "Urgent Outpatient",
      description:
        "Same-day scheduling for non-emergency fevers, flu-like symptoms, mild allergies, headaches, and minor injuries.",
      durationMinutes: 20,
      feeKes: 1200,
      iconName: "Thermometer",
    },
    {
      slug: "basic-laboratory-services",
      name: "Basic Laboratory Services",
      category: "Diagnostics",
      description:
        "Scheduled sample collection for routine blood count, blood sugar, malaria screening, and urinalysis checks.",
      durationMinutes: 20,
      feeKes: 900,
      iconName: "FlaskConical",
    },
    {
      slug: "follow-up-consultation",
      name: "Follow-up Consultation",
      category: "Continuity of Care",
      description:
        "Scheduled review visit to discuss previous test results, recovery progress, or ongoing outpatient guidance.",
      durationMinutes: 20,
      feeKes: 1000,
      iconName: "CalendarCheck",
    },
  ];

  for (const s of serviceSeeds) {
    await db
      .insert(services)
      .values({ ...s, isActive: true })
      .onConflictDoNothing({ target: services.slug });
  }

  const allServices = await db.select().from(services);
  const serviceBySlug = new Map(allServices.map((s) => [s.slug, s]));

  // 3. Seed Doctors (4 clinicians matching generated portraits)
  const demoDoctorUserId =
    byEmail.get("doctor.demo@carepoint.example")?.id ?? null;

  const doctorSeeds = [
    {
      userId: demoDoctorUserId,
      fullName: "Dr. Wanjiku Mwangi",
      specialty: "General Outpatient & Primary Care",
      qualifications: "MBChB (UoN), Dip. Primary Care",
      bio: "Over 11 years supporting Nairobi families with approachable, clear outpatient consultations and preventive health guidance.",
      avatarUrl: "/images/doctor-wanjiku.webp",
      availableDays: "[1,2,3,4,5,6]",
      startTime: "08:30",
      endTime: "16:30",
      slotDurationMinutes: 30,
      isAvailable: true,
    },
    {
      userId: null,
      fullName: "Dr. James Kamau",
      specialty: "Family Medicine & Preventive Check-ups",
      qualifications: "MBChB, MMed (Family Medicine)",
      bio: "Dedicated to long-term household wellness, structured routine medical check-ups, and calm patient-centred communication.",
      avatarUrl: "/images/doctor-kamau.webp",
      availableDays: "[1,2,3,4,5]",
      startTime: "08:30",
      endTime: "17:00",
      slotDurationMinutes: 30,
      isAvailable: true,
    },
    {
      userId: null,
      fullName: "Dr. Esther Otieno",
      specialty: "Paediatric Outpatient Care",
      qualifications: "MBChB, MMed (Paediatrics)",
      bio: "Creates a warm, reassuring experience for parents and children during routine developmental checks and minor illness visits.",
      avatarUrl: "/images/doctor-otieno.webp",
      availableDays: "[1,2,3,4,5,6]",
      startTime: "09:00",
      endTime: "17:00",
      slotDurationMinutes: 30,
      isAvailable: true,
    },
    {
      userId: null,
      fullName: "Dr. Daniel Njoroge",
      specialty: "Diagnostics & Follow-up Care",
      qualifications: "MBChB, Cert. Clinical Diagnostics",
      bio: "Coordinates basic laboratory screenings, minor illness consultations, and timely follow-up reviews with minimal wait times.",
      avatarUrl: "/images/doctor-daniel.webp",
      availableDays: "[1,2,3,4,5]",
      startTime: "08:30",
      endTime: "16:30",
      slotDurationMinutes: 30,
      isAvailable: true,
    },
  ];

  const existingDoctorNames = new Set(
    (await db.select({ fullName: doctors.fullName }).from(doctors)).map(
      (doctor) => doctor.fullName
    )
  );

  for (const doctor of doctorSeeds) {
    if (!existingDoctorNames.has(doctor.fullName)) {
      await db.insert(doctors).values(doctor);
      existingDoctorNames.add(doctor.fullName);
    }
  }

  const allDoctors = await db.select().from(doctors);
  const doctorByName = new Map(allDoctors.map((doctor) => [doctor.fullName, doctor]));
  const doc1 = doctorByName.get("Dr. Wanjiku Mwangi");
  const doc2 = doctorByName.get("Dr. James Kamau");
  const doc3 = doctorByName.get("Dr. Esther Otieno");
  const doc4 = doctorByName.get("Dr. Daniel Njoroge");
  if (doc1 && demoDoctorUserId && doc1.userId === null) {
    await db
      .update(doctors)
      .set({ userId: demoDoctorUserId })
      .where(eq(doctors.id, doc1.id));
  }

  // 4. Seed realistic fictional Appointments relative to today (EAT)
  const today = getTodayEat();
  if (doc1 && doc2 && doc3 && doc4) {
    const patientDemo = byEmail.get("patient.demo@carepoint.example");
    const david = byEmail.get("david.ochieng@carepoint.example");
    const faith = byEmail.get("faith.njoroge@carepoint.example");
    const peter = byEmail.get("peter.kamau.patient@carepoint.example");

    const seedAppointments = [
      // Past appointments
      {
        referenceNo: "CP-2026-1001",
        patientUserId: patientDemo?.id ?? null,
        patientName: "Amina Mwangi",
        patientPhone: "+254 712 345 678",
        patientEmail: "patient.demo@carepoint.example",
        serviceId: serviceBySlug.get("general-medical-checkup")!.id,
        doctorId: doc1.id,
        appointmentDate: addDaysEat(today, -14),
        appointmentTime: "09:30",
        status: "completed",
        bookingSource: "online",
        reasonForVisit: "Annual wellness check-up (demo)",
        notes: "Completed on schedule.",
      },
      {
        referenceNo: "CP-2026-1002",
        patientUserId: david?.id ?? null,
        patientName: "David Ochieng",
        patientPhone: "+254 718 222 901",
        patientEmail: "david.ochieng@carepoint.example",
        serviceId: serviceBySlug.get("basic-laboratory-services")!.id,
        doctorId: doc4.id,
        appointmentDate: addDaysEat(today, -9),
        appointmentTime: "10:00",
        status: "completed",
        bookingSource: "walk_in",
        reasonForVisit: "Routine screening labs (demo)",
        notes: "Walk-in logged by reception.",
      },
      {
        referenceNo: "CP-2026-1003",
        patientUserId: faith?.id ?? null,
        patientName: "Faith Njoroge",
        patientPhone: "+254 725 890 123",
        patientEmail: "faith.njoroge@carepoint.example",
        serviceId: serviceBySlug.get("minor-illness-consultation")!.id,
        doctorId: doc3.id,
        appointmentDate: addDaysEat(today, -6),
        appointmentTime: "11:30",
        status: "cancelled",
        bookingSource: "online",
        reasonForVisit: "Mild cold symptoms (demo)",
        notes: "Cancelled by patient 24h in advance.",
      },
      {
        referenceNo: "CP-2026-1004",
        patientUserId: peter?.id ?? null,
        patientName: "Peter Mutua",
        patientPhone: "+254 711 456 789",
        patientEmail: "peter.kamau.patient@carepoint.example",
        serviceId: serviceBySlug.get("family-healthcare")!.id,
        doctorId: doc2.id,
        appointmentDate: addDaysEat(today, -3),
        appointmentTime: "14:00",
        status: "completed",
        bookingSource: "phone",
        reasonForVisit: "Family health review (demo)",
        notes: "Booked via phone by receptionist.",
      },
      // Today's appointments (for Receptionist, Doctor & Admin dashboards)
      {
        referenceNo: "CP-2026-1010",
        patientUserId: david?.id ?? null,
        patientName: "David Ochieng",
        patientPhone: "+254 718 222 901",
        patientEmail: "david.ochieng@carepoint.example",
        serviceId: serviceBySlug.get("general-consultation")!.id,
        doctorId: doc1.id,
        appointmentDate: today,
        appointmentTime: "09:00",
        status: "completed",
        bookingSource: "online",
        reasonForVisit: "Morning outpatient check (demo)",
        notes: "Checked in promptly.",
      },
      {
        referenceNo: "CP-2026-1011",
        patientUserId: faith?.id ?? null,
        patientName: "Faith Njoroge",
        patientPhone: "+254 725 890 123",
        patientEmail: "faith.njoroge@carepoint.example",
        serviceId: serviceBySlug.get("follow-up-consultation")!.id,
        doctorId: doc1.id,
        appointmentDate: today,
        appointmentTime: "10:00",
        status: "confirmed",
        bookingSource: "online",
        reasonForVisit: "Two-week follow-up visit (demo)",
        notes: "Confirmed via online portal.",
      },
      {
        referenceNo: "CP-2026-1012",
        patientUserId: null,
        patientName: "Mary Akinyi",
        patientPhone: "+254 722 908 111",
        patientEmail: "mary.akinyi@example.invalid",
        serviceId: serviceBySlug.get("paediatric-consultation")!.id,
        doctorId: doc3.id,
        appointmentDate: today,
        appointmentTime: "10:30",
        status: "pending",
        bookingSource: "walk_in",
        reasonForVisit: "Child growth check (demo)",
        notes: "Walk-in patient registered at front desk.",
      },
      {
        referenceNo: "CP-2026-1013",
        patientUserId: peter?.id ?? null,
        patientName: "Peter Mutua",
        patientPhone: "+254 711 456 789",
        patientEmail: "peter.kamau.patient@carepoint.example",
        serviceId: serviceBySlug.get("basic-laboratory-services")!.id,
        doctorId: doc4.id,
        appointmentDate: today,
        appointmentTime: "11:00",
        status: "confirmed",
        bookingSource: "phone",
        reasonForVisit: "Blood glucose check (demo)",
        notes: "Fasting morning appointment.",
      },
      {
        referenceNo: "CP-2026-1014",
        patientUserId: null,
        patientName: "Joseph Kariuki",
        patientPhone: "+254 701 334 556",
        patientEmail: "joseph.kariuki@example.invalid",
        serviceId: serviceBySlug.get("general-medical-checkup")!.id,
        doctorId: doc2.id,
        appointmentDate: today,
        appointmentTime: "14:30",
        status: "confirmed",
        bookingSource: "online",
        reasonForVisit: "Routine annual check-up (demo)",
        notes: "",
      },
      {
        referenceNo: "CP-2026-1015",
        patientUserId: patientDemo?.id ?? null,
        patientName: "Amina Mwangi",
        patientPhone: "+254 712 345 678",
        patientEmail: "patient.demo@carepoint.example",
        serviceId: serviceBySlug.get("follow-up-consultation")!.id,
        doctorId: doc1.id,
        appointmentDate: today,
        appointmentTime: "15:00",
        status: "confirmed",
        bookingSource: "online",
        reasonForVisit: "Check-up result review (demo)",
        notes: "Slot booked via 7-step flow.",
      },
      // Upcoming appointments
      {
        referenceNo: "CP-2026-1020",
        patientUserId: patientDemo?.id ?? null,
        patientName: "Amina Mwangi",
        patientPhone: "+254 712 345 678",
        patientEmail: "patient.demo@carepoint.example",
        serviceId: serviceBySlug.get("family-healthcare")!.id,
        doctorId: doc2.id,
        appointmentDate: addDaysEat(today, 2),
        appointmentTime: "10:00",
        status: "pending",
        bookingSource: "online",
        reasonForVisit: "Family health consultation (demo)",
        notes: "",
      },
      {
        referenceNo: "CP-2026-1021",
        patientUserId: faith?.id ?? null,
        patientName: "Faith Njoroge",
        patientPhone: "+254 725 890 123",
        patientEmail: "faith.njoroge@carepoint.example",
        serviceId: serviceBySlug.get("paediatric-consultation")!.id,
        doctorId: doc3.id,
        appointmentDate: addDaysEat(today, 3),
        appointmentTime: "11:00",
        status: "confirmed",
        bookingSource: "online",
        reasonForVisit: "Routine child check-up (demo)",
        notes: "",
      },
      {
        referenceNo: "CP-2026-1022",
        patientUserId: david?.id ?? null,
        patientName: "David Ochieng",
        patientPhone: "+254 718 222 901",
        patientEmail: "david.ochieng@carepoint.example",
        serviceId: serviceBySlug.get("minor-illness-consultation")!.id,
        doctorId: doc4.id,
        appointmentDate: addDaysEat(today, 1),
        appointmentTime: "14:00",
        status: "cancelled",
        bookingSource: "online",
        reasonForVisit: "Rescheduled conflict (demo)",
        notes: "Cancelled — demo cancelled KPI.",
      },
      {
        referenceNo: "CP-2026-1023",
        patientUserId: null,
        patientName: "Beatrice Wairimu",
        patientPhone: "+254 720 445 889",
        patientEmail: "beatrice.w@example.invalid",
        serviceId: serviceBySlug.get("general-consultation")!.id,
        doctorId: doc1.id,
        appointmentDate: addDaysEat(today, 1),
        appointmentTime: "09:30",
        status: "confirmed",
        bookingSource: "online",
        reasonForVisit: "General consultation (demo)",
        notes: "",
      },
    ];

    for (const appt of seedAppointments) {
      await db
        .insert(appointments)
        .values(appt)
        .onConflictDoNothing();
    }
  }

  // 5. Seed 1 blocked slot example (so users can also see unavailable slots immediately)
  const existingBlocked = await db.select().from(blockedSlots);
  if (existingBlocked.length === 0 && doc1) {
    await db.insert(blockedSlots).values({
      doctorId: doc1.id,
      slotDate: addDaysEat(today, 1),
      slotTime: "11:00",
      reason: "Staff briefing (Clinic Hold)",
    });
  }

  // 6. Seed HCI Group Members
  const memberSeeds = [
    {
      slug: "member-1",
      displayName: "Mark Mbosha",
      roleTitle: "HCI Research Lead & UX Analyst",
      studentIdPlaceholder: "SCT221-0252/2023",
      emailPlaceholder: "markmbosha@gmail.com",
      profileLinkPlaceholder: "https://github.com/MboshaMark/clinic",
      responsibilities:
        "Problem discovery, stakeholders, personas, journey map, and system requirements specification.",
      bio: "Led Part 2 contextual research, user and stakeholder analysis, illustrative personas, current-state journey mapping, and the 15 prioritized requirements.",
      avatarColor: "#0284C7",
      initials: "MM",
    },
    {
      slug: "member-2",
      displayName: "Fuad Mohamed",
      roleTitle: "Interaction Designer & Information Architect",
      studentIdPlaceholder: "SCT2210-0226/2023",
      emailPlaceholder: "fuadmohamed6554@gmail.com",
      profileLinkPlaceholder: "https://github.com/MboshaMark/clinic",
      responsibilities:
        "Design alternatives, low-fidelity wireframes, task analysis, and HCI comparison matrix.",
      bio: "Designed the three interaction alternatives in Part 3, structured the 7-step booking task flow, and authored the HCI principles comparison matrix.",
      avatarColor: "#0D9488",
      initials: "FM",
    },
    {
      slug: "member-3",
      displayName: "Jonathan Njuki",
      roleTitle: "Full-Stack Prototype Developer",
      studentIdPlaceholder: "SCT221-0376/2023",
      emailPlaceholder: "njuki.jonathan.254@gmail.com",
      profileLinkPlaceholder: "https://github.com/MboshaMark/clinic",
      responsibilities:
        "7-step booking flow, role-based dashboards, validation, and PostgreSQL data layer.",
      bio: "Implemented the interactive Next.js and TypeScript booking prototype, four role dashboards, double-booking prevention, and Drizzle/PostgreSQL schema.",
      avatarColor: "#0F766E",
      initials: "JN",
    },
  ];

  for (const m of memberSeeds) {
    await db
      .insert(hciTeamMembers)
      .values(m)
      .onConflictDoUpdate({
        target: hciTeamMembers.slug,
        set: {
          displayName: m.displayName,
          roleTitle: m.roleTitle,
          studentIdPlaceholder: m.studentIdPlaceholder,
          emailPlaceholder: m.emailPlaceholder,
          profileLinkPlaceholder: m.profileLinkPlaceholder,
          responsibilities: m.responsibilities,
          bio: m.bio,
          avatarColor: m.avatarColor,
          initials: m.initials,
          updatedAt: new Date(),
        },
      });
  }

  console.log("Seed completed successfully!");
  // Ensure quick check count
  const svcCount = (await db.select().from(services)).length;
  const docCount = (await db.select().from(doctors)).length;
  const apptCount = (await db.select().from(appointments)).length;
  console.log(`Services: ${svcCount}, Doctors: ${docCount}, Appointments: ${apptCount}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
