"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { useEffect } from "react";

import { api } from "@/convex/_generated/api";

export function useUserSync() {
  const { user, isLoaded } = useUser();
  const upsertUser = useMutation(api.users.upsertCurrentUser);

  useEffect(() => {
    if (!isLoaded || !user) return;

    void upsertUser({
      email: user.primaryEmailAddress?.emailAddress ?? "",
      name: user.fullName ?? user.username ?? "PeatGuard Operator"
    });
  }, [isLoaded, upsertUser, user]);
}
