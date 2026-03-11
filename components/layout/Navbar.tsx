"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { LayoutDashboard, Settings, TrendingUp, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "AI Chat", icon: MessageSquare },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-56 bg-surface border-r border-border px-4 py-6 z-40">
        <div className="flex items-center gap-2 px-2 mb-8">
          <TrendingUp className="text-blue-500" size={22} />
          <span className="font-bold text-white text-lg">Finance</span>
        </div>

        <nav className="flex flex-col gap-1 flex-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                pathname.startsWith(href)
                  ? "bg-blue-600/15 text-blue-400"
                  : "text-gray-400 hover:text-white hover:bg-card"
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 px-2">
          <UserButton afterSignOutUrl="/sign-in" />
          <span className="text-sm text-gray-400">Account</span>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-border z-40 flex items-center justify-around px-2 py-2 safe-bottom">
        {navLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center gap-1 px-4 py-2 rounded-xl text-xs font-medium transition-colors",
              pathname.startsWith(href)
                ? "text-blue-400"
                : "text-gray-500 hover:text-white"
            )}
          >
            <Icon size={20} />
            {label}
          </Link>
        ))}
        <div className="flex flex-col items-center gap-1 px-4 py-2">
          <UserButton afterSignOutUrl="/sign-in" />
          <span className="text-xs text-gray-500">Me</span>
        </div>
      </nav>
    </>
  );
}
