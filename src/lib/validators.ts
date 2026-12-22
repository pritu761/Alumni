import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters").max(100),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  accountType: z.enum(["ALUMNI", "STUDENT", "RECRUITER"]).default("ALUMNI"),
  graduationYear: z.coerce.number().int().min(1950).max(2035).optional().nullable(),
  department: z.string().trim().max(100).optional().nullable(),
  currentJobTitle: z.string().trim().max(120).optional().nullable(),
  currentCompany: z.string().trim().max(120).optional().nullable(),
  location: z.string().trim().max(120).optional().nullable(),
  isMentor: z.boolean().optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  accountType: z.enum(["ALUMNI", "STUDENT", "RECRUITER"]).optional(),
  graduationYear: z.coerce.number().int().min(1950).max(2035).optional().nullable(),
  department: z.string().trim().max(100).optional().nullable(),
  currentJobTitle: z.string().trim().max(120).optional().nullable(),
  currentCompany: z.string().trim().max(120).optional().nullable(),
  location: z.string().trim().max(120).optional().nullable(),
  bio: z.string().trim().max(1000).optional().nullable(),
  skills: z.union([z.array(z.string().trim().max(40)), z.string()]).optional().nullable(),
  linkedIn: z.string().trim().url("Enter a valid URL").or(z.literal("")).optional().nullable(),
  github: z.string().trim().url("Enter a valid URL").or(z.literal("")).optional().nullable(),
  website: z.string().trim().url("Enter a valid URL").or(z.literal("")).optional().nullable(),
  isMentor: z.boolean().optional(),
});

export const createEventSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(160),
  description: z.string().trim().max(2000).optional().nullable(),
  category: z.enum(["REUNION", "NETWORKING", "CAREER", "WORKSHOP", "LECTURE", "SOCIAL"]).default("NETWORKING"),
  location: z.string().trim().max(200).optional().nullable(),
  isVirtual: z.boolean().default(false),
  virtualUrl: z.string().trim().url("Enter a valid meeting URL").or(z.literal("")).optional().nullable(),
  date: z.string().refine((val) => !Number.isNaN(Date.parse(val)), "Valid event date is required"),
  endDate: z.string().optional().nullable(),
  capacity: z.coerce.number().int().min(1).max(10000).optional().nullable(),
  price: z.coerce.number().min(0).max(10000).default(0),
  isPublic: z.boolean().default(true),
  imageUrl: z.string().trim().max(500).optional().nullable(),
});

export const rsvpSchema = z.object({
  eventId: z.coerce.number().int().positive(),
  status: z.enum(["CONFIRMED", "DECLINED", "PENDING"]).default("CONFIRMED"),
});

export const createJobSchema = z.object({
  title: z.string().trim().min(3, "Job title is required").max(140),
  company: z.string().trim().min(2, "Company name is required").max(120),
  location: z.string().trim().min(2, "Location is required").max(120),
  jobType: z.enum(["FULL_TIME", "PART_TIME", "INTERNSHIP", "CONTRACT", "REMOTE"]).default("FULL_TIME"),
  salaryRange: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(4000),
  requirements: z.string().trim().max(3000).optional().nullable(),
  skills: z.union([z.array(z.string().trim().max(40)), z.string()]).optional().nullable(),
  applyUrl: z.string().trim().url("Enter a valid application URL").or(z.literal("")).optional().nullable(),
  featured: z.boolean().optional(),
});

export const jobApplySchema = z.object({
  note: z.string().trim().max(1500).optional().nullable(),
});

export const createMentorshipSchema = z.object({
  mentorId: z.coerce.number().int().positive("Please select a mentor"),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters").max(140),
  message: z.string().trim().min(15, "Message must be at least 15 characters").max(2000),
  area: z.string().trim().max(100).optional().nullable(),
  goals: z.string().trim().max(1000).optional().nullable(),
  timeline: z.string().trim().max(100).optional().nullable(),
});

export const updateMentorshipSchema = z.object({
  status: z.enum(["ACCEPTED", "DECLINED", "COMPLETED"]),
  responseNote: z.string().trim().max(1000).optional().nullable(),
});

export const createCampaignSchema = z.object({
  title: z.string().trim().min(4, "Title must be at least 4 characters").max(160),
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(2500),
  category: z.string().trim().min(2).max(80).default("Scholarships"),
  goalAmount: z.coerce.number().positive("Goal amount must be greater than 0").max(100000000),
  imageUrl: z.string().trim().max(500).optional().nullable(),
});

export const createDonationSchema = z.object({
  amount: z.coerce.number().positive("Donation amount must be positive").max(1000000),
  currency: z.enum(["USD", "EUR", "GBP", "INR"]).default("USD"),
  campaignId: z.coerce.number().int().positive().optional().nullable(),
  purpose: z.string().trim().max(160).optional().nullable(),
  donorName: z.string().trim().max(120).optional().nullable(),
  donorEmail: z.string().trim().email().or(z.literal("")).optional().nullable(),
  message: z.string().trim().max(1000).optional().nullable(),
  isAnonymous: z.boolean().default(false),
});

export const adminUpdateUserSchema = z.object({
  isVerified: z.boolean().optional(),
  role: z.enum(["ADMIN", "USER"]).optional(),
  isMentor: z.boolean().optional(),
});
