export function getDashboardPathForRole(role: string): string {
  switch (role) {
    case "receptionist":
      return "/dashboard/receptionist";
    case "doctor":
      return "/dashboard/doctor";
    case "admin":
      return "/dashboard/admin";
    default:
      return "/dashboard/patient";
  }
}
