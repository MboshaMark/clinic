import {
  Stethoscope,
  Users,
  ClipboardCheck,
  Baby,
  Thermometer,
  FlaskConical,
  CalendarCheck,
  HeartPulse,
} from "lucide-react";

export function ServiceIcon({
  name,
  className = "h-6 w-6",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "Users":
      return <Users className={className} />;
    case "ClipboardCheck":
      return <ClipboardCheck className={className} />;
    case "Baby":
      return <Baby className={className} />;
    case "Thermometer":
      return <Thermometer className={className} />;
    case "FlaskConical":
      return <FlaskConical className={className} />;
    case "CalendarCheck":
      return <CalendarCheck className={className} />;
    case "HeartPulse":
      return <HeartPulse className={className} />;
    default:
      return <Stethoscope className={className} />;
  }
}
