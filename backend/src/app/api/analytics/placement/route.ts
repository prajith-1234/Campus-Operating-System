import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  // All companies + their applications count + offers count
  const companies = await db.company.findMany({
    include: {
      placements: true,
      interviews: true,
    },
  });

  const allApplications = await db.placementApplication.findMany({
    include: { student: { include: { department: true } }, company: true },
  });

  // Group by department
  const byDept = await db.student.groupBy({
    by: ["departmentId"],
    _count: { _all: true },
  });
  const departments = await db.department.findMany();
  const deptMap = new Map(departments.map((d) => [d.id, d]));

  const totalStudents = await db.student.count();
  const placed = allApplications.filter((a) => a.status === "OFFERED").length;
  const inProcess = allApplications.filter((a) => ["APPLIED", "SHORTLISTED", "INTERVIEWED"].includes(a.status)).length;
  const rejected = allApplications.filter((a) => a.status === "REJECTED").length;

  const companyStats = companies.map((c) => ({
    name: c.name,
    industry: c.industry,
    package: c.package,
    applications: c.placements.length,
    offers: c.placements.filter((p) => p.status === "OFFERED").length,
    interviewed: c.placements.filter((p) => ["INTERVIEWED", "OFFERED"].includes(p.status)).length,
  }));

  // Department-wise placement
  const deptWise = await Promise.all(
    byDept.map(async (d) => {
      const dept = deptMap.get(d.departmentId);
      const students = await db.student.findMany({
        where: { departmentId: d.departmentId },
        select: { id: true },
      });
      const studentIds = students.map((s) => s.id);
      const offered = await db.placementApplication.count({
        where: { studentId: { in: studentIds }, status: "OFFERED" },
      });
      return {
        department: dept?.name ?? "Unknown",
        code: dept?.code ?? "—",
        total: d._count._all,
        placed: offered,
        rate: d._count._all > 0 ? Math.round((offered / d._count._all) * 1000) / 10 : 0,
      };
    })
  );

  // Package distribution
  const packages = [
    { range: "< 6 LPA", count: companies.filter((c) => c.package < 6).length },
    { range: "6-10 LPA", count: companies.filter((c) => c.package >= 6 && c.package < 10).length },
    { range: "10-20 LPA", count: companies.filter((c) => c.package >= 10 && c.package < 20).length },
    { range: "20+ LPA", count: companies.filter((c) => c.package >= 20).length },
  ];

  return NextResponse.json({
    totals: {
      totalStudents,
      totalCompanies: companies.length,
      totalApplications: allApplications.length,
      placed,
      inProcess,
      rejected,
      placementRate: totalStudents > 0 ? Math.round((placed / totalStudents) * 1000) / 10 : 0,
      avgPackage:
        companies.length > 0 ? Math.round((companies.reduce((s, c) => s + c.package, 0) / companies.length) * 10) / 10 : 0,
      highestPackage: companies.length > 0 ? Math.max(...companies.map((c) => c.package)) : 0,
    },
    companyStats,
    deptWise,
    packages,
  });
}
