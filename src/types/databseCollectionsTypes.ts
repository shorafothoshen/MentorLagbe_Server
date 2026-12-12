import { type ObjectId } from "mongodb";

export type Plan = "free" | "pro";

export type UserRole = "student" | "tutor" | "admin";

export type ApplicationStatus = "Pending" | "Accepted" | "Rejected";
export type TuitionMode = "Online" | "Offline";
export type ApprovalStatus = "Pending" | "Approved" | "Rejected";



export interface User {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  phone?: string;
  bio?: string;
  plan: Plan;
  createdAt: Date;
}

export interface Application {
  tuitionId: ObjectId;
  tuitionTitle: string;
  subject: string;
  monthlyFee: number;
  tutorEmail: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  preferredSchedule: string;
  studentNote: string;
  status: ApplicationStatus;
  appliedAt: Date;
}

export interface Tuition {
  title: string;
  subject: string;
  classLevel: string;
  mode: TuitionMode;
  location: string;
  monthlyFee: number;
  daysPerWeek: number;
  bannerImage: string;
  description: string;
  tutorName: string;
  tutorEmail: string;
  approvalStatus: ApprovalStatus;
  isActive: boolean;
  createdAt: Date;
}

export interface Bookmark {
  tuitionId: ObjectId;
  userEmail: string;
  createdAt: Date;
}

export interface Payment {
  userEmail: string;
  userName: string;
  userRole: UserRole;
  planName: string;
  amount: number;
  currency: string;
  transactionId: string;
  stripeSessionId: string;
  paymentStatus: "paid";
  paidAt: Date;
}
