import { Navbar } from "@/components/layout/Navbar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="md:ml-56 pb-20 md:pb-0">
        {children}
      </main>
    </div>
  );
}
