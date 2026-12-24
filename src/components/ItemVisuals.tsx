import {
  File,
  FileArchive,
  FileImage,
  FileText,
  FileVideo,
  Folder,
  Lock,
  Monitor,
  Wifi,
} from "lucide-react";
import { audienceLabel, type Audience } from "../types";

const kinds = [
  { kind: "video", match: /\.(mp4|mov|mkv|avi|webm)$/i, Icon: FileVideo },
  { kind: "image", match: /\.(png|jpe?g|gif|webp|svg|psd)$/i, Icon: FileImage },
  { kind: "archive", match: /\.(zip|7z|rar|tar|gz|iso)$/i, Icon: FileArchive },
  { kind: "text", match: /\.(pdf|docx?|txt|md|rtf)$/i, Icon: FileText },
];

export function FileIcon({ name, dir }: { name: string; dir?: boolean }) {
  const found = dir ? undefined : kinds.find(({ match }) => match.test(name));
  const Icon = dir ? Folder : (found?.Icon ?? File);
  return (
    <span className={`item-icon file ${dir ? "folder" : (found?.kind ?? "")}`}>
      <Icon />
    </span>
  );
}

export function AudienceTag({
  audience,
  guest = false,
}: {
  audience: Audience;
  guest?: boolean;
}) {
  const Icon =
    audience.kind === "lan"
      ? Wifi
      : audience.kind === "devices"
        ? Monitor
        : Lock;
  return (
    <span className={`audience ${audience.kind}`}>
      <Icon size={14} />
      <span>
        {audienceLabel(audience)}
        {guest && <small>Guest has access</small>}
      </span>
    </span>
  );
}
