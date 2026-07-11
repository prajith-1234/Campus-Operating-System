import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSession, SESSION_COOKIE } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";

export const runtime = "nodejs";

const ROLES = ["STUDENT", "FACULTY", "PLACEMENT_OFFICER", "LIBRARIAN", "ADMINISTRATOR", "PRINCIPAL"];

export async function POST(req: NextRequest) {
  try {
    const { email, password, name, role, department, rollNumber, semester } = await req.json();
    if (!email || !password || !name || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!ROLES.includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }
    const existing = await db.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const user = await db.user.create({
      data: {
        email: email.toLowerCase().trim(),
        passwordHash: hashPassword(password),
        name,
        role,
        department,
      },
    });

    // If student, create student record + link to a department
    if (role === "STUDENT") {
      let dept = department
        ? await db.department.findFirst({ where: { code: department } })
        : await db.department.findFirst({ where: { code: "CSE" } });
      if (!dept) {
        dept = await db.department.create({ data: { name: "Computer Science & Engineering", code: "CSE" } });
      }
      const rn = rollNumber || `TMP${Date.now().toString().slice(-6)}`;
      await db.student.create({
        data: {
          userId: user.id,
          rollNumber: rn,
          departmentId: dept.id,
          semester: Number(semester) || 1,
          cgpa: 0,
          batchYear: new Date().getFullYear(),
          section: "A",
        },
      });
    }

    const token = await createSession(user.id, user.role);
    const res = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department: user.department,
      },
    });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  } catch (e: any) {
    console.error("[register]", e);
    return NextResponse.json({ error: "Registration failed: " + e.message }, { status: 500 });
  }
}
