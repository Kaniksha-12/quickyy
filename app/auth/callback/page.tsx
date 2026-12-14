import Link from "next/link";

export const metadata = {
  title: "Signing you in - quickyy",
  description: "Quickyy is finishing the sign-in from your mail.",
};

/**
 * Where the link in the mail lands. The layout's SignInFinisher does the work
 * on every page; this one exists so the person sees a line that makes sense
 * while it happens, and a way back if the link turns out to be stale.
 */
export default function AuthCallbackPage() {
  return (
    <main className="paper-grain relative min-h-screen overflow-hidden px-4 pb-16 pt-8 sm:px-8 sm:pt-12">
      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col gap-4">
        <div data-auth-callback className="hard-card-sm mt-4 p-6">
          <h1 className="font-display text-2xl tracking-tight text-ink sm:text-3xl">
            Signing you in
          </h1>
          <p className="mt-2 text-base leading-relaxed text-ink/75">
            One moment. This phone is opening quickyy with the link from your mail.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink/65">
            If nothing happens in a few seconds, the link is old.{" "}
            <Link href="/signin" className="link-underline font-semibold text-ink/85">
              Ask for a new one
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}
