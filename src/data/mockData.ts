import type { User } from "../types";

// Fallback user records used only if JSON parsing fails on legacy login calls
export const currentUserData: User = {
  userId: "u001",
  name: "Raeyyan Habib",
  username: "raeyyan",
  email: "l240690@lhr.nu.edu.pk",
  department: "Computer Science",
  semester: 4,
  bio: "Algorithms, systems design, and late-night lab prep.",
  averageRating: 4.8,
  status: "active",
  role: "student",
};

export const adminUserData: User = {
  userId: "a001",
  name: "Campus Admin",
  email: "admin@university.edu",
  role: "admin",
  adminLevel: 2,
  status: "active",
};
