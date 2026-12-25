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

export type PatientAppointment = Appointment & {
  review: { rating: number; comment: string } | null;
  hasPrescription: boolean;
};

export type Medicine = { name: string; dosage: string; duration: string; instructions: string };

export type Prescription = {
  id: string;
  diagnosis: string;
  medicines: Medicine[];
  advice: string;
  notes: string;
  followUp: string;
  createdAt: string;
  updatedAt: string;
};

export type QueueItem = Appointment & {
  patientImage: string | null;
  patientPhone: string | null;
  medicalHistory: string | null;
  prescription: Prescription | null;
};

export type TransactionStatus = "paid" | "refunded" | "refund-needed";

export type Payment = {
  id: string;
  paymentIntentId: string | null;
  amount: number;
  currency: string;
  status: TransactionStatus;
  paidAt: string;
  appointment: Appointment | null;
};

export type MonthlyPoint = { month: string; label: string; appointments: number; revenue: number };

export type SiteStats = {
  consultations: number;
  specialists: number;
  clinics: number;
  reviews: number;
  averageRating: number;
  satisfaction: number;
};

export type Clinic = {
  name: string;
  city: string;
  doctorCount: number;
  departments: string[];
  startingFee: number;
};

export type Testimonial = Review & { doctorName: string; departmentName: string };

export type Profile = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string;
  bio: string;
  role: string;
  medicalHistory?: string;
  createdAt: string;
};

export type Ticket = {
  id: string;
  ticketNumber: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "open" | "resolved";
  createdAt: string;
};
