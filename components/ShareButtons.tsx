"use client";

import { useState } from "react";

interface Props {
  url: string;
  title: string;
}

export default function ShareButtons({ url, title }: Props) {
  const [copied, setCopied] = useState(false);

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // user cancelled — no-op
      }
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;

  return (
    <div className="flex flex-wrap gap-2 justify-center">
      <a
        href={fbUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring px-4 py-2 rounded-full text-sm font-medium bg-[#1877F2] text-white hover:opacity-90 transition"
      >
        Share on Facebook
      </a>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring px-4 py-2 rounded-full text-sm font-medium bg-[#25D366] text-white hover:opacity-90 transition"
      >
        Share on WhatsApp
      </a>
      <button
        onClick={typeof navigator !== "undefined" && "share" in navigator ? handleNativeShare : handleCopy}
        className="focus-ring px-4 py-2 rounded-full text-sm font-medium border border-[color:var(--kd-line)] bg-white hover:bg-neutral-50 transition"
      >
        {copied ? "Link copied!" : "Copy poll link"}
      </button>
    </div>
  );
}
