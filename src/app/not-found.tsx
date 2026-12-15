import Link from "next/link";
import { Home, Calendar, BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
      <p className="font-mono text-sm font-bold text-teal-700">404 — Page Not Found</p>
      <h1 className="font-heading text-3xl font-bold text-slate-900">
        We couldn&rsquo;t find that page
      </h1>
      <p className="text-sm text-slate-600 leading-relaxed">
        The link you followed may have moved. Choose one of the helpful
        destinations below to continue exploring CarePoint Outpatient Clinic.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-5 py-2.5 text-sm font-semibold"
        >
          <Home className="h-4 w-4" />
          Home
        </Link>
        <Link
          href="/book"
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 text-sm font-semibold"
        >
          <Calendar className="h-4 w-4" />
          Book Appointment
        </Link>
        <Link
          href="/hci"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 px-5 py-2.5 text-sm font-semibold"
        >
          <BookOpen className="h-4 w-4" />
          HCI Deliverables
        </Link>
      </div>
    </div>
  );
}
