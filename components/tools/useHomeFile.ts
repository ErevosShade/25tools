"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Only the selected tool can claim this reference on the next client-side navigation.
let pending: { path: string; files: File[]; text: string } | undefined;
let expiry: ReturnType<typeof setTimeout>;

export function prepareHomeFile(path: string, files: File[], text: string) {
  clearTimeout(expiry);
  pending = { path, files, text };
  expiry = setTimeout(() => { pending = undefined; }, 60000);
}

export function useHomeFile(load: (files: File[], text: string) => void) {
  const path = usePathname();
  useEffect(() => {
    if (!pending || pending.path !== path) return;
    const { files, text } = pending;
    pending = undefined;
    clearTimeout(expiry);
    load(files, text);
  }, [path, load]);
}
