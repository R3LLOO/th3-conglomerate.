// One small component that draws any avatar at any size. Used in the header, RSVP lists, and chat

import { renderAvatarSvg, type AvatarConfig } from "@/lib/avatar";

export function AvatarImage({
  config,
  size = 32,
  className = "",
}: {
  config: AvatarConfig;
  size?: number;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label="Avatar"
      style={{ width: size, height: size }}
      className={`shrink-0 overflow-hidden rounded-full bg-neutral-900 [&>svg]:h-full [&>svg]:w-full ${className}`}
      dangerouslySetInnerHTML={{ __html: renderAvatarSvg(config) }}
    />
  );
}

// dangerouslySetInnerHTML inserts raw SVG. It's safe here because the SVG comes from DiceBear using values zod already checked against fixed lists