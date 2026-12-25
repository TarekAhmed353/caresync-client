import type { Metadata } from "next";
import Link from "next/link";
import { BotIcon, LogInIcon, ShieldAlertIcon } from "lucide-react";
import { HealthChat } from "@/components/ai/health-chat";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "AI Health Assistant | CareSync",
  description: "Describe your symptoms and see which medical department and specialists can help.",
};

export default async function AiAssistantPage() {
  const session = await getSession();
  const isPatient = session?.user.role === "patient" && session.user.roleChosen !== false;

  return (
    <>
      <section className="bg-secondary">
        <div className="mx-auto max-w-5xl space-y-3 px-4 py-10 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl">AI Health Assistant</h1>
          <p className="max-w-2xl text-muted-foreground">
            Describe how you feel. The assistant suggests the right department and shows doctors you can book on CareSync.
          </p>
        </div>
      </section>
      <section className="mx-auto w-full max-w-5xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
        <p className="flex items-start gap-3 rounded-2xl bg-accent p-4 text-sm font-semibold text-accent-foreground">
          <ShieldAlertIcon className="mt-0.5 size-5 shrink-0" aria-hidden />
          This assistant gives general guidance only. It is not a diagnosis and does not replace advice from a qualified
          doctor. In an emergency, call 999 or go to the nearest emergency department.
        </p>
        {isPatient ? (
          <HealthChat name={session.user.name.split(" ")[0]} />
        ) : session ? (
          <EmptyState
            icon={BotIcon}
            title="The assistant is for patients"
            description="Sign in with a patient account to describe symptoms and get a department suggestion."
          />
        ) : (
          <EmptyState
            icon={BotIcon}
            title="Sign in to start"
            description="The assistant is free for every patient account. CareSync does not save your messages. They are sent to Google Gemini to write the answer, so leave out names and ID numbers."
            action={
              <Button asChild className="mt-2 h-11 font-bold">
                <Link href="/login?redirect=/ai-assistant">
                  <LogInIcon />
                  Sign in to chat
                </Link>
              </Button>
            }
          />
        )}
      </section>
    </>
  );
}
