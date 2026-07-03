import { CloudCheck, CloudOff } from "lucide-react";
import { useTranslation } from "../hooks/useTranslation";
import { formatTotalRecorded } from "../utils/preferences";
import { Spinner } from "@/components/ui/spinner";
import type { RecordingWithDuration } from "./DetailsRecordingsTab";

function formatDuration(seconds?: number): string {
  if (seconds === undefined) return "Unknown";
  if (seconds < 1) return "<1 sec";
  if (seconds < 60) return `${Math.floor(seconds)} sec`;
  return formatTotalRecorded(seconds);
}

function formatTimestamp(timestamp: string): string {
  try {
    const date = new Date(timestamp);
    return date.toLocaleString();
  } catch {
    return timestamp;
  }
}

interface RecordingItemProps {
  recording: RecordingWithDuration;
  selected: boolean;
  isDeleting: boolean;
  onToggleSelection: (recordingId: string) => void;
}

export function RecordingItem({
  recording,
  selected,
  isDeleting,
  onToggleSelection,
}: RecordingItemProps) {
  const { getString } = useTranslation();
  return (
    <div className="flex items-center justify-between p-3.5 px-4 bg-white border border-border rounded-xl">
      <div className="pr-3">
        <input
          type="checkbox"
          aria-label={getString("DetailsRecordingsSelectAriaLabel", {
            name: recording.fileName || recording.recordingId,
          })}
          checked={selected}
          onChange={() => onToggleSelection(recording.recordingId)}
          disabled={isDeleting}
          className="h-4 w-4 accent-primary"
        />
      </div>
      <div className="flex flex-col gap-1 flex-1 min-w-0">
        <span className="text-base text-foreground truncate">
          {recording.fileName || "Unknown"}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-[13px] text-muted-foreground">
            {formatDuration(recording.duration)}
          </span>
          <div className="w-0.75 h-0.75 rounded-full bg-muted-foreground" />
          <span className="text-[13px] text-muted-foreground">
            {formatTimestamp(recording.timestamp)}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2.5 shrink-0">
        {recording.uploadStatus?.toLowerCase() === "uploaded" ? (
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-muted/30 px-2 py-1 text-muted-foreground"
            aria-label={getString("RecordingUploadStatusUploaded")}
            title={getString("RecordingUploadStatusUploaded")}
          >
            <CloudCheck className="w-4.5 h-4.5" />
            <span className="text-[11px] font-semibold">
              {getString("RecordingUploadStatusUploaded")}
            </span>
          </span>
        ) : (
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-muted/30 px-2 py-1 text-muted-foreground"
            aria-label={getString("RecordingUploadStatusNotUploaded")}
            title={getString("RecordingUploadStatusNotUploaded")}
          >
            <CloudOff className="w-4.5 h-4.5" />
            <span className="text-[11px] font-semibold">
              {getString("RecordingUploadStatusNotUploaded")}
            </span>
          </span>
        )}
        {isDeleting && <Spinner className="w-4.5 h-4.5" />}
      </div>
    </div>
  );
}
