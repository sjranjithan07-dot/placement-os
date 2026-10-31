import { ApiService } from './api';

const institutionalApi = new ApiService(import.meta.env.VITE_INSTITUTIONAL_API_URL ?? '');

export interface Institution {
  id: string;
  name: string;
  aisheCode: string | null;
  branches: string[];
  contactEmail: string | null;
  createdAt: string;
}

export interface Cohort {
  id: string;
  institutionId: string;
  name: string;
  department: string;
  batchYear: number;
  section: string;
  studentCount: number;
  createdAt: string;
}

export interface CreateInstitutionInput {
  name: string;
  aisheCode?: string;
  branches: string[];
  contactEmail?: string;
}

export interface CreateCohortInput {
  name: string;
  department: string;
  batchYear: number;
  section: string;
}

export interface EnrollmentResult {
  requested: number;
  enrolled: number;
  alreadyEnrolled: number;
}

export interface CoordinatorDetail {
  institutionId: string;
  userId: string;
  userName: string;
  userEmail: string;
  department: string;
  assignedBy: string;
  assignedAt: string;
}

export interface EligibleCoordinator {
  userId: string;
  userName: string;
  userEmail: string;
  department: string;
}

export interface PlacementDrive {
  id: string;
  institutionId: string;
  companyName: string;
  roleTitle: string;
  jobDescription?: string;
  packageLpa: number;
  minCgpa: number;
  eligibleDepartments: string[];
  applicationDeadline: string;
  driveDate?: string;
  status: 'ACTIVE' | 'UPCOMING' | 'CLOSED' | 'CANCELLED' | 'COMPLETED';
  applicantCount: number;
  eligible?: boolean;
  hasApplied?: boolean;
  myApplicationStatus?: string;
  createdAt: string;
}

export interface CreateDriveInput {
  companyName: string;
  roleTitle: string;
  jobDescription?: string;
  packageLpa: number;
  minCgpa: number;
  eligibleDepartments: string[];
  applicationDeadline: string;
  driveDate?: string;
}

export interface DriveApplication {
  id: string;
  driveId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  department: string;
  cgpa: number;
  resumeUrl?: string;
  status: 'APPLIED' | 'SHORTLISTED' | 'INTERVIEW_SCHEDULED' | 'REJECTED' | 'OFFERED';
  appliedAt: string;
  updatedAt?: string;
}

export interface StudentApplicationSummary {
  id: string;
  driveId: string;
  companyName: string;
  roleTitle: string;
  packageLpa: number;
  status: string;
  driveStatus: string;
  cgpa: number;
  applicationDeadline: string;
  driveDate?: string;
  appliedAt: string;
}

