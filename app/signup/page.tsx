import { Suspense } from "react";
import SignUpForm from "@/components/SignUpForm";

export const metadata = {
  title: "Make an account - quickyy",
  description: "An email and a password, then a 6-digit code from that mail.",
};

export default function SignUpPage() {
  return (
    <main className="paper-grain relative min-h-screen overflow-hidden px-4 pb-16 pt-8 sm:px-8 sm:pt-12">
      <div className="relative z-10">
        <Suspense
          fallback={
            <p className="mx-auto w-full max-w-xl text-sm text-ink/70">One moment...</p>
          }
        >
          <SignUpForm />
        </Suspense>
      </div>
    </main>
  );
}
