
import type { Company } from './Company'

export type ApplicationStatus =
    | 'SAVED'
    | 'APPLIED'
    | 'HR_INTERVIEW'
    | 'TECHNICAL_INTERVIEW'
    | 'TEST_TASK'
    | 'FINAL_INTERVIEW'
    | 'OFFER'
    | 'HIRED'
    | 'REJECTED'
    | 'WITHDRAWN'

export type JobSource =
    | 'LINKEDIN'
    | 'DJINNI'
    | 'WORK_UA'
    | 'ROBOTA_UA'
    | 'COMPANY_WEBSITE'
    | 'REFERRAL'
    | 'OTHER'

export type WorkFormat = 'REMOTE' | 'HYBRID' | 'OFFICE'
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH'

export interface JobApplication {
    id: number
    jobTitle: string
    company: Company
    vacancyUrl?: string | null
    source?: JobSource | null
    salaryMin?: number | null
    salaryMax?: number | null
    currency?: string | null
    workFormat?: WorkFormat | null
    city?: string | null
    description?: string | null
    notes?: string | null
    status: ApplicationStatus
    priority?: Priority | null
    appliedAt?: string | null
    createdAt: string
    updatedAt: string
}
