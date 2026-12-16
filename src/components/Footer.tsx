import Link from "next/link";
import { HeartPulse, MapPin, Phone, Mail, Clock, ShieldAlert, ExternalLink, Presentation, FileText } from "lucide-react";
import { CLINIC_INFO, HCI_DELIVERABLES, PROJECT_META } from "@/lib/constants";
import { GitHubIcon } from "@/components/GitHubIcon";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Clinic Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="h-10 w-10 rounded-xl bg-gradient-to-br from-sky-500 to-teal-500 text-white flex items-center justify-center">
                <HeartPulse className="h-5 w-5" />
              </span>
              <div>
                <p className="font-heading font-bold text-white text-base leading-tight">
                  CarePoint
                </p>
                <p className="text-xs text-teal-400">Outpatient Clinic</p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              A fictional private outpatient clinic created to demonstrate a
              human-centred Clinic Appointment Booking System for Kenya (KES / EAT).
            </p>
            <div className="rounded-xl bg-slate-800/80 border border-slate-700 p-3 flex items-start gap-2.5 text-xs text-amber-200">
              <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <p>{CLINIC_INFO.disclaimer}</p>
            </div>
          </div>

          {/* Clinic Links */}
          <div>
            <h3 className="font-heading font-semibold text-white text-sm uppercase tracking-wider mb-4">
              Clinic &amp; Booking
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/book" className="hover:text-white transition-colors">
                  Book an Appointment
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors">
                  Our Medical Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About the Clinic &amp; Doctors
                </Link>
              </li>
              <li>
                <Link href="/team" className="hover:text-white transition-colors">
                  Project Team &amp; Developers
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Patient &amp; Staff Login
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <a
                  href={PROJECT_META.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors inline-flex items-center gap-1.5 text-teal-300"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  <span>GitHub Repository</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* HCI Deliverables */}
          <div>
            <h3 className="font-heading font-semibold text-white text-sm uppercase tracking-wider mb-4">
              HCI Deliverables
            </h3>
            <ul className="space-y-2.5 text-sm">
              {HCI_DELIVERABLES.map((item) => (
                <li key={item.part}>
                  <Link
                    href={item.slug}
                    className="hover:text-white transition-colors flex items-center gap-2"
                  >
                    <span className="text-xs font-semibold text-teal-400 w-11 shrink-0">
                      {item.shortTitle}
                    </span>
                    <span className="truncate">{item.title}</span>
                  </Link>
                </li>
              ))}
              <li className="pt-2 border-t border-slate-800">
                <a
                  href={PROJECT_META.presentationPptxUrl}
                  download={PROJECT_META.presentationDownloadName}
                  className="hover:text-white transition-colors inline-flex items-center gap-2 text-amber-300"
                >
                  <Presentation className="h-3.5 w-3.5 shrink-0" />
                  <span>CarePoint_HCI_Presentation (.pptx)</span>
                </a>
              </li>
              <li>
                <a
                  href={PROJECT_META.reportDocxUrl}
                  download={PROJECT_META.reportDownloadName}
                  className="hover:text-white transition-colors inline-flex items-center gap-2 text-emerald-300"
                >
                  <FileText className="h-3.5 w-3.5 shrink-0" />
                  <span>CarePoint_HCI_Report (.docx)</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div>
            <h3 className="font-heading font-semibold text-white text-sm uppercase tracking-wider mb-4">
              Location &amp; Hours (EAT)
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
                <span>{CLINIC_INFO.location}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-sky-400 shrink-0" />
                <span>{CLINIC_INFO.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-sky-400 shrink-0" />
                <span>{CLINIC_INFO.email}</span>
              </li>
              <li className="flex items-start gap-2.5 pt-1">
                <Clock className="h-4 w-4 text-teal-400 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  {CLINIC_INFO.hours.map((h) => (
                    <p key={h.day}>
                      <span className="text-slate-200 font-medium">{h.day}:</span>{" "}
                      {h.time}
                    </p>
                  ))}
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} CarePoint Outpatient Clinic — Academic HCI Group Project Demonstration.
          </p>
          <p>Currency: KES · Time Zone: East Africa Time (EAT, UTC+3)</p>
        </div>
      </div>
    </footer>
  );
}
