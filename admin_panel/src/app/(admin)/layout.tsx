import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { logout } from "@/app/login/actions";
import { AdminStoreProvider } from "@/components/AdminStore";
import Nav from "@/components/Nav";
import Wordmark from "@/components/Wordmark";
import { DEMO_EMAIL, SESSION_COOKIE, SESSION_VALUE } from "@/lib/session";

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if ((await cookies()).get(SESSION_COOKIE)?.value !== SESSION_VALUE) {
    redirect("/login");
  }

  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:items-stretch lg:justify-start lg:border-r lg:border-b-0 lg:py-6">
        <Wordmark />
        <Nav />
        <div className="lg:mt-auto lg:border-t lg:border-line lg:px-3 lg:pt-4">
          <p className="hidden text-sm font-medium lg:block">Demo admin</p>
          <p className="hidden text-xs text-muted lg:block">{DEMO_EMAIL}</p>
          <form action={logout}>
            <button className="py-2 text-sm font-medium text-crimson-dark hover:underline">
              Log out
            </button>
          </form>
        </div>
      </aside>
      <main className="mx-auto w-full max-w-7xl px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:py-8">
        <AdminStoreProvider>{children}</AdminStoreProvider>
      </main>
    </div>
  );
}
