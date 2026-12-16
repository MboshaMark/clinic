# CarePoint Outpatient Clinic

An academic Human-Computer Interaction (HCI) project featuring an appointment-booking prototype for a fictional outpatient clinic in Nairobi, Kenya. The application demonstrates patient booking flows, role-based clinic dashboards, and six HCI course deliverables.

> **Prototype Notice:** This is an academic demonstration, not a live healthcare service. All records and accounts are fictional. Do not enter real patient details or medical records. For medical emergencies, contact local emergency services or visit the nearest hospital.

- **Live Deployment:** https://clinic-lyart-eight.vercel.app/
- **GitHub Repository:** https://github.com/MboshaMark/clinic
- **Deliverable Files:**
  - [Project Report (.docx)](public/docs/CarePoint-HCI-Project-Report.docx)
  - [Final Presentation (.pptx)](public/docs/CarePoint-HCI-Final-Presentation.pptx)

## Project Team

| Member | Registration No. | Role | Email |
| :--- | :--- | :--- | :--- |
| **Mark Mbosha** | `SCT221-0252/2023` | HCI Research Lead & UX Analyst | `markmbosha@gmail.com` |
| **Fuad Mohamed** | `SCT2210-0226/2023` | Interaction Designer & Information Architect | `fuadmohamed6554@gmail.com` |
| **Jonathan Njuki** | `SCT221-0376/2023` | Full-Stack Prototype Developer | `njuki.jonathan.254@gmail.com` |

## Features

- **Public Portal:** Clinic overview, available medical services, and contact information.
- **Appointment Booking:** Multi-step booking flow with real-time doctor availability and time slots.
- **Authentication:** Account registration, login, and password reset workflows.
- **Role-Based Dashboards:** Dedicated views for patients, doctors, receptionists, and administrators.
- **Clinic Management:** Tools to manage appointments, doctor schedules, medical services, and blocked time slots.
- **HCI Deliverables:** Six integrated sections documenting the project team, user research, design alternatives, prototyping/evaluation plans, usability evaluation findings, and final presentation.

## Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript 5.9
- **Database & ORM:** PostgreSQL with Drizzle ORM & Drizzle Kit
- **Styling:** Tailwind CSS 4
- **Validation & Libraries:** Zod 4, Lucide React, Recharts, date-fns, bcryptjs
- **Linting:** ESLint 9

## Prerequisites

- **Node.js** (v20+ recommended) and **npm**
- A running **PostgreSQL** instance

## Getting Started

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create a `.env.local` file in the project root and add your PostgreSQL connection string:

   ```env
   DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/carepoint
   ```

3. **Initialize and seed the database:**
   Push the Drizzle schema to your database and populate it with fictional demo data:

   ```bash
   npm run db:push
   npm run db:seed
   ```

   Re-run `npm run db:seed` to restore missing demo appointments and doctor links; existing appointments are preserved.

   Run `npm run db:seed:accounts` to create or repair only the four advertised demo accounts without inserting the rest of the demo dataset.

4. **Start the development server:**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in your browser.

## Demo Accounts

The seed script creates test accounts for each user role. All demo accounts share the password **`DemoUser123!`**.

| Role | Email |
| :--- | :--- |
| **Patient** | `patient.demo@carepoint.example` |
| **Receptionist** | `reception.demo@carepoint.example` |
| **Doctor** | `doctor.demo@carepoint.example` |
| **Administrator** | `admin.demo@carepoint.example` |

> *Note: These credentials and all seeded records are for local demonstration only. Do not use them in a production environment.*

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server. |
| `npm run build` | Builds the application for production. |
| `npm run start` | Starts the production server. |
| `npm run lint` | Runs ESLint to check for code quality issues. |
| `npm run typecheck` | Runs the TypeScript compiler without emitting files. |
| `npm run db:push` | Applies the Drizzle schema to the configured PostgreSQL database. |
| `npm run db:seed` | Inserts fictional demo users, services, doctors, appointments, and real HCI team members. |
| `npm run db:seed:accounts` | Creates or repairs only the four advertised demo accounts. |

## Project Layout

```text
src/
├── app/         # Next.js pages, role dashboards, and API routes
├── components/  # Shared UI and client-side flows
├── db/          # Drizzle schema, database connection, and seed script
└── lib/         # Authentication and shared constants/helpers
```

## Dependencies

Key packages declared in `package.json` (`package-lock.json` locks the resolved dependency tree):

<details>
<summary><strong>Runtime Dependencies</strong></summary>

| Package | Version |
| :--- | :--- |
| `@types/bcryptjs` | `^2.4.6` |
| `bcryptjs` | `^3.0.3` |
| `date-fns` | `^4.4.0` |
| `dotenv` | `17.3.1` |
| `drizzle-orm` | `0.45.2` |
| `lucide-react` | `^1.92.0` |
| `next` | `16.4.6` |
| `pg` | `8.20.0` |
| `react` | `19.2.6` |
| `react-dom` | `19.2.6` |
| `recharts` | `^3.11.3` |
| `zod` | `^4.6.7` |

</details>

<details>
<summary><strong>Development Dependencies</strong></summary>

| Package | Version |
| :--- | :--- |
| `@tailwindcss/postcss` | `4.1.17` |
| `@types/node` | `22.19.15` |
| `@types/pg` | `8.18.0` |
| `@types/react` | `19.2.14` |
| `@types/react-dom` | `19.2.3` |
| `drizzle-kit` | `0.31.10` |
| `eslint` | `9.39.4` |
| `eslint-config-next` | `16.4.6` |
| `postcss` | `8.5.23` |
| `tailwindcss` | `4.1.17` |
| `typescript` | `5.9.3` |

</details>

