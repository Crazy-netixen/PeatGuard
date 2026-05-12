import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0a0d0f] px-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(16,185,129,0.10),transparent_34%),radial-gradient(circle_at_70%_70%,rgba(6,182,212,0.08),transparent_28%)]" />
      <div className="relative">
        <SignUp appearance={{ elements: { cardBox: "shadow-2xl" } }} />
      </div>
    </main>
  );
}
