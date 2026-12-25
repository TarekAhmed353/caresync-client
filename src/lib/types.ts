export type DoctorStatus = "pending" | "approved" | "rejected" | "suspended";

export type ConsultationMode = "in-person" | "online";

export type Department = {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  doctorCount?: number;
  isActive?: boolean;
};

export type Doctor = {
  id: string;
  name: string;
  photo: string | null;
  department: string;
  departmentName: string;
  conditions: string[];
  qualifications: string;
  registrationNumber: string;
  experienceYears: number;
  clinic: string;
  city: string;
  baseFee: number;
  bio: string;
  status: DoctorStatus;
  isVerified: boolean;
  averageRating: number;
  reviewCount: number;
  nextSlotStart?: string | null;
  createdAt: string;
};

export type OwnDoctor = Doctor & {
  userId: string;
  licenseImage: string;
  rejectionReason: string | null;
};

export type Paginated<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
