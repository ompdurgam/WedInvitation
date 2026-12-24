"use client";

import { useRef, useState } from "react";
import { useConfirm } from "@/components/ui/Confirm";
import { logout } from "@/lib/auth/actions";

/** Sign out of this device, after an "Are you sure?" pop-up. */
export function SignOutButton({ className }: { className?: string }) {
  const form = useRef<HTMLFormElement>(null);
  const [ask, dialog] = useConfirm();
  const [leaving, setLeaving] = useState(false);
  return (
    <form ref={form} action={logout}>
      <button
        type="button"
        className={className}
        disabled={leaving}
        onClick={async () => {
          const ok = await ask({
            title: "Sign out?",
            body: "You'll need your User ID and password to sign in again on this device.",
            confirmLabel: "Sign out",
            danger: true,
          });
          if (!ok) return;
          setLeaving(true);
          form.current?.requestSubmit();
        }}
      >
        {leaving ? "Signing out…" : "Sign out"}
      </button>
      {dialog}
    </form>
  );
}
