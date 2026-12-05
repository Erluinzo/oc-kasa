"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Menu link that tells screen readers when it is the page open now (aria-current="page").
 * Client component: it reads the address of the page. The menus stay server-made around it.
 */
export default function NavLink(props: ComponentProps<typeof Link>) {
  const current = usePathname() === props.href;
  return <Link {...props} aria-current={current ? "page" : undefined} />;
}
