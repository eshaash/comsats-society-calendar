export function getRoleLabel(role) {
  switch (role) {
    case "admin":
      return "ISA Admin";
    case "president":
      return "Society President";
    default:
      return "Public Student";
  }
}

export function canManageEvent(role, eventSociety, currentSociety) {
  if (!role || role === "public") return false;
  if (role === "admin") return true;
  return Boolean(currentSociety && eventSociety === currentSociety);
}

export function canDeleteEvent(role) {
  return role === "admin";
}

export function canEditEvent(role, eventSociety, currentSociety) {
  return canManageEvent(role, eventSociety, currentSociety);
}
