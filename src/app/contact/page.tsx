import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CLINIC_INFO } from "@/lib/constants";
import { MapPin, Phone, Mail, Clock, AlertTriangle, Headphones } from "lucide-react";
import { ContactFormClient } from "@/components/ContactFormClient";

export default function ContactPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Breadcrumbs items={[{ label: "Contact Us" }]} />

      <div className="max-w-3xl mb-10">
        <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
          Human Support &amp; Escalation
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
          Contact CarePoint Outpatient Clinic
        </h1>
        <p className="text-slate-600 mt-2 leading-relaxed">
          Need help booking an appointment, rescheduling by phone, or asking
          about our clinic services? Our fictional reception desk information is
          shown below along with a working demonstration inquiry form.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Clinic Details */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-4">
            <h2 className="font-heading font-bold text-lg text-slate-900">
              Reception &amp; Location
            </h2>
            <div className="space-y-3 text-sm text-slate-700">
              <p className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
                <span>{CLINIC_INFO.location}</span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-sky-600 shrink-0" />
                <span>{CLINIC_INFO.phone}</span>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-sky-600 shrink-0" />
                <span>{CLINIC_INFO.email}</span>
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <h2 className="font-heading font-bold text-lg text-slate-900 flex items-center gap-2">
              <Clock className="h-5 w-5 text-teal-600" />
              Operating Hours (EAT)
            </h2>
            <div className="space-y-2.5 text-sm">
              {CLINIC_INFO.hours.map((h) => (
                <div
                  key={h.day}
                  className="flex flex-col sm:flex-row sm:justify-between border-b border-slate-100 last:border-0 pb-2 last:pb-0"
                >
                  <span className="font-semibold text-slate-800">{h.day}</span>
                  <span className="text-slate-600">{h.time}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-teal-200 bg-teal-50 p-5 text-sm text-teal-900 flex items-start gap-3">
            <Headphones className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-heading font-bold">Need Help Using Online Booking?</p>
              <p className="mt-1 leading-relaxed text-teal-800">
                As part of our inclusive HCI design, patients who prefer human
                assistance may visit the front desk or phone reception to have a
                receptionist schedule an appointment on their behalf.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Emergency Notice:</strong> {CLINIC_INFO.emergencyNote}
            </p>
          </div>
        </div>

        {/* Right: Form */}
        <div className="lg:col-span-7">
          <ContactFormClient />
        </div>
      </div>
    </div>
  );
}
