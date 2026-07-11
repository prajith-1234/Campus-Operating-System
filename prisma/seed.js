// CampusOS AI — Comprehensive Seed Script
// Seeds ALL tables with realistic data for a working demo
// Run: npx tsx prisma/seed.js (or node prisma/seed.js)

const { PrismaClient } = require("@prisma/client");
const crypto = require("crypto");

const db = new PrismaClient({ log: ["warn", "error"] });

// ─── Password hashing (same algorithm as the app) ──────────────────────────
function scryptHash(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 32, { N: 16384, r: 8, p: 1 }).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

// ─── Helpers ────────────────────────────────────────────────────────────────
const addDays = (d, n) => new Date(new Date(d).setDate(new Date(d).getDate() + n));
const subDays = (d, n) => addDays(d, -n);

async function main() {
  console.log("🌱 Starting CampusOS seed...\n");

  // ── 1. Departments ──────────────────────────────────────────────────────
  console.log("Creating departments...");
  const [deptCSE, deptECE, deptMECH] = await Promise.all([
    db.department.upsert({
      where: { code: "CSE" },
      update: {},
      create: { name: "Computer Science & Engineering", code: "CSE", hod: "Dr. Rajan Kumar" },
    }),
    db.department.upsert({
      where: { code: "ECE" },
      update: {},
      create: { name: "Electronics & Communication Engineering", code: "ECE", hod: "Dr. Priya Menon" },
    }),
    db.department.upsert({
      where: { code: "MECH" },
      update: {},
      create: { name: "Mechanical Engineering", code: "MECH", hod: "Dr. Suresh Nair" },
    }),
  ]);
  console.log("  ✓ 3 departments");

  // ── 2. Users ─────────────────────────────────────────────────────────────
  console.log("Creating users...");
  const pw = scryptHash("password123");

  // Student users
  const userSneha = await db.user.upsert({
    where: { email: "sneha@campusos.edu" },
    update: { passwordHash: pw, name: "Sneha Patel", role: "STUDENT", department: "CSE" },
    create: { email: "sneha@campusos.edu", passwordHash: pw, name: "Sneha Patel", role: "STUDENT", department: "CSE" },
  });
  const userArjun = await db.user.upsert({
    where: { email: "arjun@campusos.edu" },
    update: { passwordHash: pw, name: "Arjun Sharma", role: "STUDENT", department: "CSE" },
    create: { email: "arjun@campusos.edu", passwordHash: pw, name: "Arjun Sharma", role: "STUDENT", department: "CSE" },
  });
  const userDivya = await db.user.upsert({
    where: { email: "divya@campusos.edu" },
    update: { passwordHash: pw, name: "Divya Krishnan", role: "STUDENT", department: "ECE" },
    create: { email: "divya@campusos.edu", passwordHash: pw, name: "Divya Krishnan", role: "STUDENT", department: "ECE" },
  });

  // Faculty
  const userFaculty1 = await db.user.upsert({
    where: { email: "prof.kumar@campusos.edu" },
    update: { passwordHash: pw, name: "Prof. Rajan Kumar", role: "FACULTY", department: "CSE" },
    create: { email: "prof.kumar@campusos.edu", passwordHash: pw, name: "Prof. Rajan Kumar", role: "FACULTY", department: "CSE" },
  });
  const userFaculty2 = await db.user.upsert({
    where: { email: "prof.reddy@campusos.edu" },
    update: { passwordHash: pw, name: "Prof. Anand Reddy", role: "FACULTY", department: "CSE" },
    create: { email: "prof.reddy@campusos.edu", passwordHash: pw, name: "Prof. Anand Reddy", role: "FACULTY", department: "CSE" },
  });

  // Placement Officer
  const userPlacement = await db.user.upsert({
    where: { email: "placement@campusos.edu" },
    update: { passwordHash: pw, name: "A prajith", role: "PLACEMENT_OFFICER", department: "CSE" },
    create: { email: "placement@campusos.edu", passwordHash: pw, name: "A prajith", role: "PLACEMENT_OFFICER", department: "CSE" },
  });

  // Admin
  const userAdmin = await db.user.upsert({
    where: { email: "admin@campusos.edu" },
    update: { passwordHash: pw, name: "Dr. S. Ramachandran", role: "ADMINISTRATOR" },
    create: { email: "admin@campusos.edu", passwordHash: pw, name: "Dr. S. Ramachandran", role: "ADMINISTRATOR" },
  });
  console.log("  ✓ 7 users");

  // ── 3. Faculty profiles ───────────────────────────────────────────────────
  console.log("Creating faculty profiles...");
  const faculty1 = await db.faculty.upsert({
    where: { userId: userFaculty1.id },
    update: {},
    create: { userId: userFaculty1.id, departmentId: deptCSE.id, designation: "Professor", experience: 18 },
  });
  const faculty2 = await db.faculty.upsert({
    where: { userId: userFaculty2.id },
    update: {},
    create: { userId: userFaculty2.id, departmentId: deptCSE.id, designation: "Associate Professor", experience: 10 },
  });
  console.log("  ✓ 2 faculty profiles");

  // ── 4. Courses ───────────────────────────────────────────────────────────
  console.log("Creating courses & subjects...");
  const courses = await Promise.all([
    db.course.upsert({ where: { code: "CS601" }, update: {}, create: { code: "CS601", name: "Operating Systems", credits: 4, departmentId: deptCSE.id, semester: 6 } }),
    db.course.upsert({ where: { code: "CS602" }, update: {}, create: { code: "CS602", name: "Theory of Computation", credits: 3, departmentId: deptCSE.id, semester: 6 } }),
    db.course.upsert({ where: { code: "CS603" }, update: {}, create: { code: "CS603", name: "Software Engineering", credits: 3, departmentId: deptCSE.id, semester: 6 } }),
    db.course.upsert({ where: { code: "CS604" }, update: {}, create: { code: "CS604", name: "Computer Networks", credits: 4, departmentId: deptCSE.id, semester: 6 } }),
    db.course.upsert({ where: { code: "CS605" }, update: {}, create: { code: "CS605", name: "Database Management Systems", credits: 4, departmentId: deptCSE.id, semester: 6 } }),
    db.course.upsert({ where: { code: "CS606" }, update: {}, create: { code: "CS606", name: "Machine Learning", credits: 3, departmentId: deptCSE.id, semester: 6 } }),
  ]);

  // ── 5. Subjects ───────────────────────────────────────────────────────────
  const subjectData = [
    { code: "OS", name: "Operating Systems", courseId: courses[0].id, facultyId: faculty1.id },
    { code: "TOC", name: "Theory of Computation", courseId: courses[1].id, facultyId: faculty1.id },
    { code: "SE", name: "Software Engineering", courseId: courses[2].id, facultyId: faculty2.id },
    { code: "CN", name: "Computer Networks", courseId: courses[3].id, facultyId: faculty2.id },
    { code: "DBMS", name: "Database Management Systems", courseId: courses[4].id, facultyId: faculty1.id },
    { code: "ML", name: "Machine Learning", courseId: courses[5].id, facultyId: faculty2.id },
  ];
  const subjects = [];
  for (const s of subjectData) {
    const subj = await db.subject.upsert({
      where: { code: s.code },
      update: {},
      create: { ...s, departmentId: deptCSE.id },
    });
    subjects.push(subj);
  }
  console.log("  ✓ 6 courses, 6 subjects");

  // ── 6. Timetable ──────────────────────────────────────────────────────────
  console.log("Creating timetable...");
  const ttData = [
    { subjectId: subjects[0].id, day: "MON", startTime: "09:00", endTime: "10:00", room: "CS-101", section: "A" },
    { subjectId: subjects[1].id, day: "MON", startTime: "10:00", endTime: "11:00", room: "CS-102", section: "A" },
    { subjectId: subjects[2].id, day: "TUE", startTime: "09:00", endTime: "10:00", room: "CS-201", section: "A" },
    { subjectId: subjects[3].id, day: "TUE", startTime: "11:00", endTime: "12:00", room: "CS-202", section: "A" },
    { subjectId: subjects[4].id, day: "WED", startTime: "09:00", endTime: "10:00", room: "CS-Lab1", section: "A" },
    { subjectId: subjects[5].id, day: "WED", startTime: "14:00", endTime: "15:00", room: "CS-Lab2", section: "A" },
    { subjectId: subjects[0].id, day: "THU", startTime: "09:00", endTime: "10:00", room: "CS-101", section: "A" },
    { subjectId: subjects[3].id, day: "THU", startTime: "11:00", endTime: "12:00", room: "CS-202", section: "A" },
    { subjectId: subjects[1].id, day: "FRI", startTime: "09:00", endTime: "10:00", room: "CS-102", section: "A" },
    { subjectId: subjects[4].id, day: "FRI", startTime: "10:00", endTime: "11:00", room: "CS-Lab1", section: "A" },
    { subjectId: subjects[2].id, day: "FRI", startTime: "14:00", endTime: "15:00", room: "CS-201", section: "A" },
    // Today (THU = 4)
    { subjectId: subjects[5].id, day: "THU", startTime: "14:00", endTime: "15:00", room: "CS-Lab2", section: "A" },
  ];
  for (const tt of ttData) {
    const existing = await db.timetable.findFirst({ where: { subjectId: tt.subjectId, day: tt.day, startTime: tt.startTime } });
    if (!existing) await db.timetable.create({ data: tt });
  }
  console.log("  ✓ 12 timetable slots");

  // ── 7. Students ───────────────────────────────────────────────────────────
  console.log("Creating student profiles...");
  const studentSneha = await db.student.upsert({
    where: { userId: userSneha.id },
    update: { cgpa: 9.12, semester: 6, section: "A", batchYear: 2022 },
    create: { userId: userSneha.id, rollNumber: "CS22001", departmentId: deptCSE.id, semester: 6, cgpa: 9.12, batchYear: 2022, section: "A", guardianName: "Rakesh Patel", phone: "9876543210" },
  });
  const studentArjun = await db.student.upsert({
    where: { userId: userArjun.id },
    update: { cgpa: 7.45, semester: 6, section: "A", batchYear: 2022 },
    create: { userId: userArjun.id, rollNumber: "CS22002", departmentId: deptCSE.id, semester: 6, cgpa: 7.45, batchYear: 2022, section: "A", guardianName: "Ramesh Sharma", phone: "9123456780" },
  });
  const studentDivya = await db.student.upsert({
    where: { userId: userDivya.id },
    update: { cgpa: 8.67, semester: 4, section: "B", batchYear: 2023 },
    create: { userId: userDivya.id, rollNumber: "EC23001", departmentId: deptECE.id, semester: 4, cgpa: 8.67, batchYear: 2023, section: "B", guardianName: "T. Krishnan", phone: "9234567890" },
  });
  console.log("  ✓ 3 student profiles");

  // ── 8. Attendance (realistic 60-day data) ─────────────────────────────────
  console.log("Creating attendance records...");
  const subjectCodes = ["OS", "TOC", "SE", "CN", "DBMS", "ML"];
  const attendanceRates = { OS: 0.82, TOC: 0.76, SE: 0.91, CN: 0.68, DBMS: 0.88, ML: 0.95 };

  // Delete old attendance for clean seed
  await db.attendance.deleteMany({ where: { studentId: studentSneha.id } });
  await db.attendance.deleteMany({ where: { studentId: studentArjun.id } });

  const today = new Date();
  const attendanceBatch = [];
  for (let day = 60; day >= 1; day--) {
    const date = subDays(today, day);
    const dow = date.getDay();
    if (dow === 0 || dow === 6) continue; // Skip weekends

    for (const code of subjectCodes) {
      const rate = attendanceRates[code];
      // Sneha
      attendanceBatch.push({ studentId: studentSneha.id, subjectCode: code, date, status: Math.random() < rate ? "PRESENT" : "ABSENT" });
      // Arjun (lower attendance for drama)
      attendanceBatch.push({ studentId: studentArjun.id, subjectCode: code, date, status: Math.random() < (rate - 0.15) ? "PRESENT" : "ABSENT" });
    }
  }
  await db.attendance.createMany({ data: attendanceBatch });
  console.log(`  ✓ ${attendanceBatch.length} attendance records`);

  // ── 9. Companies ──────────────────────────────────────────────────────────
  console.log("Creating companies...");
  const companyData = [
    { name: "Google India", industry: "Technology", package: 45.0, location: "Bengaluru", eligibility: "CGPA >= 8.0, No backlogs" },
    { name: "Microsoft India", industry: "Technology", package: 40.0, location: "Hyderabad", eligibility: "CGPA >= 7.5, No backlogs" },
    { name: "Amazon India", industry: "E-Commerce / Cloud", package: 32.0, location: "Bengaluru", eligibility: "CGPA >= 7.0" },
    { name: "Infosys", industry: "IT Services", package: 6.5, location: "Multiple", eligibility: "CGPA >= 6.0" },
    { name: "TCS Digital", industry: "IT Services", package: 7.0, location: "Multiple", eligibility: "CGPA >= 6.0, 60% in all semesters" },
    { name: "Wipro", industry: "IT Services", package: 6.0, location: "Multiple", eligibility: "CGPA >= 6.0" },
    { name: "PhonePe", industry: "Fintech", package: 28.0, location: "Bengaluru", eligibility: "CGPA >= 7.5" },
    { name: "Swiggy", industry: "Food Tech", package: 22.0, location: "Bengaluru", eligibility: "CGPA >= 7.0" },
    { name: "Zoho", industry: "SaaS", package: 12.0, location: "Chennai", eligibility: "CGPA >= 6.5" },
    { name: "Freshworks", industry: "SaaS", package: 18.0, location: "Chennai", eligibility: "CGPA >= 7.0" },
  ];
  const companies = [];
  for (const c of companyData) {
    const company = await db.company.upsert({ where: { name: c.name }, update: c, create: c });
    companies.push(company);
  }
  console.log("  ✓ 10 companies");

  // ── 10. Placement Applications ────────────────────────────────────────────
  console.log("Creating placement applications...");
  await db.placementApplication.deleteMany({ where: { studentId: studentSneha.id } });
  await db.placementApplication.deleteMany({ where: { studentId: studentArjun.id } });

  const snehaApps = [
    { studentId: studentSneha.id, companyId: companies[0].id, status: "SHORTLISTED", appliedAt: subDays(today, 20) },
    { studentId: studentSneha.id, companyId: companies[1].id, status: "INTERVIEWED", appliedAt: subDays(today, 30) },
    { studentId: studentSneha.id, companyId: companies[6].id, status: "OFFERED", appliedAt: subDays(today, 45) },
    { studentId: studentSneha.id, companyId: companies[3].id, status: "APPLIED", appliedAt: subDays(today, 5) },
  ];
  const arjunApps = [
    { studentId: studentArjun.id, companyId: companies[3].id, status: "APPLIED", appliedAt: subDays(today, 10) },
    { studentId: studentArjun.id, companyId: companies[4].id, status: "SHORTLISTED", appliedAt: subDays(today, 15) },
    { studentId: studentArjun.id, companyId: companies[5].id, status: "REJECTED", appliedAt: subDays(today, 25) },
  ];

  const createdApps = [];
  for (const a of [...snehaApps, ...arjunApps]) {
    const app = await db.placementApplication.create({ data: a });
    createdApps.push(app);
  }
  console.log("  ✓ 7 placement applications");

  // ── 11. Interviews ────────────────────────────────────────────────────────
  console.log("Creating interviews...");
  const googleApp = createdApps.find(a => a.companyId === companies[0].id && a.studentId === studentSneha.id);
  const msftApp = createdApps.find(a => a.companyId === companies[1].id && a.studentId === studentSneha.id);
  const phonePeApp = createdApps.find(a => a.companyId === companies[6].id && a.studentId === studentSneha.id);

  if (googleApp) {
    await db.interview.create({
      data: { applicationId: googleApp.id, studentId: studentSneha.id, companyId: companies[0].id, round: 1, type: "CODING", scheduledAt: addDays(today, 3), result: "PENDING" },
    });
  }
  if (msftApp) {
    await db.interview.createMany({ data: [
      { applicationId: msftApp.id, studentId: studentSneha.id, companyId: companies[1].id, round: 1, type: "TECHNICAL", scheduledAt: subDays(today, 5), result: "PASSED", feedback: "Strong DSA fundamentals. Good communication." },
      { applicationId: msftApp.id, studentId: studentSneha.id, companyId: companies[1].id, round: 2, type: "HR", scheduledAt: addDays(today, 7), result: "PENDING" },
    ]});
  }
  console.log("  ✓ Interviews created");

  // ── 12. Library Books ──────────────────────────────────────────────────────
  console.log("Creating library books...");
  const bookData = [
    { title: "Operating System Concepts", author: "Silberschatz, Galvin", isbn: "978-1-119-32091-3", category: "TEXTBOOK", totalCopies: 5, available: 3, shelf: "CS-A1" },
    { title: "Computer Networks", author: "Andrew S. Tanenbaum", isbn: "978-0-13-212695-3", category: "TEXTBOOK", totalCopies: 4, available: 2, shelf: "CS-A2" },
    { title: "Introduction to Algorithms", author: "Cormen, Leiserson, Rivest", isbn: "978-0-26-204630-5", category: "TEXTBOOK", totalCopies: 6, available: 4, shelf: "CS-B1" },
    { title: "Database System Concepts", author: "Silberschatz, Korth", isbn: "978-0-07-352332-3", category: "TEXTBOOK", totalCopies: 5, available: 3, shelf: "CS-B2" },
    { title: "Clean Code", author: "Robert C. Martin", isbn: "978-0-13-235088-4", category: "REFERENCE", totalCopies: 3, available: 1, shelf: "CS-C1" },
    { title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", isbn: "978-1-449-37332-0", category: "REFERENCE", totalCopies: 2, available: 0, shelf: "CS-C2" },
    { title: "Pattern Recognition and ML", author: "Christopher Bishop", isbn: "978-0-387-31073-2", category: "RESEARCH", totalCopies: 3, available: 2, shelf: "CS-D1" },
    { title: "Deep Learning", author: "Goodfellow, Bengio, Courville", isbn: "978-0-262-03561-3", category: "RESEARCH", totalCopies: 2, available: 2, shelf: "CS-D2" },
    { title: "The Pragmatic Programmer", author: "Hunt & Thomas", isbn: "978-0-201-61622-4", category: "REFERENCE", totalCopies: 4, available: 3, shelf: "CS-C3" },
    { title: "Cracking the Coding Interview", author: "Gayle Laakmann McDowell", isbn: "978-0-984-78211-4", category: "PLACEMENT", totalCopies: 8, available: 5, shelf: "PLACEMENT-1" },
  ];
  const books = [];
  for (const b of bookData) {
    const existing = await db.book.findFirst({ where: { isbn: b.isbn } });
    if (!existing) {
      books.push(await db.book.create({ data: b }));
    } else {
      books.push(existing);
    }
  }

  // Borrow history for Sneha
  await db.borrowHistory.deleteMany({ where: { studentId: studentSneha.id } });
  await db.borrowHistory.create({
    data: { bookId: books[0].id, studentId: studentSneha.id, userId: userSneha.id, borrowedAt: subDays(today, 10), dueDate: addDays(today, 4) },
  });
  await db.borrowHistory.create({
    data: { bookId: books[9].id, studentId: studentSneha.id, userId: userSneha.id, borrowedAt: subDays(today, 5), dueDate: addDays(today, 9) },
  });
  console.log("  ✓ 10 books, 2 active borrows");

  // ── 13. Notifications ─────────────────────────────────────────────────────
  console.log("Creating notifications...");
  await db.notification.deleteMany({ where: { userId: { in: [userSneha.id, userArjun.id, userPlacement.id] } } });

  await db.notification.createMany({
    data: [
      // Sneha's notifications
      { userId: userSneha.id, type: "PLACEMENT_ALERT", title: "Interview Scheduled – Google India", body: "Your Round 1 (Coding) interview with Google India is scheduled on " + addDays(today, 3).toLocaleDateString() + ". Prepare DSA and system design.", priority: "URGENT", read: false },
      { userId: userSneha.id, type: "PLACEMENT_ALERT", title: "Microsoft HR Round – 7 days away", body: "Your Round 2 (HR) interview with Microsoft is on " + addDays(today, 7).toLocaleDateString() + ". Review your STAR stories.", priority: "HIGH", read: false },
      { userId: userSneha.id, type: "PLACEMENT_ALERT", title: "Offer Received – PhonePe 🎉", body: "Congratulations! You have received a job offer from PhonePe (₹28 LPA). Please check the Placement office for further steps.", priority: "HIGH", read: true },
      { userId: userSneha.id, type: "DUE_DATE", title: "Book Due Soon: OS Concepts", body: "Your borrowed copy of 'Operating System Concepts' is due in 4 days. Please return or renew it.", priority: "NORMAL", read: false },
      { userId: userSneha.id, type: "ATTENDANCE_WARNING", title: "CN Attendance at 68%", body: "Your attendance in Computer Networks has dropped to 68%, below the 75% threshold. Attend all remaining classes to avoid exam ineligibility.", priority: "HIGH", read: false },
      { userId: userSneha.id, type: "CIRCULAR", title: "End-Semester Timetable Released", body: "The end-semester examination schedule for Semester 6 has been published. Check the academic portal.", priority: "NORMAL", read: true },

      // Arjun's notifications
      { userId: userArjun.id, type: "ATTENDANCE_WARNING", title: "Attendance Risk Alert – Multiple Subjects", body: "Your overall attendance is below 75% in 3 subjects. Immediate corrective action required to remain eligible for exams.", priority: "URGENT", read: false },
      { userId: userArjun.id, type: "PLACEMENT_ALERT", title: "Shortlisted by TCS Digital", body: "You have been shortlisted for TCS Digital drive. Aptitude test on " + addDays(today, 5).toLocaleDateString() + ".", priority: "HIGH", read: false },

      // Placement officer
      { userId: userPlacement.id, type: "PLACEMENT_ALERT", title: "Google Drive Update", body: "5 students shortlisted, 2 interviews scheduled for Google India on-campus drive.", priority: "HIGH", read: false },
      { userId: userPlacement.id, type: "SYSTEM", title: "Microsoft on-campus drive confirmed", body: "Microsoft has confirmed their on-campus drive for Batch 2022. 45 students eligible.", priority: "NORMAL", read: false },
    ],
  });
  console.log("  ✓ 10 notifications");

  // ── 14. AI Memory ─────────────────────────────────────────────────────────
  console.log("Creating AI memories...");
  await db.aiMemory.deleteMany({ where: { userId: { in: [userSneha.id, userArjun.id] } } });

  await db.aiMemory.createMany({
    data: [
      { userId: userSneha.id, studentId: studentSneha.id, category: "CAREER_GOAL", key: "target_role", value: "Software Development Engineer (SDE-2) at a product company (FAANG tier)", importance: 10 },
      { userId: userSneha.id, studentId: studentSneha.id, category: "PREFERRED_COMPANY", key: "top_choice", value: "Google India, Microsoft, PhonePe", importance: 9 },
      { userId: userSneha.id, studentId: studentSneha.id, category: "WEAK_SUBJECT", key: "subject", value: "Computer Networks (CN) - attendance 68%, needs attention on TCP/IP and routing protocols", importance: 8 },
      { userId: userSneha.id, studentId: studentSneha.id, category: "CERTIFICATION", key: "completed", value: "AWS Cloud Practitioner (Dec 2025), Google DSA Certificate (Jan 2026)", importance: 7 },
      { userId: userSneha.id, studentId: studentSneha.id, category: "LEARNING_GOAL", key: "current_focus", value: "System Design, LeetCode Hard DSA problems, React.js for portfolio projects", importance: 9 },
      { userId: userSneha.id, studentId: studentSneha.id, category: "PLACEMENT_PROGRESS", key: "status", value: "Offer received from PhonePe (28 LPA). Interview pending at Google (Round 1) and Microsoft (Round 2 HR)", importance: 10 },

      { userId: userArjun.id, studentId: studentArjun.id, category: "CAREER_GOAL", key: "target_role", value: "Full Stack Developer or Backend Engineer at a startup or mid-cap company", importance: 8 },
      { userId: userArjun.id, studentId: studentArjun.id, category: "WEAK_SUBJECT", key: "attendance", value: "Multiple subjects below 75%. Requires attending every class for remaining semester.", importance: 10 },
      { userId: userArjun.id, studentId: studentArjun.id, category: "LEARNING_GOAL", key: "current_focus", value: "Node.js, Python basics, improving CGPA for Tier-1 eligibility", importance: 8 },
    ],
  });
  console.log("  ✓ AI memories seeded");

  // ── 15. RAG Documents ─────────────────────────────────────────────────────
  console.log("Creating RAG knowledge base documents...");
  await db.ragDocument.deleteMany({});

  const ragDocs = [
    {
      title: "Student Handbook – Attendance Policy",
      category: "REGULATIONS",
      source: "Academic Office Circular 2024",
      content: `ATTENDANCE POLICY — ENGINEERING COLLEGE

1. MINIMUM ATTENDANCE REQUIREMENT
A student must have a minimum of 75% attendance in each subject to be eligible to appear in the End-Semester Examinations. This is a mandatory requirement per the university regulations.

2. CALCULATION METHOD
Attendance percentage = (Number of classes attended / Total number of classes held) × 100

3. CONDONATION (MEDICAL/SPECIAL CASES)
Students who fall between 65%–74% attendance due to genuine medical reasons or participation in university-level events may apply for attendance condonation. The application must be submitted to the HOD within 7 days with supporting documents.

4. DETENTION
Students with attendance below 65% in any subject will be detained and will not be permitted to appear in End-Semester Examinations for that subject. They will need to repeat the semester.

5. LEAVE OF ABSENCE
Medical leave requires submission of a medical certificate from a registered practitioner within 3 days of returning. Event participation requires prior approval from HOD.

6. ATTENDANCE MONITORING
Attendance is recorded digitally for each class. Students can view their real-time attendance through the CampusOS portal. Automated alerts are sent when attendance drops below 80%.

7. IMPACT ON INTERNALS
Attendance below 75% may also impact eligibility for internal assessment marks as per faculty discretion.`,
      chunkCount: 3,
    },
    {
      title: "Placement Policy 2025–26",
      category: "PLACEMENT_POLICY",
      source: "Training & Placement Cell",
      content: `PLACEMENT POLICY — BATCH 2022–2026

1. ELIGIBILITY CRITERIA
Tier 1 Companies (Package > 15 LPA):
  - Minimum CGPA: 8.0 (no rounding)
  - No active backlogs
  - Minimum 75% aggregate in all previous semesters
  - No history of disciplinary action

Tier 2 Companies (Package 8–15 LPA):
  - Minimum CGPA: 7.0
  - No active backlogs at time of applying

Tier 3 Companies (Package < 8 LPA):
  - Minimum CGPA: 6.0
  - Maximum 1 backlog (must be cleared before joining)

2. ONE OFFER RULE
Once a student accepts a job offer from any company, they are no longer eligible to participate in further placement drives (Super Dream Company drives excluded).

3. SUPER DREAM COMPANIES
Packages above 25 LPA are classified as "Super Dream." Students with an existing offer may apply for Super Dream companies with written permission from the Placement Officer.

4. MULTIPLE APPLICATIONS
Students may apply to multiple companies simultaneously during the initial application phase. Once shortlisted by 2+ Tier 1 companies, they must inform the Placement Cell for coordination.

5. PLACEMENT CALENDAR 2025–26
  - Phase 1 (Dream Companies): August – October 2025
  - Phase 2 (Core Companies): November – January 2026
  - Phase 3 (IT Services): February – March 2026
  - Walk-ins & Off-campus: Rolling basis

6. RESUME SUBMISSION
All resumes must be submitted through the CampusOS portal by July 31, 2025. The Placement Cell will verify and approve resumes before sharing with companies.

7. SALARY PACKAGE BREAKDOWN
CTC (Cost to Company) includes base salary + variable pay + joining bonus + ESOPs (for eligible companies). Students are advised to negotiate only after receiving the offer letter.`,
      chunkCount: 4,
    },
    {
      title: "Academic Calendar – Semester 6 (2025–26)",
      category: "ACADEMIC_CALENDAR",
      source: "Academic Office",
      content: `ACADEMIC CALENDAR — SEMESTER 6 (January – June 2026)

SEMESTER DATES
  - Semester Start: January 6, 2026
  - Semester End (Regular Classes): April 30, 2026
  - Total Teaching Days: 90

INTERNAL ASSESSMENTS
  - Internal Assessment 1 (IA-1): February 17–21, 2026
  - Internal Assessment 2 (IA-2): March 24–28, 2026
  - Model Examinations: April 13–18, 2026

END-SEMESTER EXAMINATIONS
  - Registration Deadline: April 5, 2026
  - Examination Dates: May 5–20, 2026
  - Results Declaration: June 15, 2026

HOLIDAYS
  - Republic Day: January 26
  - Holi: March 14
  - Good Friday: April 18
  - Tamil New Year / Vishu: April 14
  - May Day: May 1

IMPORTANT DATES
  - Last date to clear backlogs: March 31, 2026
  - Attendance shortfall condonation requests: By April 10, 2026
  - Graduation ceremony (tentative): June 28, 2026

GRADING SYSTEM
  - O (Outstanding): 91–100 → 10 grade points
  - A+ (Excellent): 81–90 → 9 grade points
  - A (Very Good): 71–80 → 8 grade points
  - B+ (Good): 61–70 → 7 grade points
  - B (Above Average): 51–60 → 6 grade points
  - C (Average): 41–50 → 5 grade points
  - F (Fail): Below 40 → 0 grade points (Reappear required)
  
CGPA Calculation: Weighted average of grade points across all courses, weighted by credit hours.`,
      chunkCount: 3,
    },
    {
      title: "GPA Prediction & Academic Performance Guide",
      category: "HANDBOOK",
      source: "Student Academic Advisory",
      content: `GPA PREDICTION & ACADEMIC SUCCESS GUIDE

HOW CGPA IS CALCULATED
CGPA = Sum(Grade Points × Credits) / Sum(Credits)
Example: If you score A+ (9) in a 4-credit subject and A (8) in a 3-credit subject:
CGPA = (9×4 + 8×3) / (4+3) = (36+24)/7 = 60/7 = 8.57

PREDICTING YOUR SEMESTER GPA
To predict your end-semester GPA, consider:
1. Internal Assessment marks (contribute ~30% of final grade)
2. End-semester exam performance (contributes ~70%)
3. Practicals/Lab (if applicable, weighted separately)

STRATEGIES TO IMPROVE CGPA
1. Focus on high-credit subjects first (4-credit subjects impact GPA more)
2. Target 'O' grade (91+) in subjects where you are strong
3. In subjects where you're weak, aim for at least 'B+' (61+) to maintain GPA
4. Attend all classes — attendance impacts internal marks and exam eligibility
5. Form study groups for theory subjects (OS, TOC, CN, DBMS)

AT-RISK THRESHOLD
If your current semester performance suggests < 6.0 in any subject, you're at risk of failing and needing a supplementary exam. Seek faculty guidance immediately.

TOP TIPS FROM PLACED STUDENTS
- "Focus on DS/Algorithms even in non-CS subjects — interviewers test fundamentals"
- "CGPA above 8.0 opens doors to dream companies. Prioritize it."
- "Attend placement training workshops offered by the T&P cell"`,
      chunkCount: 2,
    },
    {
      title: "Library Rules & Borrowing Policy",
      category: "REGULATIONS",
      source: "Central Library",
      content: `LIBRARY RULES & BORROWING POLICY

BORROWING ELIGIBILITY
- Students (UG): 2 books at a time, maximum 14-day borrowing period
- Students (PG): 3 books at a time, maximum 21-day borrowing period
- Faculty: 5 books, maximum 60-day borrowing period

FINE FOR LATE RETURN
- ₹2 per day per book after the due date
- Books more than 30 days overdue will be considered lost; replacement cost applies
- Fine must be cleared before appearing in End-Semester Examinations

RENEWAL POLICY
- Books can be renewed once online if no one else has reserved the book
- Renewal must be done before the due date
- Maximum 1 renewal per book per student

REFERENCE BOOKS
Reference books are not available for borrowing. They can only be used within the library premises. Photocopying service available at ₹1/page.

DIGITAL LIBRARY ACCESS
All students have access to:
- IEEE Xplore (engineering papers and journals)
- Springer Link (computer science, mathematics)
- NPTEL (video lectures by IIT professors)
Access via campus network or VPN using college email credentials.

RECOMMENDED RESOURCES FOR PLACEMENTS
1. "Cracking the Coding Interview" — Gayle Laakmann McDowell (Shelf: PLACEMENT-1)
2. "Elements of Programming Interviews" — Aziz, Lee, Prakash (Shelf: PLACEMENT-2)
3. "System Design Interview" — Alex Xu (Shelf: PLACEMENT-3)
These books are in high demand. Reserve online in advance.`,
      chunkCount: 2,
    },
    {
      title: "DBMS Syllabus & Study Guide – Semester 6",
      category: "SYLLABUS",
      source: "CSE Department",
      content: `DATABASE MANAGEMENT SYSTEMS (CS605) — SYLLABUS

UNIT 1: Introduction to Databases (12 hours)
- Database system concepts and architecture
- Entity-Relationship (ER) model, ER diagrams
- Relational model: tuples, attributes, domains, keys
- Relational algebra: select, project, join, union, difference, intersection
- Mapping ER models to relational schema

UNIT 2: SQL (15 hours)
- DDL: CREATE, ALTER, DROP tables and constraints
- DML: INSERT, UPDATE, DELETE, SELECT
- Joins: INNER, LEFT, RIGHT, FULL OUTER
- Subqueries, correlated subqueries, EXISTS
- Aggregation: GROUP BY, HAVING, COUNT, SUM, AVG, MAX, MIN
- Views, Indexes, Stored Procedures, Triggers

UNIT 3: Normalization (10 hours)
- Functional dependencies
- Normal forms: 1NF, 2NF, 3NF, BCNF
- Lossless decomposition and dependency preservation
- Multivalued dependencies and 4NF

UNIT 4: Transactions & Concurrency (12 hours)
- ACID properties
- Transaction states and serializability
- Concurrency control: locks (shared, exclusive), 2-Phase Locking
- Deadlock detection and prevention
- Isolation levels: Read Uncommitted, Read Committed, Repeatable Read, Serializable

UNIT 5: Storage & Indexing (8 hours)
- File organization: heap, sorted, hash
- Indexing: B-Tree and B+ Tree indexes
- Query optimization: cost-based optimization, query execution plans

RECOMMENDED BOOKS:
1. "Database System Concepts" — Silberschatz, Korth (Primary)
2. "Fundamentals of Database Systems" — Elmasri, Navathe (Reference)

INTERNAL ASSESSMENT PATTERN:
- IA-1: Units 1–2 (30 marks)
- IA-2: Units 3–4 (30 marks)
- End-semester: All 5 units (70 marks)`,
      chunkCount: 3,
    },
    {
      title: "Placement Preparation Guide – DSA & System Design",
      category: "HANDBOOK",
      source: "Training & Placement Cell",
      content: `PLACEMENT PREPARATION GUIDE

PHASE 1: FOUNDATION (Month 1–2)
Data Structures to master:
- Arrays, Strings, Linked Lists (operations, reversal, cycle detection)
- Stacks, Queues, Priority Queues
- Trees: Binary Trees, BST, AVL Trees, Heaps
- Graphs: BFS, DFS, Shortest Path (Dijkstra, Bellman-Ford)
- Hash Tables, Hash Maps

Algorithms to master:
- Sorting: Quick Sort, Merge Sort, Heap Sort (understand time complexity)
- Searching: Binary Search (and all its variants)
- Dynamic Programming: Fibonacci, Knapsack, LCS, Edit Distance
- Greedy: Activity Selection, Huffman Coding
- Recursion and Backtracking

PHASE 2: PROBLEM SOLVING (Month 3–4)
LeetCode targets by difficulty:
- Easy: 50+ problems (must be < 10 min each)
- Medium: 100+ problems (must be < 20 min each)
- Hard: 20+ problems (at least attempt; understand solutions)

Topic-wise focus:
- Two Pointers: 15 problems
- Sliding Window: 10 problems
- BFS/DFS: 20 problems
- DP: 30 problems
- Graph: 20 problems

PHASE 3: SYSTEM DESIGN (Month 5)
Topics to study:
- Horizontal vs Vertical Scaling
- Load Balancing strategies
- Database sharding and replication
- Caching (Redis, Memcached)
- Message Queues (Kafka, RabbitMQ)
- Microservices vs Monolith
- CAP Theorem

Practice designing:
- URL shortener (e.g., bit.ly)
- Ride-sharing (e.g., Uber)
- Social media feed
- Chat application

COMPANY-SPECIFIC PREPARATION
Google: Heavy on algorithms. Expect 5 rounds. Focus on graph problems, DP, and clean code.
Microsoft: Mix of DSA and behavioral. 4–5 rounds. STAR method for HR.
Amazon: Leadership Principles are critical. 4 rounds. Include behavioral preparation.
PhonePe/Swiggy: Backend engineering focus. Know REST APIs, databases, system design.
TCS/Infosys: Aptitude + basic coding. Quantitative reasoning practice.`,
      chunkCount: 4,
    },
    {
      title: "College Fee Structure & Scholarship Policy",
      category: "HANDBOOK",
      source: "Finance Office",
      content: `FEE STRUCTURE & SCHOLARSHIP POLICY 2025–26

TUITION FEE (ANNUAL)
- Computer Science & Engineering: ₹1,20,000
- Electronics & Communication: ₹1,15,000  
- Mechanical Engineering: ₹1,10,000
(Note: Government quota seats: 50% concession on tuition fee)

OTHER FEES (ANNUAL)
- Exam Registration Fee: ₹2,500 (per semester)
- Library Fee: ₹1,500
- Lab Fee: ₹5,000 (for practical-heavy departments)
- Hostel Fee: ₹35,000/year (optional)
- Bus Fee: ₹8,000–12,000 (based on distance)

SCHOLARSHIP SCHEMES

1. Merit Scholarship (College-level)
- CGPA 9.0 and above: 25% tuition fee waiver for next semester
- CGPA 8.5–8.99: 15% tuition fee waiver
- Top ranker in department: Full tuition fee waiver for 1 semester

2. Government Scholarships
- SC/ST Students: Apply at scholarship.up.gov.in (state-specific portal)
- OBC Students: Post-matric scholarship available
- Minority Students: Maulana Azad National Fellowship

3. Need-Based Financial Aid
- Annual family income < ₹3 LPA: 50% tuition fee waiver (on application)
- Documentation: Income certificate, bank statement, ration card

PAYMENT DEADLINES
- Semester 1 (odd): Before August 15
- Semester 2 (even): Before January 15
- Late payment fine: ₹100/day

PAYMENT MODES
- Online: College portal payment gateway (NEFT/UPI/Cards)
- Offline: DD in favour of "Principal, [College Name]"`,
      chunkCount: 2,
    },
  ];

  for (const doc of ragDocs) {
    await db.ragDocument.create({ data: doc });
  }
  console.log(`  ✓ ${ragDocs.length} RAG knowledge base documents`);

  // ── 16. Analytics Snapshots ───────────────────────────────────────────────
  console.log("Creating analytics snapshots...");
  await db.analyticsSnapshot.deleteMany({});
  const analyticsData = [
    { scope: "DEPARTMENT", scopeId: deptCSE.id, metric: "ATTENDANCE_RATE", value: 78.4, period: "SEMESTER" },
    { scope: "DEPARTMENT", scopeId: deptCSE.id, metric: "PLACEMENT_RATE", value: 82.5, period: "YEARLY" },
    { scope: "DEPARTMENT", scopeId: deptCSE.id, metric: "GPA_AVG", value: 8.12, period: "SEMESTER" },
    { scope: "DEPARTMENT", scopeId: deptCSE.id, metric: "RISK_COUNT", value: 12, period: "SEMESTER" },
    { scope: "COLLEGE", metric: "ATTENDANCE_RATE", value: 76.8, period: "SEMESTER", scopeId: null },
    { scope: "COLLEGE", metric: "PLACEMENT_RATE", value: 78.3, period: "YEARLY", scopeId: null },
    { scope: "COLLEGE", metric: "GPA_AVG", value: 7.89, period: "SEMESTER", scopeId: null },
    { scope: "STUDENT", scopeId: studentSneha.id, metric: "ATTENDANCE_RATE", value: 75.0, period: "SEMESTER" },
    { scope: "STUDENT", scopeId: studentSneha.id, metric: "GPA_AVG", value: 9.12, period: "SEMESTER" },
    { scope: "STUDENT", scopeId: studentArjun.id, metric: "ATTENDANCE_RATE", value: 61.3, period: "SEMESTER" },
    { scope: "STUDENT", scopeId: studentArjun.id, metric: "GPA_AVG", value: 7.45, period: "SEMESTER" },
  ];
  await db.analyticsSnapshot.createMany({ data: analyticsData });
  console.log("  ✓ Analytics snapshots created");

  // ─── Summary ─────────────────────────────────────────────────────────────
  console.log(`
╔══════════════════════════════════════════════════╗
║     CampusOS Seed Completed Successfully! 🎉    ║
╠══════════════════════════════════════════════════╣
║ LOGIN CREDENTIALS (password: password123)       ║
║                                                  ║
║ 👩 Student (good standing):                      ║
║    sneha@campusos.edu                            ║
║    CGPA: 9.12 | Offer from PhonePe              ║
║                                                  ║
║ 👦 Student (at-risk attendance):                 ║
║    arjun@campusos.edu                            ║
║    CGPA: 7.45 | Attendance warnings             ║
║                                                  ║
║ 👨‍💼 Placement Officer:                           ║
║    placement@campusos.edu                        ║
║                                                  ║
║ 👨‍🏫 Faculty:                                     ║
║    prof.kumar@campusos.edu                       ║
║                                                  ║
║ 🔑 Admin:                                        ║
║    admin@campusos.edu                            ║
╚══════════════════════════════════════════════════╝
`);
}

main()
  .catch((e) => { console.error("Seed error:", e); process.exit(1); })
  .finally(() => db.$disconnect());
