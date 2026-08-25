interface RecordingConsentModalProps {
  title: string;
  body: string;
  allowLabel: string;
  declineLabel: string;
  onAllow: () => void;
  onDecline: () => void;
}

export function RecordingConsentModal({
  title,
  body,
  allowLabel,
  declineLabel,
  onAllow,
  onDecline,
}: RecordingConsentModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-6">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl flex flex-col gap-4">
        <h3 className="text-base font-bold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{body}</p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onDecline}
            className="h-9 px-4 rounded-lg border border-border bg-white text-sm font-medium text-foreground"
          >
            {declineLabel}
          </button>
          <button
            type="button"
            onClick={onAllow}
            className="h-9 px-4 rounded-lg border-none bg-primary text-sm font-semibold text-primary-foreground"
          >
            {allowLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
