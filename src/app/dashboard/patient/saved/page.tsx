import type { Metadata } from "next";
import Link from "next/link";
import { HeartIcon } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { SavedDoctorsProvider } from "@/components/doctors/saved-doctors-provider";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { serverApiFetch } from "@/lib/server-api";
import type { Doctor } from "@/lib/types";

export const metadata: Metadata = { title: "Saved doctors" };

export default async function SavedDoctorsPage() {
  const { doctors } = await serverApiFetch<{ doctors: Doctor[] }>("/api/saved-doctors");

  return (
    <>
      <PageHeader title="Saved doctors" description="Your preferred specialists, ready for quick booking." />
      {doctors.length === 0 ? (
        <EmptyState
          icon={HeartIcon}
          title="No saved doctors yet"
          description="Press the heart on a doctor's card and they will appear here."
          action={
            <Button asChild className="mt-2 h-11 px-5 font-bold">
              <Link href="/doctors">Find specialists</Link>
            </Button>
          }
        />
      ) : (
        <SavedDoctorsProvider role="patient">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} refreshOnUnsave />
            ))}
          </div>
        </SavedDoctorsProvider>
      )}
    </>
  );
}
