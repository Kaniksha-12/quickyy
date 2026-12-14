import { Suspense } from "react";
import VerifyForm from "@/components/VerifyForm";

export const metadata = {
  title: "Check your mail - quickyy",
  description: "Type the 6-digit code quickyy sent to your email.",
};

export default function VerifyPage() {
  return (
    <main className="paper-grain relative min-h-screen overflow-hidden px-4 pb-16 pt-8 sm:px-8 sm:pt-12">
      <div className="relative z-10">
        <Suspense
          fallback={
            <p className="mx-auto w-full max-w-xl text-sm text-ink/70">Checking this phone...</p>
          }
        >
          <VerifyForm />
        </Suspense>
      </div>
    </main>
  );
}
