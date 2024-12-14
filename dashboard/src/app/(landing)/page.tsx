export default function HomePage() {
  return (
    <main className="flex flex-col items-center justify-center bg-[#091627] text-white">
      <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16">
        <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-[5rem]">
          StatRelay
        </h1>
        <p className="text-center text-lg">
          A stat disemination platform for Discord bots.
        </p>
      </div>
    </main>
  );
}
