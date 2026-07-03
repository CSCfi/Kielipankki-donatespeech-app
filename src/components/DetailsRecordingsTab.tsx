import { CloudCheck, CloudOff } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { FluentVariable } from "@fluent/bundle";
import type { Recording } from "../types";
import { useTranslation } from "../hooks/useTranslation";
import { formatTotalRecorded } from "../utils/preferences";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";

export interface RecordingWithDuration extends Recording {
  duration?: number;
}

interface DetailsRecordingsTabProps {
  activeClientId: string;
  loading: boolean;
  error: string;
  recordings: RecordingWithDuration[];
  deletingIds: string[];
  onDeleteSelected: (recordings: RecordingWithDuration[]) => Promise<void>;
}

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

export function DetailsRecordingsTab({
  activeClientId,
  loading,
  error,
  recordings,
  deletingIds,
  onDeleteSelected,
}: DetailsRecordingsTabProps) {
  const { getString } = useTranslation();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const filteredRecordings = recordings.filter(
    (recording) => recording.clientId === activeClientId,
  );
  const filteredRecordingIds = useMemo(
    () => filteredRecordings.map((recording) => recording.recordingId),
    [filteredRecordings],
  );
  const deletingIdSet = useMemo(() => new Set(deletingIds), [deletingIds]);
  const selectedRecordings = filteredRecordings.filter((recording) =>
    selectedIds.includes(recording.recordingId),
  );
  const allSelected =
    filteredRecordingIds.length > 0 &&
    filteredRecordingIds.every((recordingId) =>
      selectedIds.includes(recordingId),
    );

  useEffect(() => {
    setSelectedIds((prev) =>
      prev.filter((recordingId) => filteredRecordingIds.includes(recordingId)),
    );
  }, [filteredRecordingIds]);

  const toggleSelection = (recordingId: string) => {
    setSelectedIds((prev) =>
      prev.includes(recordingId)
        ? prev.filter((id) => id !== recordingId)
        : [...prev, recordingId],
    );
  };

  const handleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
      return;
    }
    setSelectedIds(filteredRecordingIds);
  };

  const handleDeleteSelected = async () => {
    if (selectedRecordings.length === 0) {
      return;
    }

    await onDeleteSelected(selectedRecordings);
    setShowConfirmDialog(false);
    setSelectedIds([]);
  };

  return (
    <div className="flex-1 overflow-auto px-5 py-3">
      {loading && (
        <div className="flex justify-center py-12">
          <Spinner className="w-8 h-8" />
        </div>
      )}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {!loading && !error && filteredRecordings.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          {getString("DetailsRecordingsEmpty")}
        </div>
      )}

      {!loading && !error && filteredRecordings.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between py-2 px-1">
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-sm font-medium text-primary bg-transparent border-none cursor-pointer"
            >
              {allSelected
                ? getString("DetailsRecordingsClearSelection")
                : getString("DetailsRecordingsSelectAll")}
            </button>
            <button
              type="button"
              onClick={() => setShowConfirmDialog(true)}
              disabled={
                selectedRecordings.length === 0 || deletingIds.length > 0
              }
              className="text-sm font-semibold text-destructive bg-transparent border-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {getString("DetailsRecordingsDeleteSelected", {
                count: selectedRecordings.length,
              })}
            </button>
          </div>

          {filteredRecordings.map((recording) =>
            renderRecordingItem(
              recording,
              selectedIds.includes(recording.recordingId),
              deletingIdSet.has(recording.recordingId),
              toggleSelection,
              getString,
            ),
          )}
        </div>
      )}

      {showConfirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-6">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl flex flex-col gap-4">
            <h3 className="text-base font-bold text-foreground">
              {getString("DetailsRecordingsDeleteConfirmTitle")}
            </h3>
            <p className="text-sm text-muted-foreground">
              {getString("DetailsRecordingsDeleteConfirmBody", {
                count: selectedRecordings.length,
              })}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowConfirmDialog(false)}
                className="h-9 px-4 rounded-lg border border-border bg-white text-sm font-medium text-foreground"
              >
                {getString("DetailsRecordingsCancel")}
              </button>
              <button
                type="button"
                onClick={handleDeleteSelected}
                disabled={deletingIds.length > 0}
                className="h-9 px-4 rounded-lg border-none bg-destructive text-sm font-semibold text-destructive-foreground disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {deletingIds.length > 0
                  ? getString("DetailsRecordingsDeleting")
                  : getString("DetailsRecordingsDelete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function renderRecordingItem(
  recording: RecordingWithDuration,
  selected: boolean,
  isDeleting: boolean,
  onToggleSelection: (recordingId: string) => void,
  getString: (
    id: string,
    args?: Record<string, FluentVariable> | null,
  ) => string,
): import("react/jsx-runtime").JSX.Element {
  return (
    <div
      key={recording.recordingId}
      className="flex items-center justify-between p-3.5 px-4 bg-white border border-border rounded-xl"
    >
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
