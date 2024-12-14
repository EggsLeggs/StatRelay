import Link from "next/link";
import Image from "next/image";
import { MainNav } from "~/components/main-nav";
import { landingConfig } from "~/config/landing";
import { LoginButton } from "~/components/login-button";

export default function LandingLayout({
  children, // will be a page or nested layout
}: {
  children: React.ReactNode;
}) {
  return (
    // <section>
    //   {/* Include shared UI here e.g. a header or sidebar */}
    //   <nav className="flex justify-between p-4 items-center bg-[#FFFFF5] text-[#091627]">
    //     <Link href="/">
    //     <Image src="/logo.png" alt="StatRelay Logo" width={50} height={50} />
    //       <p>StatRelay</p>
    //       <p>By GateKeeper</p>
    //     </Link>
    //     <Link href="/login">
    //       <p>Login</p>
    //     </Link>
    //   </nav>

    //   {children}
    // </section>
    <>
      <section className="flex min-h-screen flex-col">
        <header className="bg-background container z-40">
          <div className="flex h-20 items-center justify-between py-6">
            <MainNav items={landingConfig.mainNav} />
            <nav>
              <LoginButton />
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </section>
    </>
  );
}
