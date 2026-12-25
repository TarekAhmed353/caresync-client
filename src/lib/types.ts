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

export type SlotState = "open" | "held" | "booked" | "completed" | "expired";

export type Slot = {
  id: string;
  doctorId: string;
  start: string;
  end: string;
  fee: number;
  mode: ConsultationMode;
  clinic: string;
  city: string;
  state: SlotState;
  appointment: {
    id: string;
    status: string;
    paymentStatus: string;
    patientName: string;
  } | null;
};

export type AvailableSlot = {
  id: string;
  start: string;
  end: string;
  fee: number;
  mode: ConsultationMode;
};

export type Review = {
  id: string;
  patientName: string;
  patientImage?: string | null;
  rating: number;
  comment: string;
  createdAt: string;
};

export type AppointmentStatus = "pending" | "confirmed" | "in-progress" | "completed" | "cancelled";

export type Appointment = {
  id: string;
  slotId: string;
  doctorId: string;
  patientId: string;
  doctorName: string;
  doctorPhoto?: string | null;
  department: string;
  departmentName: string;
  clinic: string;
  city: string;
  registrationNumber: string;
  patientName: string;
  patientEmail: string;
  slotStart: string;
  slotEnd: string;
  mode: ConsultationMode;
  fee: number;
  symptoms: string;
  status: AppointmentStatus;
  paymentStatus: "unpaid" | "paid";
  holdExpiresAt: string | null;
  attended: boolean | null;
  createdAt: string;
  confirmedAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  cancelReason?: string | null;
  hasCheckout?: boolean;
};
