import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface UserState {
  user: {
    name: string;
    email: string;
    role: "STUDENT" | "TEACHER" | "INSTITUTION";
    grade?: string;
    school?: string;
    initials: string;
    plan: string;
    evaluationsUsed: number;
    totalEvaluations: number;
  };
  isLoggedIn: boolean;
  registeredUsers: Record<string, { password?: string; name: string; role: string }>;
  login: (email: string, password?: string, isGoogleAuth?: boolean, name?: string, role?: string) => boolean;
  setSessionUser: (name: string, email: string, role?: string) => void;
  signup: (name: string, email: string, role: string, password?: string) => void;
  logout: () => void;
  updateUser: (data: Partial<UserState["user"]>) => void;
}

function getInitials(name: string): string {
  if (!name) return "US";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: {
        name: "User",
        email: "",
        role: "STUDENT",
        grade: "",
        school: "",
        initials: "US",
        plan: "Free Plan",
        evaluationsUsed: 0,
        totalEvaluations: 10,
      },
      isLoggedIn: false,
      registeredUsers: {},

      login: (email: string, password?: string, isGoogleAuth?: boolean, name?: string, role?: string) => {
        let authSuccess = false;
        let finalName = name;
        let finalRole = role;

        const state = get();
        const userRecord = state.registeredUsers[email];
        
        if (isGoogleAuth) {
          authSuccess = true;
          if (userRecord) {
            finalName = userRecord.name;
            finalRole = userRecord.role;
          }
        } else if (userRecord) {
          if (userRecord.password === password) {
            authSuccess = true;
            finalName = userRecord.name;
            finalRole = userRecord.role;
          } else {
            authSuccess = false;
          }
        } else {
          // No user record found — reject login
          authSuccess = false;
        }

        if (!authSuccess) return false;

        const displayName = finalName || email.split("@")[0].replace(/[._-]/g, " ");
        const formattedName =
          displayName.charAt(0).toUpperCase() + displayName.slice(1);
        const initials = getInitials(formattedName);

        set({
          isLoggedIn: true,
          user: {
            name: formattedName,
            email,
            role: (finalRole as any) || "STUDENT",
            grade: "Grade 12",
            school: "",
            initials,
            plan: "Free Plan",
            evaluationsUsed: 3,
            totalEvaluations: 10,
          },
        });

        return true;
      },

      setSessionUser: (name: string, email: string, role?: string) => {
        const displayName = name || email.split("@")[0].replace(/[._-]/g, " ");
        const formattedName =
          displayName.charAt(0).toUpperCase() + displayName.slice(1);
        const initials = getInitials(formattedName);
        set({
          isLoggedIn: true,
          user: {
            name: formattedName,
            email,
            role: (role as any) || "STUDENT",
            grade: "Grade 12",
            school: "",
            initials,
            plan: "Free Plan",
            evaluationsUsed: 0,
            totalEvaluations: 10,
          },
        });
      },

      signup: (name: string, email: string, role: string, password?: string) => {
        const initials = getInitials(name);
        set((state) => ({
          isLoggedIn: true,
          registeredUsers: {
            ...state.registeredUsers,
            [email]: { password, name, role },
          },
          user: {
            name,
            email,
            role: (role as any) || "STUDENT",
            grade: "Grade 12",
            school: "",
            initials,
            plan: "Free Plan",
            evaluationsUsed: 0,
            totalEvaluations: 10,
          },
        }));
      },

      logout: () => {
        set({
          isLoggedIn: false,
          user: {
            name: "User",
            email: "",
            role: "STUDENT",
            grade: "",
            school: "",
            initials: "US",
            plan: "Free Plan",
            evaluationsUsed: 0,
            totalEvaluations: 10,
          },
        });
      },

      updateUser: (data: Partial<UserState["user"]>) => {
        set((state) => {
          const updatedName = data.name || state.user.name;
          return {
            user: {
              ...state.user,
              ...data,
              initials: getInitials(updatedName),
            },
          };
        });
      },
    }),
    {
      name: "scriptiq-user-session",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
