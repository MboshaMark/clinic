import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  phone: text("phone").default(""),
  dateOfBirth: text("date_of_birth").default(""),
  role: text("role").notNull().default("patient"), // patient | receptionist | doctor | admin
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  token: text("token").notNull().unique(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  durationMinutes: integer("duration_minutes").notNull().default(30),
  feeKes: integer("fee_kes").notNull(),
  iconName: text("icon_name").notNull().default("Stethoscope"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const doctors = pgTable("doctors", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  fullName: text("full_name").notNull(),
  specialty: text("specialty").notNull(),
  qualifications: text("qualifications").notNull(),
  bio: text("bio").notNull(),
  avatarUrl: text("avatar_url").notNull(),
  availableDays: text("available_days").notNull().default("[1,2,3,4,5]"),
  startTime: text("start_time").notNull().default("08:30"),
  endTime: text("end_time").notNull().default("17:00"),
  slotDurationMinutes: integer("slot_duration_minutes").notNull().default(30),
  isAvailable: boolean("is_available").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const appointments = pgTable(
  "appointments",
  {
    id: serial("id").primaryKey(),
    referenceNo: text("reference_no").notNull().unique(),
    patientUserId: integer("patient_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    patientName: text("patient_name").notNull(),
    patientPhone: text("patient_phone").notNull(),
    patientEmail: text("patient_email").notNull(),
    serviceId: integer("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "restrict" }),
    doctorId: integer("doctor_id")
      .notNull()
      .references(() => doctors.id, { onDelete: "restrict" }),
    appointmentDate: text("appointment_date").notNull(), // YYYY-MM-DD (EAT)
    appointmentTime: text("appointment_time").notNull(), // HH:MM (24h EAT)
    status: text("status").notNull().default("pending"), // pending | confirmed | completed | cancelled
    bookingSource: text("booking_source").notNull().default("online"), // online | walk_in | phone
    reasonForVisit: text("reason_for_visit").default(""),
    notes: text("notes").default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("appointments_active_slot_idx")
      .on(table.doctorId, table.appointmentDate, table.appointmentTime)
      .where(sql`${table.status} <> 'cancelled'`),
  ]
);

export const passwordResetRequests = pgTable("password_reset_requests", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  resetToken: text("reset_token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").default(""),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const hciTeamMembers = pgTable("hci_team_members", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  displayName: text("display_name").notNull(),
  roleTitle: text("role_title").notNull(),
  studentIdPlaceholder: text("student_id_placeholder").notNull(),
  emailPlaceholder: text("email_placeholder").notNull(),
  profileLinkPlaceholder: text("profile_link_placeholder").notNull(),
  responsibilities: text("responsibilities").notNull(),
  bio: text("bio").notNull(),
  avatarColor: text("avatar_color").notNull().default("#0D9488"),
  initials: text("initials").notNull().default("TM"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const hciEvaluationLogs = pgTable("hci_evaluation_logs", {
  id: serial("id").primaryKey(),
  section: text("section").notNull(), // methodology | participant | task | observation | usability_issue | accessibility_finding | user_feedback | recommendation | improvement
  title: text("title").notNull(),
  details: text("details").notNull(),
  severity: text("severity").default(""),
  metricValue: text("metric_value").default(""),
  status: text("status").notNull().default("Draft"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const blockedSlots = pgTable("blocked_slots", {
  id: serial("id").primaryKey(),
  doctorId: integer("doctor_id")
    .notNull()
    .references(() => doctors.id, { onDelete: "cascade" }),
  slotDate: text("slot_date").notNull(),
  slotTime: text("slot_time").notNull(),
  reason: text("reason").default("Unavailable"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Doctor = typeof doctors.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
export type HciTeamMember = typeof hciTeamMembers.$inferSelect;
export type HciEvaluationLog = typeof hciEvaluationLogs.$inferSelect;
