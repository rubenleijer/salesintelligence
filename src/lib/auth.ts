export function getRoleHome(role?: string) {
  switch (role) {
    case "COACH":
      return "/coach";
    case "MANAGER":
      return "/admin";
    default:
      return "/seller";
  }
}

export function getRoleLabel(role?: string) {
  switch (role) {
    case "COACH":
      return "Säljcoach";
    case "MANAGER":
      return "VD / Chef";
    case "SELLER":
      return "Säljare";
    default:
      return "Användare";
  }
}
