import type { jsPDF } from "jspdf";
import { doctorName, formatDhakaDate, formatDhakaDateTime, formatDhakaTime } from "@/lib/format";
import type { Appointment, Prescription } from "@/lib/types";

const LEFT = 18;
const RIGHT = 192;
const BOTTOM = 270;

type Sheet = { doc: jsPDF; y: number };

function money(amount: number) {
  return `BDT ${new Intl.NumberFormat("en-IN").format(amount)}`;
}

function shortId(id: string) {
  return id.slice(-8).toUpperCase();
}

async function createSheet(title: string, reference: string): Promise<Sheet> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  doc.setFillColor(29, 95, 224);
  doc.rect(0, 0, 210, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("CareSync", LEFT, 14);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Telehealth and specialist booking, Bangladesh", LEFT, 21);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(title, RIGHT, 14, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(reference, RIGHT, 21, { align: "right" });
  doc.setTextColor(16, 38, 79);
  return { doc, y: 42 };
}

function ensureSpace(sheet: Sheet, height: number) {
  if (sheet.y + height > BOTTOM) {
    sheet.doc.addPage();
    sheet.y = 20;
  }
}

function heading(sheet: Sheet, text: string) {
  ensureSpace(sheet, 18);
  sheet.y += 3;
  sheet.doc.setFont("helvetica", "bold");
  sheet.doc.setFontSize(12);
  sheet.doc.setTextColor(29, 95, 224);
  sheet.doc.text(text, LEFT, sheet.y);
  sheet.doc.setDrawColor(207, 221, 242);
  sheet.doc.line(LEFT, sheet.y + 2, RIGHT, sheet.y + 2);
  sheet.doc.setTextColor(16, 38, 79);
  sheet.y += 9;
}

function row(sheet: Sheet, label: string, value: string, bold = false) {
  sheet.doc.setFontSize(10);
  sheet.doc.setFont("helvetica", bold ? "bold" : "normal");
  const lines: string[] = sheet.doc.splitTextToSize(value, 115);
  ensureSpace(sheet, lines.length * 5 + 2);
  sheet.doc.text(lines, RIGHT, sheet.y, { align: "right" });
  if (!bold) sheet.doc.setTextColor(74, 93, 126);
  sheet.doc.text(label, LEFT, sheet.y);
  sheet.doc.setTextColor(16, 38, 79);
  sheet.y += lines.length * 5 + 2;
}

function paragraph(sheet: Sheet, text: string) {
  sheet.doc.setFont("helvetica", "normal");
  sheet.doc.setFontSize(10);
  const lines: string[] = sheet.doc.splitTextToSize(text, RIGHT - LEFT);
  for (const line of lines) {
    ensureSpace(sheet, 5);
    sheet.doc.text(line, LEFT, sheet.y);
    sheet.y += 5;
  }
  sheet.y += 2;
}

function footer(sheet: Sheet, text: string) {
  const pages = sheet.doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    sheet.doc.setPage(page);
    sheet.doc.setFont("helvetica", "normal");
    sheet.doc.setFontSize(8);
    sheet.doc.setTextColor(74, 93, 126);
    sheet.doc.text(text, LEFT, 285);
    sheet.doc.text(`Page ${page} of ${pages}`, RIGHT, 285, { align: "right" });
  }
}

function visitRows(sheet: Sheet, appointment: Appointment) {
  row(sheet, "Date", formatDhakaDate(appointment.slotStart));
  row(sheet, "Time", `${formatDhakaTime(appointment.slotStart)} to ${formatDhakaTime(appointment.slotEnd)} (Dhaka time)`);
  row(sheet, "Type", appointment.mode === "online" ? "Online consultation" : "In-person visit");
  row(sheet, "Clinic", `${appointment.clinic}, ${appointment.city}`);
}

export type ReceiptPayment = {
  id: string;
  amount: number;
  paidAt: string;
  paymentIntentId: string | null;
  status?: string;
};

