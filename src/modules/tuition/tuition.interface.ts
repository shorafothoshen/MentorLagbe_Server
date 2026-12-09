export type TuitionSubject =
  | "Math"
  | "Physics"
  | "Chemistry"
  | "Biology"
  | "English"
  | "Programming"
  | "IELTS"
  | "Accounting"

export type TuitionClassLevel =
  | "Class 1"
  | "Class 2"
  | "Class 3"
  | "Class 4"
  | "Class 5"
  | "Class 6"
  | "Class 7"
  | "Class 8"
  | "Class 9"
  | "Class 10"
  | "Class 11"
  | "Class 12"
  | "HSC"
  | "Admission"
  | "University"
  | "IELTS Preparation"

export type TuitionMode = "Online" | "Offline"

export type TuitionApprovalStatus = "Pending" | "Approved" | "Rejected"

export interface Tuition {
  _id: string
  title: string
  subject: TuitionSubject
  classLevel: TuitionClassLevel
  mode: TuitionMode
  location: string
  monthlyFee: number
  daysPerWeek: number
  bannerImage: string
  description: string
  tutorName: string
  tutorEmail: string
  approvalStatus: TuitionApprovalStatus
  isActive: boolean
  createdAt: string
}
