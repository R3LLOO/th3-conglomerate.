import Link from "next/link";
import { AvatarImage } from "@/components/AvatarImage";
import type { Member } from "@/lib/types";

export function HubHeader({ me }: { me: Member }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-4">
      <div className="flex items-center gap-3">
        <AvatarImage config={me.avatar} size={44} />
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-neutral-500">
            Th3 Conglomerate
          </p>
          <p className="font-semibold">
            {me.displayName}
            <span className="ml-2 rounded-full border border-neutral-800 bg-neutral-900 px-2 py-0.5 font-mono text-[11px] text-amber-300">
              {me.vibeStatus}
            </span>
          </p>
        </div>
      </div>
      <nav className="flex items-center gap-4 text-sm text-neutral-400">
        <Link href="/chat" className="hover:text-neutral-100">Chat</Link>
        <Link href="/profile" className="hover:text-neutral-100">Profile</Link>
        <form action="/auth/signout" method="post">
          <button className="hover:text-neutral-100">Sign out</button>
        </form>
      </nav>
    </header>
  );
}