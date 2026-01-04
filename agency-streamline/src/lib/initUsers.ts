/**
 * Initialize default users for development/testing
 * This creates Agency Admin and Client Admin accounts if they don't exist
 */
import { UserRole } from "@/types/auth";

export function initializeDefaultUsers() {
  try {
    const users = JSON.parse(localStorage.getItem("agency_users") || "[]");
    
    // Agency Admin Account - ensure it exists with correct credentials
    const agencyAdminEmail = "admin@agency.com";
    const existingAgencyAdminIndex = users.findIndex((u: any) => u.email === agencyAdminEmail);
    
    const agencyAdmin = {
      id: existingAgencyAdminIndex >= 0 ? users[existingAgencyAdminIndex].id : `user-agency-admin-${Date.now()}`,
      name: "Agency Admin",
      email: agencyAdminEmail,
      password: "admin123",
      role: UserRole.AGENCY_ADMIN,
      companyName: "Agency Test Company",
      hasCompletedOnboarding: existingAgencyAdminIndex >= 0 ? users[existingAgencyAdminIndex].hasCompletedOnboarding : false,
      createdAt: existingAgencyAdminIndex >= 0 ? users[existingAgencyAdminIndex].createdAt : new Date().toISOString(),
    };
    
    if (existingAgencyAdminIndex >= 0) {
      users[existingAgencyAdminIndex] = agencyAdmin;
      console.log("✓ Default Agency Admin account updated");
    } else {
      users.push(agencyAdmin);
      console.log("✓ Default Agency Admin account created");
    }

    // Client Admin Account - ensure it exists with correct credentials
    const clientAdminEmail = "client@client.com";
    const existingClientAdminIndex = users.findIndex((u: any) => u.email === clientAdminEmail);
    
    const clientAdmin = {
      id: existingClientAdminIndex >= 0 ? users[existingClientAdminIndex].id : `user-client-admin-${Date.now()}`,
      name: "Client Admin",
      email: clientAdminEmail,
      password: "client123",
      role: UserRole.CLIENT_ADMIN,
      companyName: "Client Test Company",
      hasCompletedOnboarding: existingClientAdminIndex >= 0 ? users[existingClientAdminIndex].hasCompletedOnboarding : false,
      clientId: "client-1",
      createdAt: existingClientAdminIndex >= 0 ? users[existingClientAdminIndex].createdAt : new Date().toISOString(),
    };
    
    if (existingClientAdminIndex >= 0) {
      users[existingClientAdminIndex] = clientAdmin;
      console.log("✓ Default Client Admin account updated");
    } else {
      users.push(clientAdmin);
      console.log("✓ Default Client Admin account created");
    }

    // Save to localStorage
    localStorage.setItem("agency_users", JSON.stringify(users));
    console.log(`✓ Total users in localStorage: ${users.length}`);
  } catch (error) {
    console.error("Failed to initialize default users:", error);
  }
}

