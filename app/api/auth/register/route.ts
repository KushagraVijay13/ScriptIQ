import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { validateEmail } from "@/lib/email-validator";
import { randomUUID } from "crypto";

const ALLOWED_SIGNUP_ROLES = new Set(["STUDENT", "TEACHER", "INSTITUTION"]);

export async function POST(req: Request) {
  try {
    const { name, email, password, role } = await req.json();

    const trimmedName = typeof name === "string" ? name.trim() : "";
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const rawPassword = typeof password === "string" ? password : "";

    if (!trimmedName || !normalizedEmail || !rawPassword) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    const emailCheck = validateEmail(normalizedEmail);
    if (!emailCheck.isValid) {
      return NextResponse.json(
        { message: emailCheck.error || "Invalid email address" },
        { status: 400 }
      );
    }

    if (!/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(rawPassword)) {
      return NextResponse.json(
        {
          message:
            "Password must be at least 8 characters and include at least one uppercase letter and one number",
        },
        { status: 400 }
      );
    }

    // Check if user already exists
    const users = await query<any[]>(
      "SELECT id FROM User WHERE email = ?",
      [normalizedEmail]
    );

    if (users && users.length > 0) {
      return NextResponse.json(
        { message: "User with this email already exists" },
        { status: 409 }
      );
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(rawPassword, 10);
    const userId = randomUUID();
    const safeRole =
      typeof role === "string" && ALLOWED_SIGNUP_ROLES.has(role.toUpperCase())
        ? role.toUpperCase()
        : "STUDENT";

    // Create the user in the database
    await query(
      "INSERT INTO User (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)",
      [userId, trimmedName, normalizedEmail, hashedPassword, safeRole]
    );

    return NextResponse.json(
      { message: "User registered successfully", userId },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { message: "An error occurred during registration" },
      { status: 500 }
    );
  }
}
