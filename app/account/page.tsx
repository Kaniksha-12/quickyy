import AccountPanel from "@/components/AccountPanel";

export const metadata = {
  title: "Your account - quickyy",
  description: "The email quickyy knows you by, and the way to sign out.",
};

export default function AccountPage() {
  return (
    <main className="paper-grain relative min-h-screen overflow-hidden px-4 pb-16 pt-8 sm:px-8 sm:pt-12">
      <div className="relative z-10">
        <AccountPanel />
      </div>
    </main>
  );
}
