import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Alumni Network database...");

  const demoPassword = await bcrypt.hash("Alumni2026!", 12);

  const usersData = [
    {
      email: "admin@alumninetwork.edu",
      name: "Dr. Margaret Vance",
      role: "ADMIN" as const,
      accountType: "ALUMNI" as const,
      graduationYear: 2004,
      department: "Computer Science",
      currentJobTitle: "Dean of Alumni Relations",
      currentCompany: "University Office",
      location: "Boston, MA",
      bio: "Leading community engagement, scholarship stewardship, and global alumni chapters for over a decade.",
      skills: JSON.stringify(["Leadership", "Higher Education", "Philanthropy", "Public Speaking"]),
      isMentor: true,
      isVerified: true,
    },
    {
      email: "sarah.chen@alumninetwork.edu",
      name: "Sarah Chen",
      role: "USER" as const,
      accountType: "ALUMNI" as const,
      graduationYear: 2018,
      department: "Computer Science",
      currentJobTitle: "Staff Software Engineer",
      currentCompany: "Stripe",
      location: "San Francisco, CA",
      bio: "Working on global payment infrastructure. Happy to mentor engineers preparing for systems design or career transitions.",
      skills: JSON.stringify(["Distributed Systems", "TypeScript", "Go", "System Design"]),
      linkedIn: "https://linkedin.com",
      github: "https://github.com",
      isMentor: true,
      isVerified: true,
    },
    {
      email: "marcus.reed@alumninetwork.edu",
      name: "Marcus Reed",
      role: "USER" as const,
      accountType: "ALUMNI" as const,
      graduationYear: 2015,
      department: "Electrical Engineering",
      currentJobTitle: "Co-Founder & CTO",
      currentCompany: "Helios Robotics",
      location: "Austin, TX",
      bio: "Building autonomous warehouse robotics. Advising technical founders on early hiring, hardware iteration, and seed fundraising.",
      skills: JSON.stringify(["Robotics", "Embedded C++", "Fundraising", "Product Strategy"]),
      isMentor: true,
      isVerified: true,
    },
    {
      email: "priya.nair@alumninetwork.edu",
      name: "Priya Nair",
      role: "USER" as const,
      accountType: "ALUMNI" as const,
      graduationYear: 2016,
      department: "Industrial Design",
      currentJobTitle: "Principal Product Designer",
      currentCompany: "Figma",
      location: "New York, NY",
      bio: "Focused on design systems, collaborative tools, and editorial interfaces. Open for portfolio reviews each month.",
      skills: JSON.stringify(["Design Systems", "UX Research", "Figma", "Prototyping"]),
      isMentor: true,
      isVerified: true,
    },
    {
      email: "david.okafor@alumninetwork.edu",
      name: "David Okafor",
      role: "USER" as const,
      accountType: "ALUMNI" as const,
      graduationYear: 2012,
      department: "Economics",
      currentJobTitle: "Managing Director",
      currentCompany: "Northstar Ventures",
      location: "Chicago, IL",
      bio: "Investing in climate tech and enterprise software. Always eager to meet ambitious alumni operators and researchers.",
      skills: JSON.stringify(["Venture Capital", "Financial Modeling", "Climate Tech", "Strategy"]),
      isMentor: true,
      isVerified: true,
    },
    {
      email: "elena.morales@alumninetwork.edu",
      name: "Dr. Elena Morales",
      role: "USER" as const,
      accountType: "ALUMNI" as const,
      graduationYear: 2013,
      department: "Bioengineering",
      currentJobTitle: "Lead Research Scientist",
      currentCompany: "Moderna",
      location: "Cambridge, MA",
      bio: "Researching mRNA delivery platforms and mentoring undergraduates exploring graduate school or biotech careers.",
      skills: JSON.stringify(["Biotech", "R&D", "Clinical Trials", "Academic Advising"]),
      isMentor: true,
      isVerified: true,
    },
    {
      email: "arjun.patel@alumninetwork.edu",
      name: "Arjun Patel",
      role: "USER" as const,
      accountType: "ALUMNI" as const,
      graduationYear: 2020,
      department: "Business Administration",
      currentJobTitle: "Senior Product Manager",
      currentCompany: "Linear",
      location: "Seattle, WA",
      bio: "Building calm productivity software for fast-moving product teams.",
      skills: JSON.stringify(["Product Management", "Analytics", "SQL", "Go-to-Market"]),
      isMentor: true,
      isVerified: false,
    },
    {
      email: "claire.dubois@alumninetwork.edu",
      name: "Claire Dubois",
      role: "USER" as const,
      accountType: "RECRUITER" as const,
      graduationYear: 2017,
      department: "Psychology",
      currentJobTitle: "Technical Talent Lead",
      currentCompany: "Anthropic",
      location: "San Francisco, CA",
      bio: "Connecting exceptional graduates and experienced alumni with research and engineering roles.",
      skills: JSON.stringify(["Recruiting", "Talent Strategy", "Interview Coaching"]),
      isMentor: false,
      isVerified: true,
    },
    {
      email: "maya.lin@alumninetwork.edu",
      name: "Maya Lin",
      role: "USER" as const,
      accountType: "STUDENT" as const,
      graduationYear: 2027,
      department: "Computer Science",
      currentJobTitle: "Undergraduate Researcher",
      currentCompany: "Vision & Robotics Lab",
      location: "Campus",
      bio: "Junior studying computer vision and human-centered software. Seeking summer engineering internships and alumni mentorship.",
      skills: JSON.stringify(["Python", "PyTorch", "React", "TypeScript"]),
      isMentor: false,
      isVerified: true,
    },
    {
      email: "noah.bennett@alumninetwork.edu",
      name: "Noah Bennett",
      role: "USER" as const,
      accountType: "STUDENT" as const,
      graduationYear: 2028,
      department: "Mechanical Engineering",
      currentJobTitle: "Student Engineer",
      currentCompany: "Solar Car Team",
      location: "Campus",
      bio: "Designing aerodynamic enclosures and battery packs. Looking forward to connecting with alumni in hardware and clean energy.",
      skills: JSON.stringify(["CAD", "SolidWorks", "Thermodynamics", "MATLAB"]),
      isMentor: false,
      isVerified: false,
    },
  ];

  const users = [];
  for (const data of usersData) {
    const user = await prisma.user.upsert({
      where: { email: data.email },
      update: {
        name: data.name,
        role: data.role,
        accountType: data.accountType,
        graduationYear: data.graduationYear,
        department: data.department,
        currentJobTitle: data.currentJobTitle,
        currentCompany: data.currentCompany,
        location: data.location,
        bio: data.bio,
        skills: data.skills,
        linkedIn: data.linkedIn ?? null,
        github: data.github ?? null,
        isMentor: data.isMentor,
        isVerified: data.isVerified,
      },
      create: { ...data, password: demoPassword },
    });
    users.push(user);
  }

  const [admin, sarah, marcus, priya, david, elena, arjun, claire, maya, noah] = users;

  // Clear and re-seed relational demo records only if empty
  const existingEvents = await prisma.event.count();
  if (existingEvents === 0) {
    const day = 1000 * 60 * 60 * 24;
    const events = await Promise.all([
      prisma.event.create({
        data: {
          title: "Annual Homecoming Gala & Awards Dinner",
          description: "Join alumni across five decades inside the Great Hall for an evening of dinner, live music, and our annual Distinguished Alumni Awards.",
          category: "REUNION",
          location: "Great Hall, Main Campus",
          date: new Date(Date.now() + 18 * day),
          endDate: new Date(Date.now() + 18 * day + 4 * 3600000),
          capacity: 250,
          price: 65,
          imageUrl: "/images/event-gala.jpg",
          createdBy: admin.id,
        },
      }),
      prisma.event.create({
        data: {
          title: "Engineering & Leadership Summit 2027",
          description: "A full afternoon of fireside conversations with alumni founders, staff engineers, and research leads exploring AI, energy, and durable systems.",
          category: "LECTURE",
          location: "North Atrium Auditorium",
          date: new Date(Date.now() + 29 * day),
          endDate: new Date(Date.now() + 29 * day + 5 * 3600000),
          capacity: 180,
          price: 0,
          imageUrl: "/images/event-summit.jpg",
          createdBy: marcus.id,
        },
      }),
      prisma.event.create({
        data: {
          title: "Portfolio & Career Mentorship Workshop",
          description: "Small-group roundtable sessions pairing students and early-career graduates with senior mentors in product, design, and software engineering.",
          category: "WORKSHOP",
          location: "Sterling Reading Room",
          date: new Date(Date.now() + 10 * day),
          endDate: new Date(Date.now() + 10 * day + 2.5 * 3600000),
          capacity: 40,
          price: 0,
          imageUrl: "/images/event-workshop.jpg",
          createdBy: priya.id,
        },
      }),
      prisma.event.create({
        data: {
          title: "San Francisco Bay Area Alumni Mixer",
          description: "Casual evening gathering for alumni, interns, and founders living in the Bay Area. Light refreshments provided.",
          category: "NETWORKING",
          location: "SOMA Courtyard, San Francisco",
          date: new Date(Date.now() + 36 * day),
          capacity: 100,
          price: 0,
          imageUrl: "/images/hero-campus.jpg",
          createdBy: sarah.id,
        },
      }),
      prisma.event.create({
        data: {
          title: "Virtual Founder & Seed Fundraising Office Hours",
          description: "Live Q&A with Northstar Ventures and alumni founders sharing practical guidance on narrative, metrics, and first-round term sheets.",
          category: "CAREER",
          location: "Online via Zoom",
          isVirtual: true,
          virtualUrl: "https://example.com/office-hours",
          date: new Date(Date.now() + 14 * day),
          capacity: 120,
          price: 0,
          imageUrl: "/images/event-summit.jpg",
          createdBy: david.id,
        },
      }),
    ]);

    await prisma.eventRSVP.createMany({
      data: [
        { eventId: events[0].id, userId: sarah.id, status: "CONFIRMED" },
        { eventId: events[0].id, userId: priya.id, status: "CONFIRMED" },
        { eventId: events[0].id, userId: david.id, status: "CONFIRMED" },
        { eventId: events[1].id, userId: maya.id, status: "CONFIRMED" },
        { eventId: events[1].id, userId: noah.id, status: "CONFIRMED" },
        { eventId: events[2].id, userId: maya.id, status: "CONFIRMED" },
        { eventId: events[2].id, userId: priya.id, status: "CONFIRMED" },
        { eventId: events[3].id, userId: sarah.id, status: "CONFIRMED" },
      ],
    });
  }

  const existingJobs = await prisma.job.count();
  if (existingJobs === 0) {
    const jobs = await Promise.all([
      prisma.job.create({
        data: {
          title: "Senior Full-Stack Engineer",
          company: "Stripe",
          location: "San Francisco, CA / Hybrid",
          jobType: "FULL_TIME",
          salaryRange: "$185k – $235k",
          description: "Join the global billing platform team building reliable financial APIs and developer-facing dashboards used by millions of businesses.",
          requirements: "4+ years of production TypeScript, React, and backend systems experience. Strong product instincts and clear written communication.",
          skills: JSON.stringify(["TypeScript", "React", "Go", "PostgreSQL"]),
          featured: true,
          postedById: sarah.id,
        },
      }),
      prisma.job.create({
        data: {
          title: "Product Designer, Design Systems",
          company: "Figma",
          location: "New York, NY",
          jobType: "FULL_TIME",
          salaryRange: "$160k – $210k",
          description: "Shape the foundational tokens, components, and accessibility patterns that empower product designers and engineers around the world.",
          requirements: "Portfolio demonstrating systems thinking, crisp visual craft, and deep partnership with front-end engineers.",
          skills: JSON.stringify(["Design Systems", "Figma", "Accessibility", "Prototyping"]),
          featured: true,
          postedById: priya.id,
        },
      }),
      prisma.job.create({
        data: {
          title: "Robotics Software Engineering Intern",
          company: "Helios Robotics",
          location: "Austin, TX",
          jobType: "INTERNSHIP",
          salaryRange: "$48 / hr",
          description: "Spend 12 weeks developing motion-planning simulations and fleet diagnostics alongside senior robotics engineers.",
          requirements: "Currently pursuing a B.S. or M.S. in CS, EE, or Mechanical Engineering. Comfort with C++ or Python.",
          skills: JSON.stringify(["C++", "Python", "ROS2", "Simulation"]),
          postedById: marcus.id,
        },
      }),
      prisma.job.create({
        data: {
          title: "Research Engineer, Alignment & Evals",
          company: "Anthropic",
          location: "San Francisco, CA",
          jobType: "FULL_TIME",
          salaryRange: "$210k – $310k",
          description: "Build scalable evaluation pipelines and empirical tools to understand and improve frontier language models.",
          requirements: "Experience designing rigorous experiments, distributed Python workloads, and interpreting ML benchmarks.",
          skills: JSON.stringify(["Python", "PyTorch", "Evals", "Distributed Systems"]),
          postedById: claire.id,
        },
      }),
      prisma.job.create({
        data: {
          title: "Associate, Climate & Enterprise Investing",
          company: "Northstar Ventures",
          location: "Chicago, IL / Remote",
          jobType: "REMOTE",
          salaryRange: "$135k – $165k",
          description: "Partner with technical founders across grid storage, industrial decarbonization, and applied AI software.",
          requirements: "2+ years in investing, consulting, engineering, or early-stage startup operations.",
          skills: JSON.stringify(["Climate Tech", "Financial Modeling", "Research", "Strategy"]),
          postedById: david.id,
        },
      }),
      prisma.job.create({
        data: {
          title: "Computational Biologist",
          company: "Moderna",
          location: "Cambridge, MA",
          jobType: "FULL_TIME",
          salaryRange: "$145k – $185k",
          description: "Collaborate with wet-lab scientists to model nucleic acid formulations and accelerate therapeutic pipelines.",
          requirements: "M.S. or Ph.D. in Bioengineering, Computational Biology, or related quantitative field.",
          skills: JSON.stringify(["Python", "Bioinformatics", "Statistics", "R"]),
          postedById: elena.id,
        },
      }),
    ]);

    await prisma.jobApplication.create({
      data: {
        jobId: jobs[2].id,
        userId: maya.id,
        note: "Excited to contribute to Helios Robotics this summer—currently researching vision-based manipulation in the campus lab.",
        status: "REVIEWING",
      },
    });
    await prisma.savedJob.create({
      data: { jobId: jobs[0].id, userId: maya.id },
    });
  }

  const existingCampaigns = await prisma.campaign.count();
  if (existingCampaigns === 0) {
    const campaigns = await Promise.all([
      prisma.campaign.create({
        data: {
          slug: "first-generation-scholarship-fund",
          title: "First-Generation Scholarship Fund",
          description: "Direct tuition and housing grants ensuring exceptional first-generation students can graduate debt-free and focus on research and leadership.",
          category: "Scholarships",
          goalAmount: 150000,
          raisedAmount: 112500,
          imageUrl: "/images/hero-campus.jpg",
          createdById: admin.id,
        },
      }),
      prisma.campaign.create({
        data: {
          slug: "innovation-robotics-laboratory",
          title: "Innovation & Robotics Laboratory",
          description: "Equipping a new open-access fabrication studio with modern CNC mills, sensor benches, and collaborative project space for interdisciplinary teams.",
          category: "Facilities",
          goalAmount: 250000,
          raisedAmount: 168400,
          imageUrl: "/images/giving-lab.jpg",
          createdById: marcus.id,
        },
      }),
      prisma.campaign.create({
        data: {
          slug: "student-mentorship-career-fellowships",
          title: "Career & Research Fellowships",
          description: "Summer stipends allowing undergraduates to pursue public-interest internships, non-profit placements, and faculty-led lab fellowships.",
          category: "Fellowships",
          goalAmount: 75000,
          raisedAmount: 58200,
          imageUrl: "/images/event-workshop.jpg",
          createdById: elena.id,
        },
      }),
    ]);

    await prisma.donation.createMany({
      data: [
        {
          userId: david.id,
          campaignId: campaigns[0].id,
          amount: 15000,
          purpose: campaigns[0].title,
          donorName: david.name,
          status: "COMPLETED",
          message: "Grateful for the scholarship that changed my trajectory.",
          paymentId: "pledge_seed_01",
        },
        {
          userId: sarah.id,
          campaignId: campaigns[1].id,
          amount: 5000,
          purpose: campaigns[1].title,
          donorName: sarah.name,
          status: "COMPLETED",
          message: "Excited to see what students build in the new lab.",
          paymentId: "pledge_seed_02",
        },
        {
          userId: priya.id,
          campaignId: campaigns[2].id,
          amount: 2500,
          purpose: campaigns[2].title,
          donorName: priya.name,
          status: "COMPLETED",
          paymentId: "pledge_seed_03",
        },
        {
          userId: marcus.id,
          campaignId: campaigns[1].id,
          amount: 10000,
          purpose: campaigns[1].title,
          isAnonymous: true,
          status: "COMPLETED",
          paymentId: "pledge_seed_04",
        },
        {
          userId: elena.id,
          campaignId: campaigns[0].id,
          amount: 3500,
          purpose: campaigns[0].title,
          donorName: elena.name,
          status: "COMPLETED",
          paymentId: "pledge_seed_05",
        },
      ],
    });
  }

  const existingMentorships = await prisma.mentorshipRequest.count();
  if (existingMentorships === 0) {
    await prisma.mentorshipRequest.createMany({
      data: [
        {
          mentorId: sarah.id,
          menteeId: maya.id,
          subject: "Preparing for Software Engineering Internships",
          message: "Hi Sarah, I'm a junior in CS focusing on distributed systems and would love feedback on my resume and interview preparation plan.",
          area: "Software Engineering",
          goals: "Land a summer backend engineering internship and learn how production payment systems are designed.",
          timeline: "3 months",
          status: "ACCEPTED",
          responseNote: "Happy to chat! Let's schedule a 30-minute call next Tuesday.",
        },
        {
          mentorId: marcus.id,
          menteeId: noah.id,
          subject: "Transitioning from Mechanical Engineering to Robotics",
          message: "Hello Marcus, I lead the enclosure team for Solar Car and am curious how you made the jump into autonomous robotics.",
          area: "Hardware & Startups",
          goals: "Understand key coursework and hands-on projects for robotics roles.",
          timeline: "One semester",
          status: "PENDING",
        },
        {
          mentorId: priya.id,
          menteeId: arjun.id,
          subject: "Design Systems Collaboration for PMs",
          message: "Priya, I'd love to compare notes on how product managers and systems designers partner effectively during rapid product growth.",
          area: "Product & Design",
          goals: "Improve cross-functional handoffs on our roadmap.",
          timeline: "Single conversation",
          status: "COMPLETED",
          responseNote: "Great conversation — feel free to reach out anytime.",
        },
      ],
    });
  }

  console.log("Seed complete. Demo password for seeded accounts: Alumni2026!");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
