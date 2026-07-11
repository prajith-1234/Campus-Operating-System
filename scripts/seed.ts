// CampusOS AI — Database Seed
// Seeds realistic institutional data: departments, students, attendance, placements,
// books, RAG knowledge documents, notifications, AI memory, timetable.

import { db } from "../src/lib/db";

async function main() {
  console.log("🌱 Seeding CampusOS AI database...");

  // Clean
  await db.notification.deleteMany();
  await db.aiMemory.deleteMany();
  await db.message.deleteMany();
  await db.conversation.deleteMany();
  await db.borrowHistory.deleteMany();
  await db.attendance.deleteMany();
  await db.timetable.deleteMany();
  await db.interview.deleteMany();
  await db.placementApplication.deleteMany();
  await db.book.deleteMany();
  await db.ragDocument.deleteMany();
  await db.skill.deleteMany();
  await db.company.deleteMany();
  await db.subject.deleteMany();
  await db.course.deleteMany();
  await db.student.deleteMany();
  await db.faculty.deleteMany();
  await db.department.deleteMany();
  await db.user.deleteMany();

  // ============ Departments ============
  const departments = await Promise.all([
    db.department.create({ data: { name: "Computer Science & Engineering", code: "CSE", hod: "Dr. Anjali Verma" } }),
    db.department.create({ data: { name: "Electronics & Communication", code: "ECE", hod: "Dr. Rajesh Kumar" } }),
    db.department.create({ data: { name: "Mechanical Engineering", code: "MECH", hod: "Dr. Priya Singh" } }),
    db.department.create({ data: { name: "Information Technology", code: "IT", hod: "Dr. Vivek Sharma" } }),
  ]);
  const [cse, ece, mech, it] = departments;

  // ============ Users (with hashed passwords) ============
  // Using a simple inline hash for the demo. Password for all demo accounts: "campusos"
  const { hashPassword } = await import("../src/lib/auth/password");
  const pw = hashPassword("campusos");

  const users = await Promise.all([
    db.user.create({ data: { email: "student@campusos.edu", passwordHash: pw, name: "Arjun Mehta", role: "STUDENT", department: "CSE" } }),
    db.user.create({ data: { email: "faculty@campusos.edu", passwordHash: pw, name: "Dr. Anjali Verma", role: "FACULTY", department: "CSE" } }),
    db.user.create({ data: { email: "placement@campusos.edu", passwordHash: pw, name: "Suresh Nair", role: "PLACEMENT_OFFICER", department: "CSE" } }),
    db.user.create({ data: { email: "librarian@campusos.edu", passwordHash: pw, name: "Lakshmi Iyer", role: "LIBRARIAN" } }),
    db.user.create({ data: { email: "admin@campusos.edu", passwordHash: pw, name: "Karthik Reddy", role: "ADMINISTRATOR" } }),
    db.user.create({ data: { email: "principal@campusos.edu", passwordHash: pw, name: "Dr. Meenakshi Sundaram", role: "PRINCIPAL" } }),
    // extra students
    db.user.create({ data: { email: "sneha@campusos.edu", passwordHash: pw, name: "Sneha Patel", role: "STUDENT", department: "CSE" } }),
    db.user.create({ data: { email: "rohan@campusos.edu", passwordHash: pw, name: "Rohan Das", role: "STUDENT", department: "ECE" } }),
    db.user.create({ data: { email: "kavya@campusos.edu", passwordHash: pw, name: "Kavya Rao", role: "STUDENT", department: "IT" } }),
    db.user.create({ data: { email: "aditya@campusos.edu", passwordHash: pw, name: "Aditya Joshi", role: "STUDENT", department: "CSE" } }),
  ]);
  const [studentUser, facultyUser, placementUser, librarianUser, adminUser, principalUser, snehaUser, rohanUser, kavyaUser, adityaUser] = users;

  // ============ Students ============
  const students = await Promise.all([
    db.student.create({ data: { userId: studentUser.id, rollNumber: "CSE20001", departmentId: cse.id, semester: 6, cgpa: 8.42, batchYear: 2022, section: "A", guardianName: "Rajesh Mehta", phone: "+91-9876543210" } }),
    db.student.create({ data: { userId: snehaUser.id, rollNumber: "CSE20045", departmentId: cse.id, semester: 6, cgpa: 9.12, batchYear: 2022, section: "B" } }),
    db.student.create({ data: { userId: rohanUser.id, rollNumber: "ECE19012", departmentId: ece.id, semester: 8, cgpa: 7.85, batchYear: 2021, section: "A" } }),
    db.student.create({ data: { userId: kavyaUser.id, rollNumber: "IT21008", departmentId: it.id, semester: 4, cgpa: 8.91, batchYear: 2023, section: "A" } }),
    db.student.create({ data: { userId: adityaUser.id, rollNumber: "CSE20030", departmentId: cse.id, semester: 6, cgpa: 6.95, batchYear: 2022, section: "A" } }),
  ]);
  const [arjun, sneha, rohan, kavya, aditya] = students;

  // ============ Faculty ============
  const faculty = await db.faculty.create({
    data: { userId: facultyUser.id, departmentId: cse.id, designation: "Professor & HOD", experience: 18 },
  });

  // ============ Courses + Subjects ============
  const courseCSE5 = await db.course.create({ data: { code: "CSE501", name: "Operating Systems", credits: 4, departmentId: cse.id, semester: 5 } });
  const courseCSE6 = await db.course.create({ data: { code: "CSE601", name: "Database Management Systems", credits: 4, departmentId: cse.id, semester: 6 } });
  const courseCSE62 = await db.course.create({ data: { code: "CSE602", name: "Computer Networks", credits: 3, departmentId: cse.id, semester: 6 } });
  const courseCSE63 = await db.course.create({ data: { code: "CSE603", name: "Software Engineering", credits: 3, departmentId: cse.id, semester: 6 } });
  const courseCSE64 = await db.course.create({ data: { code: "CSE604", name: "Theory of Computation", credits: 4, departmentId: cse.id, semester: 6 } });

  const subjects = await Promise.all([
    db.subject.create({ data: { code: "DBMS", name: "Database Management Systems", courseId: courseCSE6.id, departmentId: cse.id, facultyId: faculty.id } }),
    db.subject.create({ data: { code: "CN", name: "Computer Networks", courseId: courseCSE62.id, departmentId: cse.id, facultyId: faculty.id } }),
    db.subject.create({ data: { code: "SE", name: "Software Engineering", courseId: courseCSE63.id, departmentId: cse.id, facultyId: faculty.id } }),
    db.subject.create({ data: { code: "TOC", name: "Theory of Computation", courseId: courseCSE64.id, departmentId: cse.id, facultyId: faculty.id } }),
    db.subject.create({ data: { code: "OS", name: "Operating Systems", courseId: courseCSE5.id, departmentId: cse.id, facultyId: faculty.id } }),
  ]);

  // ============ Timetable ============
  const days = ["MON", "TUE", "WED", "THU", "FRI"];
  const slots = [
    { start: "09:00", end: "10:00" },
    { start: "10:00", end: "11:00" },
    { start: "11:15", end: "12:15" },
    { start: "14:00", end: "15:00" },
    { start: "15:00", end: "16:00" },
  ];
  const rooms = ["A-101", "A-102", "B-201", "Lab-1", "Lab-2"];
  for (const day of days) {
    for (let i = 0; i < slots.length; i++) {
      const subj = subjects[(days.indexOf(day) + i) % subjects.length];
      await db.timetable.create({
        data: {
          subjectId: subj.id,
          day,
          startTime: slots[i].start,
          endTime: slots[i].end,
          room: rooms[i],
          section: "A",
        },
      });
    }
  }

  // ============ Attendance (last 60 days, weighted toward PRESENT) ============
  const attendanceStatuses = ["PRESENT", "PRESENT", "PRESENT", "PRESENT", "PRESENT", "ABSENT", "LATE"];
  for (const student of students) {
    for (const subject of subjects) {
      // 20 sessions per subject
      for (let i = 0; i < 20; i++) {
        const status = attendanceStatuses[Math.floor(Math.random() * attendanceStatuses.length)];
        const date = new Date();
        date.setDate(date.getDate() - i * 2);
        await db.attendance.create({
          data: {
            studentId: student.id,
            subjectCode: subject.code,
            date,
            status,
          },
        });
      }
    }
  }
  // Aditya — short attendance in DBMS
  await db.attendance.updateMany({ where: { studentId: aditya.id, subjectCode: "DBMS" }, data: { status: "ABSENT" } });
  // Force ~30 of them
  const adityaDbms = await db.attendance.findMany({ where: { studentId: aditya.id, subjectCode: "DBMS" }, take: 12 });
  for (const a of adityaDbms) {
    await db.attendance.update({ where: { id: a.id }, data: { status: "ABSENT" } });
  }

  // ============ Companies ============
  const companies = await Promise.all([
    db.company.create({ data: { name: "Google", industry: "Technology", package: 32.5, location: "Bangalore", eligibility: "CGPA >= 8.0, no backlogs" } }),
    db.company.create({ data: { name: "Microsoft", industry: "Technology", package: 28.0, location: "Hyderabad", eligibility: "CGPA >= 7.5" } }),
    db.company.create({ data: { name: "Amazon", industry: "E-commerce", package: 26.0, location: "Bangalore", eligibility: "CGPA >= 7.0, strong DSA" } }),
    db.company.create({ data: { name: "TCS Digital", industry: "IT Services", package: 7.0, location: "Multiple", eligibility: "CGPA >= 7.0, 60% throughout" } }),
    db.company.create({ data: { name: "Infosys", industry: "IT Services", package: 6.5, location: "Multiple", eligibility: "CGPA >= 6.5" } }),
    db.company.create({ data: { name: "Wipro", industry: "IT Services", package: 6.0, location: "Multiple", eligibility: "CGPA >= 6.0" } }),
    db.company.create({ data: { name: "Goldman Sachs", industry: "Finance", package: 22.0, location: "Bangalore", eligibility: "CGPA >= 8.5, strong quant" } }),
    db.company.create({ data: { name: "Atlassian", industry: "SaaS", package: 24.0, location: "Bangalore", eligibility: "CGPA >= 8.0" } }),
  ]);

  // ============ Placement Applications ============
  const placements = await Promise.all([
    db.placementApplication.create({ data: { studentId: arjun.id, companyId: companies[3].id, status: "SHORTLISTED" } }),
    db.placementApplication.create({ data: { studentId: arjun.id, companyId: companies[2].id, status: "APPLIED" } }),
    db.placementApplication.create({ data: { studentId: sneha.id, companyId: companies[0].id, status: "INTERVIEWED" } }),
    db.placementApplication.create({ data: { studentId: sneha.id, companyId: companies[1].id, status: "OFFERED" } }),
    db.placementApplication.create({ data: { studentId: rohan.id, companyId: companies[4].id, status: "OFFERED" } }),
    db.placementApplication.create({ data: { studentId: aditya.id, companyId: companies[5].id, status: "REJECTED" } }),
  ]);

  // ============ Interviews ============
  for (const p of placements) {
    const company = companies.find((c) => c.id === p.companyId)!;
    const student = students.find((s) => s.id === p.studentId)!;
    const date = new Date();
    date.setDate(date.getDate() + 7);
    await db.interview.create({
      data: {
        applicationId: p.id,
        studentId: student.id,
        companyId: company.id,
        round: 1,
        type: "TECHNICAL",
        scheduledAt: date,
        result: p.status === "OFFERED" ? "PASSED" : p.status === "REJECTED" ? "FAILED" : "PENDING",
      },
    });
  }

  // ============ Books ============
  const books = await Promise.all([
    db.book.create({ data: { title: "Introduction to Algorithms", author: "Cormen, Leiserson, Rivest, Stein", isbn: "978-0262033848", category: "Computer Science", totalCopies: 8, available: 3, shelf: "CS-A-12" } }),
    db.book.create({ data: { title: "Operating System Concepts", author: "Silberschatz, Galvin, Gagne", isbn: "978-1118063330", category: "Computer Science", totalCopies: 6, available: 4, shelf: "CS-A-14" } }),
    db.book.create({ data: { title: "Database System Concepts", author: "Silberschatz, Korth, Sudarshan", isbn: "978-0073523323", category: "Computer Science", totalCopies: 5, available: 2, shelf: "CS-B-08" } }),
    db.book.create({ data: { title: "Computer Networks", author: "Andrew Tanenbaum", isbn: "978-0132126953", category: "Computer Science", totalCopies: 4, available: 1, shelf: "CS-B-09" } }),
    db.book.create({ data: { title: "Design Patterns", author: "Gang of Four", isbn: "978-0201633610", category: "Software Engineering", totalCopies: 3, available: 3, shelf: "SE-A-01" } }),
    db.book.create({ data: { title: "Clean Code", author: "Robert C. Martin", isbn: "978-0132350884", category: "Software Engineering", totalCopies: 5, available: 4, shelf: "SE-A-02" } }),
    db.book.create({ data: { title: "Cracking the Coding Interview", author: "Gayle Laakmann McDowell", isbn: "978-0984782857", category: "Placement", totalCopies: 10, available: 6, shelf: "PL-A-01" } }),
    db.book.create({ data: { title: "The Pragmatic Programmer", author: "Hunt, Thomas", isbn: "978-0201616224", category: "Software Engineering", totalCopies: 4, available: 4, shelf: "SE-A-03" } }),
  ]);

  // ============ RAG Knowledge Documents ============
  await db.ragDocument.createMany({
    data: [
      {
        title: "Academic Calendar 2024-25",
        category: "ACADEMIC_CALENDAR",
        source: "Office of the Registrar",
        content: `ACADEMIC CALENDAR 2024-25 — Semester VI (Even Semester)
Orientation: 1 August 2024. Classes begin: 5 August 2024. Last working day: 30 November 2024.
Mid-Semester Examinations: 23 September 2024 to 30 September 2024.
End-Semester Examinations: 2 December 2024 to 20 December 2024.
Results declaration: 31 December 2024.
Semester break: 21 December 2024 to 5 January 2025.
Next semester begins: 6 January 2025.
Holidays: Independence Day (15 Aug), Onam (28 Aug), Gandhi Jayanti (2 Oct), Dussehra (12 Oct), Diwali (1 Nov).
Last date for course withdrawal without W grade: 30 September 2024.
Last date for re-registration of backlogs: 10 August 2024.`,
      },
      {
        title: "Attendance Regulations",
        category: "REGULATIONS",
        source: "Academic Council",
        content: `ATTENDANCE REGULATIONS (per Academic Council Ref AC/2023/14)
1. Every student must attend a minimum of 75% of classes in each subject to be eligible for end-semester examinations.
2. A student with attendance between 65% and 74% may be granted condonation on medical grounds with a fine of Rs. 1000 per subject, subject to approval by the Head of Department.
3. Attendance below 65% in any subject results in detention from the end-semester examination for that subject. The student must repeat the course.
4. Three late entries (more than 10 minutes after class start) count as one absence.
5. Attendance is tracked per section per subject. Participation in institute-sponsored events (tech fests, sports, NSS) counts as attendance upon submission of the participation certificate within 7 days.
6. Attendance shortage lists are published on the 15th and 30th of every month on the student portal. Students may appeal within 3 working days of publication.`,
      },
      {
        title: "Placement Policy 2024-25",
        category: "PLACEMENT_POLICY",
        source: "Office of Placement & Training",
        content: `PLACEMENT POLICY 2024-25
ELIGIBILITY: A student is eligible for campus placements if (a) CGPA >= 6.0 at the start of the placement season, (b) no active backlogs, (c) attendance >= 75% in the current semester, (d) has cleared all dues.
REGISTRATION: Students must register on the placement portal by 15 August 2024. Late registrations are not entertained.
TIER SYSTEM:
- Tier 1 (Dream companies, package >= 20 LPA): A student placed in Tier 1 is NOT allowed to sit for any subsequent company.
- Tier 2 (Premium, 10-20 LPA): A student placed in Tier 2 may sit for ONE Tier 1 company if invited.
- Tier 3 (Standard, < 10 LPA): Open to all unplaced eligible students.
A student placed in any tier is "out of placement" once they accept an offer.
OFFER ACCEPTANCE: Once an offer is accepted verbally or in writing, it is binding. Reneging results in deregistration from the placement process.
PRE-PLACEMENT TALKS (PPT): Mandatory for all registered students. Missing a PPT for a company you are applying to results in disqualification for that company.
DRESS CODE: Formal attire (full-sleeve shirt, trousers, formal shoes) is mandatory for all placement activities.
GRIEVANCE: Placement grievances must be raised within 48 hours of the event at placement@campusos.edu.`,
      },
      {
        title: "Student Handbook 2024",
        category: "HANDBOOK",
        source: "Student Affairs Office",
        content: `STUDENT HANDBOOK 2024 — Code of Conduct
RAGGING: Ragging in any form is a criminal offence under the Anti-Ragging Act, 1997. Penalty: rustication + FIR. Helpline: 1800-180-5522.
DRESS CODE: Decent casuals on regular days. Formal attire on Mondays, during presentations, and for placement activities.
LIBRARY: Loan period 14 days. Renewal allowed once. Fine: Rs. 5/day. Loss of book: 2x cost + Rs. 100 processing.
HOSTEL: Curfew 10:30 PM. Late entry requires warden permission. Overnight leave requires parent's email + HOD approval.
GRIEVANCE REDRESSAL: Three-tier — (1) Faculty Advisor, (2) HOD, (3) Grievance Committee (grievance@campusos.edu).
MENTAL HEALTH: Free counselling at the Wellness Centre, Mon-Fri 9 AM - 5 PM. Confidential. 24x7 helpline: 1800-XXX-XXXX.
EXAM MALPRACTICE: As per Academic Council rules — first offence: zero in that paper + warning; second offence: suspension for one semester; third offence: expulsion.`,
      },
      {
        title: "Circular — Industry Connect Week",
        category: "CIRCULAR",
        source: "Placement Office",
        content: `CIRCULAR: Industry Connect Week 2024
Date: 14 October 2024 to 18 October 2024.
Venue: Main Auditorium + Seminar Halls 1-4.
Schedule:
- 14 Oct (Mon): Inaugural + Google Tech Talk (10 AM, Audi)
- 15 Oct (Tue): Microsoft Workshop on Azure AI (2 PM, SH-1)
- 16 Oct (Wed): Amazon SDE Hiring Talk (11 AM, Audi)
- 17 Oct (Thu): Goldman Sachs Quant Panel (3 PM, SH-2)
- 18 Oct (Fri): Startup Mixer + Closing (5 PM, Lawn)
ELIGIBILITY: All 6th and 8th semester students. Registration mandatory on portal by 12 Oct.
DRESS CODE: Formal.
Contact: placement@campusos.edu`,
      },
      {
        title: "Syllabus — DBMS (CSE601)",
        category: "SYLLABUS",
        source: "CSE Department",
        content: `CSE601 — DATABASE MANAGEMENT SYSTEMS (Semester VI)
CREDITS: 4 (3-1-0)
COURSE OBJECTIVES: To introduce the fundamental concepts of database design, query processing, transactions, and recovery.
UNIT 1 (8 hrs): Introduction — File systems vs DBMS, DBMS architecture, data models, schemas, instances, data independence, database languages, ER model (entities, attributes, relationships, keys).
UNIT 2 (10 hrs): Relational Model — Relational algebra (selection, projection, joins, division), relational calculus, SQL (DDL, DML, DCL, TCL, joins, subqueries, views, indices).
UNIT 3 (8 hrs): Database Design — Functional dependencies, normalization (1NF, 2NF, 3NF, BCNF), denormalization, multi-valued dependencies, 4NF, join dependencies, 5NF.
UNIT 4 (10 hrs): Transaction Management — ACID properties, transaction states, concurrency control (locking protocols, timestamp ordering, MVCC), deadlock detection and prevention, isolation levels.
UNIT 5 (8 hrs): Recovery & Advanced Topics — Log-based recovery, ARIES, shadow paging, NoSQL databases, distributed databases, big data storage.
TEXTBOOKS: Silberschatz, Korth, Sudarshan — Database System Concepts (6th ed.).
REFERENCES: Elmasri & Navathe — Fundamentals of Database Systems; Ramakrishnan & Gehrke — Database Management Systems.
INTERNAL ASSESSMENT: 40 marks (Mid-sem 20 + Assignments 10 + Quiz 10). END-SEM: 60 marks.`,
      },
      {
        title: "Previous Year Question Paper — DBMS 2023",
        category: "QUESTION_PAPER",
        source: "Examination Cell",
        content: `CSE601 DATABASE MANAGEMENT SYSTEMS — END SEMESTER EXAM (Dec 2023)
Time: 3 Hours. Max Marks: 60.
PART A (10x2=20)
1. Define data independence. Distinguish logical vs physical.
2. What is a candidate key? How does it differ from a primary key?
3. State the ACID properties. Define isolation.
4. Differentiate between strong and weak entity set.
5. What is a checkpoint in recovery? Why is it used?
6. Define lossless join decomposition.
7. What is a phantom read? How is it prevented?
8. State the difference between shared lock and exclusive lock.
9. Define BCNF. When is a relation in BCNF?
10. What is a view? Can a view be updated?
PART B (5x8=40)
11. (a) Construct an ER diagram for a university registration system. (b) Convert to relational schema.
12. (a) Explain the architecture of a DBMS with a neat diagram. (b) Discuss data independence.
13. (a) Explain normalization with examples up to BCNF. (b) Why is BCNF stronger than 3NF?
14. (a) Explain two-phase locking protocol. (b) Discuss deadlock prevention schemes.
15. (a) Explain ARIES recovery algorithm. (b) Discuss the undo and redo phases.
Commonly asked topics: ER diagrams, normalization, concurrency control, recovery (ARIES).`,
      },
      {
        title: "Examination Regulations",
        category: "REGULATIONS",
        source: "Examination Cell",
        content: `EXAMINATION REGULATIONS
1. A student must have >= 75% attendance to be eligible for end-semester examinations in each course.
2. Internal assessment carries 40 marks; end-semester carries 60 marks. A student must score >= 30% in end-semester to pass (irrespective of internal marks).
3. Re-evaluation: Apply within 15 days of result declaration. Fee: Rs. 500 per paper. Result declared in 30 days.
4. Supplementary examination: Held in the first week of the next semester for backlog courses.
5. A student with 4 or more active backlogs at the end of a semester is placed on academic probation.
6. Use of any electronic device in the examination hall is malpractice. Smartwatches are not permitted.
7. Hall ticket is mandatory. Download from the student portal 7 days before the exam.`,
      },
      {
        title: "Library Rules & Services",
        category: "REGULATIONS",
        source: "Central Library",
        content: `CENTRAL LIBRARY — RULES & SERVICES
TIMINGS: 8 AM to 10 PM on all working days. 9 AM to 5 PM on Sundays and holidays.
LENDING:
- UG students: 4 books for 14 days.
- PG students: 6 books for 21 days.
- Faculty: 10 books for a semester.
RENEWAL: One renewal allowed (in person or online) if no hold is placed.
FINE: Rs. 5 per day per book. After 30 days overdue, borrowing privileges are suspended.
DIGITAL RESOURCES: IEEE Xplore, ACM Digital Library, Springer, Elsevier ScienceDirect, JSTOR. Off-campus access via VPN.
REFERENCE SECTION: Books in the reference section are not issued. In-library reading only.
INTER-LIBRARY LOAN: Books not available can be requested via DELNET. Turnaround: 7-10 days.
PLAGIARISM CHECK: Turnitin available for project reports. Contact librarian@campusos.edu.
NEW ARRIVALS: Updated on the 1st of every month on the library portal.`,
      },
      {
        title: "Certification Reimbursement Policy",
        category: "PLACEMENT_POLICY",
        source: "Placement Office",
        content: `CERTIFICATION REIMBURSEMENT POLICY
The institute reimburses 50% of the certification fee (up to Rs. 5000) for industry-recognized certifications, subject to the following:
ELIGIBLE CERTIFICATIONS:
- AWS Certified Solutions Architect (Associate / Professional)
- Microsoft Certified: Azure (any track)
- Google Cloud Professional Cloud Architect
- Meta Front-End / Back-End Developer
- TensorFlow Developer Certificate
- Oracle Java Programmer (OCA / OCP)
- Cisco CCNA
CONDITIONS:
1. Student must be in 5th semester or above.
2. CGPA must be >= 7.5.
3. Certification must be cleared in the first attempt.
4. Reimbursement claim within 60 days of certification, with proof of payment and certification.
PROCESS: Apply on the placement portal → HOD approval → Accounts section disbursement (15 working days).
LIMIT: One reimbursement per student per academic year.`,
      },
    ],
  });

  // ============ Notifications ============
  await db.notification.createMany({
    data: [
      { userId: studentUser.id, type: "ATTENDANCE_WARNING", title: "DBMS Attendance Shortage", body: "Your DBMS attendance is 68%. You need 75% to be eligible for end-sem exams. Attend all upcoming classes.", priority: "HIGH", actionUrl: "/attendance" },
      { userId: studentUser.id, type: "PLACEMENT_ALERT", title: "TCS Digital — Shortlisted", body: "You have been shortlisted for TCS Digital. Interview on 15 Oct, 10 AM. Check portal for venue.", priority: "HIGH", actionUrl: "/placements" },
      { userId: studentUser.id, type: "DUE_DATE", title: "Library Book Due Tomorrow", body: "'Cracking the Coding Interview' is due tomorrow. Renew or return to avoid a fine.", priority: "NORMAL", actionUrl: "/library" },
      { userId: studentUser.id, type: "CIRCULAR", title: "Industry Connect Week", body: "Mandatory registration for Industry Connect Week (14-18 Oct). Register by 12 Oct.", priority: "NORMAL", actionUrl: "/circulars" },
      { userId: studentUser.id, type: "REMINDER", title: "DBMS Assignment 3", body: "Submission due 18 Oct 11:59 PM. Topic: Normalization case study.", priority: "NORMAL" },
      { userId: placementUser.id, type: "PLACEMENT_ALERT", title: "Amazon Drive — 45 Applicants", body: "Amazon SDE drive received 45 applications. Shortlist by 14 Oct.", priority: "NORMAL" },
      { userId: facultyUser.id, type: "REMINDER", title: "Submit Internal Marks", body: "Mid-sem marks submission deadline: 5 Oct. Use the faculty portal.", priority: "HIGH" },
      { userId: principalUser.id, type: "SYSTEM", title: "Monthly Placement Report", body: "October placement report is ready. 142 students placed, 38 in Tier 1.", priority: "NORMAL" },
    ],
  });

  // ============ AI Memory ============
  await db.aiMemory.createMany({
    data: [
      { userId: studentUser.id, studentId: arjun.id, category: "CAREER_GOAL", key: "target_role", value: "Software Engineer (Backend) at a product company", importance: 9 },
      { userId: studentUser.id, studentId: arjun.id, category: "WEAK_SUBJECT", key: "TOC", value: "Struggles with automata theory; needs practice on CFG and Turing machines", importance: 8 },
      { userId: studentUser.id, studentId: arjun.id, category: "PREFERRED_COMPANY", key: "top_choice", value: "Atlassian (Backend SRE)", importance: 7 },
      { userId: studentUser.id, studentId: arjun.id, category: "CERTIFICATION", key: "in_progress", value: "AWS Solutions Architect Associate — targeting Dec 2024", importance: 6 },
      { userId: studentUser.id, studentId: arjun.id, category: "LEARNING_GOAL", key: "dsa_target", value: "200 LeetCode problems by placement season", importance: 8 },
      { userId: studentUser.id, studentId: arjun.id, category: "PLACEMENT_PROGRESS", key: "current_status", value: "Shortlisted at TCS Digital; applied to Amazon SDE", importance: 9 },
    ],
  });

  console.log("✅ Seed complete.");
  console.log(`   Departments: ${departments.length}`);
  console.log(`   Users: ${users.length} (default password: "campusos")`);
  console.log(`   Students: ${students.length}`);
  console.log(`   Subjects: ${subjects.length}`);
  console.log(`   Companies: ${companies.length}`);
  console.log(`   Demo login: student@campusos.edu / campusos`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