export interface PlacementOffer {
  id: string;
  institutionId: string;
  driveId?: string | null;
  studentId: string;
  studentName: string;
  studentEmail: string;
  department: string;
  companyName: string;
  roleTitle: string;
  ctcLpa: number;
  offerType: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'FLAGGED';
  verifiedBy?: string | null;
  verifiedAt?: string | null;
  verificationNotes?: string | null;
  joiningDate?: string | null;
  offerLetterUrl?: string | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface CreateOfferInput {
  driveId?: string;
  studentId?: string;
  department?: string;
  companyName: string;
  roleTitle: string;
  ctcLpa: number;
  offerType?: string;
  joiningDate?: string;
  offerLetterUrl?: string;
}

export interface VerifyOfferInput {
  status: 'VERIFIED' | 'REJECTED' | 'FLAGGED' | 'PENDING';
  notes?: string;
}

export interface NirfDepartmentMetric {
  department: string;
  intake: number;
  placed: number;
  placementRate: number;
  averageLpa: number;
  maxLpa: number;
}

export interface NirfRecruiterMetric {
  companyName: string;
  offersCount: number;
  averageCtc: number;
}

export interface NirfReportSummary {
  institutionId: string;
  batchYear: number;
  totalGraduatingStudents: number;
  totalPlacedStudents: number;
  placementPercentage: number;
  medianSalaryLpa: number;
  averageSalaryLpa: number;
  highestSalaryLpa: number;
  departmentMetrics: NirfDepartmentMetric[];
  topRecruiters: NirfRecruiterMetric[];
  generatedAt: string;
}

export const institutionalService = {
  async listInstitutions(): Promise<Institution[]> {
    return (await institutionalApi.get<Institution[]>('/api/institutions')).data;
  },

  async createInstitution(input: CreateInstitutionInput): Promise<Institution> {
    return (await institutionalApi.post<Institution>('/api/institutions', input)).data;
  },

  async listCohorts(institutionId: string): Promise<Cohort[]> {
    return (await institutionalApi.get<Cohort[]>(`/api/institutions/${institutionId}/cohorts`)).data;
  },

  async createCohort(institutionId: string, input: CreateCohortInput): Promise<Cohort> {
    return (await institutionalApi.post<Cohort>(`/api/institutions/${institutionId}/cohorts`, input)).data;
  },

  async enrollStudents(cohortId: string, userIds: string[]): Promise<EnrollmentResult> {
    return (await institutionalApi.post<EnrollmentResult>(`/api/cohorts/${cohortId}/enroll-bulk`, { userIds })).data;
  },

  // Coordinator Management
  async listCoordinators(institutionId: string): Promise<CoordinatorDetail[]> {
    return (await institutionalApi.get<CoordinatorDetail[]>(`/api/institutions/${institutionId}/coordinators`)).data;
  },

  async assignCoordinator(institutionId: string, userId: string): Promise<{ institutionId: string; userId: string; department: string }> {
    return (await institutionalApi.post<{ institutionId: string; userId: string; department: string }>(
      `/api/institutions/${institutionId}/coordinators`,
      { userId }
    )).data;
  },

  async unassignCoordinator(institutionId: string, userId: string): Promise<void> {
    await institutionalApi.delete(`/api/institutions/${institutionId}/coordinators/${userId}`);
  },

  async listEligibleCoordinators(institutionId: string): Promise<EligibleCoordinator[]> {
    return (await institutionalApi.get<EligibleCoordinator[]>(`/api/institutions/${institutionId}/eligible-coordinators`)).data;
  },

  // Placement Drives
  async listDrives(institutionId: string): Promise<PlacementDrive[]> {
    return (await institutionalApi.get<PlacementDrive[]>(`/api/institutions/${institutionId}/drives`)).data;
  },

  async getDrive(driveId: string): Promise<{
    drive: PlacementDrive;
    applicantCount: number;
    eligible: boolean;
    hasApplied: boolean;
    myApplicationStatus?: string;
    myApplicationId?: string;
  }> {
    return (await institutionalApi.get<{
      drive: PlacementDrive;
      applicantCount: number;
      eligible: boolean;
      hasApplied: boolean;
      myApplicationStatus?: string;
      myApplicationId?: string;
    }>(`/api/drives/${driveId}`)).data;
  },

  async createDrive(institutionId: string, input: CreateDriveInput): Promise<PlacementDrive> {
    return (await institutionalApi.post<PlacementDrive>(`/api/institutions/${institutionId}/drives`, input)).data;
  },

  async updateDriveStatus(driveId: string, status: string): Promise<PlacementDrive> {
    return (await institutionalApi.patch<PlacementDrive>(`/api/drives/${driveId}/status`, { status })).data;
  },

  async applyToDrive(driveId: string, input: { cgpa: number; resumeUrl?: string }): Promise<DriveApplication> {
    return (await institutionalApi.post<DriveApplication>(`/api/drives/${driveId}/apply`, input)).data;
  },

  async listDriveApplications(driveId: string): Promise<DriveApplication[]> {
    return (await institutionalApi.get<DriveApplication[]>(`/api/drives/${driveId}/applications`)).data;
  },

  async updateApplicationStatus(applicationId: string, status: string): Promise<DriveApplication> {
    return (await institutionalApi.patch<DriveApplication>(`/api/applications/${applicationId}/status`, { status })).data;
  },

  async getMyApplications(): Promise<StudentApplicationSummary[]> {
    return (await institutionalApi.get<StudentApplicationSummary[]>('/api/drives/my-applications')).data;
  },

  // Placement Offers & Verification
  async listOffers(institutionId: string, params?: { department?: string; status?: string; search?: string }): Promise<PlacementOffer[]> {
    return (await institutionalApi.get<PlacementOffer[]>(`/api/institutions/${institutionId}/offers`, params)).data;
  },

  async createOffer(institutionId: string, input: CreateOfferInput): Promise<PlacementOffer> {
    return (await institutionalApi.post<PlacementOffer>(`/api/institutions/${institutionId}/offers`, input)).data;
  },

  async verifyOffer(offerId: string, input: VerifyOfferInput): Promise<PlacementOffer> {
    return (await institutionalApi.patch<PlacementOffer>(`/api/offers/${offerId}/verify`, input)).data;
  },

  // NIRF / AICTE Audit Reports
  async getNirfReport(institutionId: string, batchYear = 2025): Promise<NirfReportSummary> {
    return (await institutionalApi.get<NirfReportSummary>(`/api/institutions/${institutionId}/reports/nirf`, { batchYear })).data;
  },

  getNirfCsvExportUrl(institutionId: string, batchYear = 2025): string {
    return `/api/institutions/${institutionId}/reports/nirf/export-csv?batchYear=${batchYear}`;
  }
};
