import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface UserState {
  user: {
    name: string;
    email: string;
    role: "STUDENT" | "TEACHER" | "INSTITUTION" | "ADMIN";
    grade?: string;
    school?: string;
    initials: string;
    plan: string;
    evaluationsUsed: number;
    totalEvaluations: number;
  };
  isLoggedIn: boolean;
  setSessionUser: (name: string, email: string, role?: string) => void;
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
    (set) => ({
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
