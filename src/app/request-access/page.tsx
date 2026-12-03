import Link from "next/link";
import { AuthCard } from "@/components/AuthCard";
import { RequestAccessForm } from "./RequestAccessForm";

export default function RequestAccessPage() {
  return (
    <AuthCard subtitle="Ask to join. You'll get an email if you're let in.">
      <RequestAccessForm />
      <p className="text-center text-sm text-neutral-400">
        <Link href="/login" className="hover:text-neutral-100">
          ← Back to log in
        </Link>
      </p>
    </AuthCard>
  );
}
