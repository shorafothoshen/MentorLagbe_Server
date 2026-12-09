export type ApplicationStatus =
  | "Applied"
  | "Reviewing"
  | "Shortlisted"
  | "Accepted"
  | "Rejected"
  | "Withdrawn"

export interface Application {
  _id: string
  tuitionId: string
  tuitionTitle: string
  studentId: string
  studentName: string
  studentEmail: string
  tutorId: string
  status: ApplicationStatus
  coverLetter: string
  createdAt: string
}
