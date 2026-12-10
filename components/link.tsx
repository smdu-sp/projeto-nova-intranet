"use client";

import NextLink, { LinkProps } from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { SidebarMenuButton } from "./ui/sidebar";

function getTextContent(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(getTextContent).filter(Boolean).join(" ");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return getTextContent(node.props.children);
  }
  return "";
}

export default function Link({
  className,
  ...props
}: LinkProps & React.HTMLAttributes<HTMLAnchorElement>) {
  const pathname = usePathname().replace(/\/+$/, "") || "/";
  const href = typeof props.href === "string" ? props.href : props.href.pathname ?? "/";
  const hrefPath = href.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
  const isCurrentPath =
    pathname === hrefPath ||
    (hrefPath !== "/" &&
      hrefPath !== "/helpdesk" &&
      pathname.startsWith(`${hrefPath}/`));
  const tooltip = getTextContent(props.children).trim();
  return (
    <SidebarMenuButton
      asChild
      tooltip={tooltip || undefined}
      className={`transition-all ease-linear duration-200 ${
        isCurrentPath
          ? "!bg-white/15 font-semibold"
          : ""
      } ${className ?? ""}`}
    >
      <NextLink {...props} />
    </SidebarMenuButton>
  );
}