export async function buildReceipt(appointment: Appointment, payment: ReceiptPayment) {
  const refunded = payment.status === "refunded";
  const sheet = await createSheet("Payment receipt", `Receipt CS-${shortId(payment.id)}`);
  heading(sheet, "Patient");
  row(sheet, "Name", appointment.patientName);
  row(sheet, "Email", appointment.patientEmail);
  heading(sheet, "Appointment");
  row(sheet, "Booking reference", shortId(appointment.id));
  row(sheet, "Doctor", doctorName(appointment.doctorName));
  row(sheet, "Department", appointment.departmentName);
  row(sheet, "Doctor registration number", appointment.registrationNumber);
  visitRows(sheet, appointment);
  heading(sheet, "Fee breakdown");
  row(sheet, "Consultation fee", money(payment.amount));
  row(sheet, "Platform charge", money(0));
  row(sheet, refunded ? "Total paid, then refunded" : "Total paid", money(payment.amount), true);
  heading(sheet, "Payment confirmation");
  row(sheet, "Status", refunded ? "Refunded" : payment.status === "refund-needed" ? "Refund in progress" : "Paid");
  row(sheet, "Paid on", formatDhakaDateTime(payment.paidAt));
  row(sheet, "Method", "Card, through Stripe");
  if (payment.paymentIntentId) row(sheet, "Payment ID", payment.paymentIntentId);
  footer(sheet, "This receipt was created by CareSync and needs no signature.");
  return sheet.doc;
}

export async function buildPrescription(
  appointment: Appointment & { doctorQualifications?: string },
  prescription: Prescription,
) {
  const sheet = await createSheet("Prescription", `Booking ${shortId(appointment.id)}`);
  heading(sheet, "Doctor");
  row(sheet, "Name", doctorName(appointment.doctorName));
  if (appointment.doctorQualifications) row(sheet, "Qualifications", appointment.doctorQualifications);
  row(sheet, "Department", appointment.departmentName);
  row(sheet, "Registration number", appointment.registrationNumber);
  heading(sheet, "Patient and visit");
  row(sheet, "Patient", appointment.patientName);
  visitRows(sheet, appointment);
  heading(sheet, "Diagnosis");
  paragraph(sheet, prescription.diagnosis);
  if (prescription.medicines.length > 0) {
    heading(sheet, "Medicines");
    prescription.medicines.forEach((medicine, index) => {
      ensureSpace(sheet, 14);
      sheet.doc.setFont("helvetica", "bold");
      sheet.doc.setFontSize(10);
      sheet.doc.text(`${index + 1}. ${medicine.name}`, LEFT, sheet.y);
      sheet.y += 5;
      paragraph(
        sheet,
        [`Dosage: ${medicine.dosage}`, `Duration: ${medicine.duration}`, medicine.instructions].filter(Boolean).join("   |   "),
      );
    });
  }
  if (prescription.advice) {
    heading(sheet, "Advice");
    paragraph(sheet, prescription.advice);
  }
  if (prescription.followUp) {
    heading(sheet, "Follow-up");
    paragraph(sheet, prescription.followUp);
  }
  if (prescription.notes) {
    heading(sheet, "Consultation notes");
    paragraph(sheet, prescription.notes);
  }
  footer(sheet, `Issued on ${formatDhakaDate(prescription.updatedAt)} through CareSync.`);
  return sheet.doc;
}

export async function downloadReceipt(appointment: Appointment, payment: ReceiptPayment) {
  (await buildReceipt(appointment, payment)).save(`caresync-receipt-${shortId(payment.id)}.pdf`);
}

export async function downloadPrescription(
  appointment: Appointment & { doctorQualifications?: string },
  prescription: Prescription,
) {
  (await buildPrescription(appointment, prescription)).save(`caresync-prescription-${shortId(appointment.id)}.pdf`);
}
