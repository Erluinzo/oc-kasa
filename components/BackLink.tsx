import type { ReactNode } from "react";
import Link from "next/link";
import { BackIcon } from "./Icons";
import button from "./Button.module.css";

/**
 * Grey "Retour" link with the back arrow (Figma "call to action" with icon).
 * @param children the link text, "Retour" when not given
 */
export default function BackLink({ href, children = "Retour" }: { href: string; children?: ReactNode }) {
  return (
    <Link href={href} className={button.back}>
      <BackIcon />
      {children}
    </Link>
  );
}
