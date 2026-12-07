import { redirect } from "next/navigation";
import { auth } from "@/server/auth";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { Header } from "@/components/layout/Header";
import { homeMetadata } from "@/config/metadata";

export const metadata = homeMetadata;

export default async function Home() {
  const session = await auth();

  if (!session) {
    redirect("/auth");
  }

  return (
    <div className="flex h-dvh flex-col">
      <Header
        username={session?.username}
        avatarUrl={session?.user?.image || undefined}
      />
      <main className="mx-auto flex min-h-0 w-full max-w-[1400px] flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
        <Dashboard session={session} />
      </main>
    </div>
  );
}
