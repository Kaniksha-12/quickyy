import SignInForm from "@/app/signin/SignInForm";

export const metadata = {
  title: "Sign in",
  description: "Sign in to make a guide and keep it in your account.",
};

export default function SignInPage() {
  return (
    <main className="paper-grain relative min-h-screen overflow-hidden px-4 pb-16 pt-8 sm:px-8 sm:pt-12">
      <div className="relative z-10">
        <SignInForm />
      </div>
    </main>
  );
}
