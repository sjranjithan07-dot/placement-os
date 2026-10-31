package com.placementos.institutional.security;

public record PlacementPrincipal(String userId, String email, String role, String department) {
    public boolean isSuperAdmin() {
        return "SUPER_ADMIN".equalsIgnoreCase(role);
    }

    public boolean isPlacementOfficer() {
        return "PLACEMENT_OFFICER".equalsIgnoreCase(role);
    }

    public boolean isAuthorizedStaff() {
        return isSuperAdmin() || isPlacementOfficer();
    }

    public boolean isDeptCoordinator() {
        return "DEPT_COORDINATOR".equalsIgnoreCase(role);
    }

    public boolean isAdmin() {
        return isAuthorizedStaff() || isDeptCoordinator();
    }
}
