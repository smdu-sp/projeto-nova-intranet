/** @format */

"use client";

import React from "react";
import { SidebarMenuButton, useSidebar } from "../ui/sidebar";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ToogleSidebarBtn() {
  const { toggleSidebar, state, isMobile } = useSidebar();
  const label = isMobile
    ? "Fechar menu"
    : state === "collapsed"
      ? "Expandir menu"
      : "Recolher menu";
  const ToggleIcon = state === "collapsed" ? ChevronRight : ChevronLeft;

  return (
    <SidebarMenuButton
      className="relative cursor-pointer h-auto py-2 hover:!bg-white/10 group-data-[collapsible=icon]:justify-center"
      size="lg"
      aria-label={label}
      tooltip={label}
      onClick={() => toggleSidebar()}
    >
      <div
        className="relative flex aspect-square size-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white group-data-[collapsible=icon]:size-6"
        style={{
          background:
            "linear-gradient(135deg, #E56E14 0%, #EDBA94 45%, #5CC9BD 100%)",
        }}
      >
        SM
      </div>
      <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
        <span className="truncate font-bold text-sm text-white">
          Serviços SMUL
        </span>
        <span className="truncate text-xs text-white/60">
          SMUL · São Paulo
        </span>
      </div>
      <ToggleIcon
        className="shrink-0 text-white/70 transition-transform duration-200 group-data-[collapsible=icon]:hidden"
        aria-hidden="true"
      />
      {state === "collapsed" && !isMobile ? (
        <span
          className="absolute bottom-1 right-1 flex size-3.5 items-center justify-center rounded-full bg-sidebar text-sidebar-foreground ring-1 ring-sidebar-border"
          aria-hidden="true"
        >
          <ChevronRight className="size-2.5" />
        </span>
      ) : null}
    </SidebarMenuButton>
  );
}
