"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { BRAND_CONFIG } from "@/config/brand";

export default function WhatsAppSupportButton() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <a
      href={BRAND_CONFIG.contact.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with KAS Support on WhatsApp"
      title="WhatsApp Support"
      className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 group inline-flex items-center gap-2 rounded-full bg-[#1C3D2B] hover:bg-[#142E20] !text-white hover:!text-white p-3.5 lg:px-4 lg:py-2.5 shadow-lg hover:shadow-xl ring-1 ring-white/25 transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[#25D366]/40 print:hidden"
    >
      <span className="w-6 h-6 rounded-full bg-[#25D366] flex items-center justify-center shrink-0">
        <WhatsAppIcon className="w-3.5 h-3.5 text-white" />
      </span>
      <span className="hidden lg:inline text-xs font-semibold tracking-wide text-white pr-0.5">
        WhatsApp Support
      </span>
    </a>
  );
}
