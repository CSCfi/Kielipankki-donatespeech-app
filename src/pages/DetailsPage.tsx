import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTotalRecorded } from "../hooks/useTotalRecorded";
import {
  createAnonymousIdentity,
  getClientId,
  getLocalIdentities,
  getOrCreateIdentityByEmail,
  setActiveClientId,
} from "../utils/clientId";
import { DetailsHeader } from "../components/DetailsHeader";
import { DetailsTabs, type DetailsTabType } from "../components/DetailsTabs";
import {
  DetailsRecordingsTab,
  type RecordingWithDuration,
} from "../components/DetailsRecordingsTab";
import { DetailsPrivacyTab } from "../components/DetailsPrivacyTab";
import {
  getThemeLanguageFromSearch,
  getThemesPathFromSearch,
} from "../utils/themeLanguage";
import { useTranslation } from "../hooks/useTranslation";
import { platformApi } from "@/platform";
import { subtractRecordedSeconds } from "@/utils/preferences";

// interface RecordingWithDuration extends Recording {
//   duration?: number;
// }

export default function DetailsPage() {
  const [activeTab, setActiveTab] = useState<DetailsTabType>("privacy");
  const [recordings, setRecordings] = useState<RecordingWithDuration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [deletingIds, setDeletingIds] = useState<string[]>([]);
  const [clientId, setClientId] = useState(getClientId());
  const [identities, setIdentities] = useState(getLocalIdentities());
  const [copiedClientId, setCopiedClientId] = useState(false);
  const [identityMessage, setIdentityMessage] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const totalRecorded = useTotalRecorded();
  const { getString } = useTranslation();

  const refreshIdentityState = () => {
    setClientId(getClientId());
    setIdentities(getLocalIdentities());
  };

  const fetchRecordings = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await platformApi.getRecordings();

      // Parse metadata to extract duration
      const recordingsWithDuration = result.map((rec) => {
        let duration: number | undefined;
        if (rec.metadata) {
          try {
            const metadata = JSON.parse(rec.metadata);
            duration =
              metadata.recordingDuration || metadata.recording_duration;
          } catch (e) {
            console.error("Failed to parse metadata for", rec.recordingId, e);
          }
        }
        return { ...rec, duration };
      });
      setRecordings(recordingsWithDuration);
    } catch (err) {
      console.error("Failed to fetch recordings:", err);
      setError(String(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecordings();
  }, []);

  const handleDeleteSelected = async (
    recordingsToDelete: RecordingWithDuration[],
  ) => {
    const idsToDelete = recordingsToDelete.map(
      (recording) => recording.recordingId,
    );

    if (idsToDelete.length === 0) {
      return;
    }

    setDeletingIds(idsToDelete);
    setError("");
    try {
      const results = await Promise.allSettled(
        recordingsToDelete.map((recording) =>
          platformApi.deleteByRecordingId(recording.recordingId),
        ),
      );

      const succeeded = recordingsToDelete.filter(
        (_, i) => results[i].status === "fulfilled",
      );
      const failedCount = results.filter((r) => r.status === "rejected").length;

      const succeededDurationSeconds = succeeded.reduce(
        (total, recording) => total + Math.floor(recording.duration ?? 0),
        0,
      );
      if (succeededDurationSeconds > 0) {
        subtractRecordedSeconds(succeededDurationSeconds);
      }

      const succeededIdSet = new Set(
        succeeded.map((recording) => recording.recordingId),
      );
      setRecordings((prev) =>
        prev.filter((recording) => !succeededIdSet.has(recording.recordingId)),
      );
      totalRecorded.refresh();

      if (failedCount > 0) {
        console.error(
          `Failed to delete ${failedCount} of ${recordingsToDelete.length} recordings.`,
        );
        setError(
          `Failed to delete ${failedCount} of ${recordingsToDelete.length} recordings.`,
        );
      }
    } finally {
      setDeletingIds([]);
    }
  };

  const handleClose = () => {
    navigate(getThemesPathFromSearch(location.search));
  };

  const copyClientId = async () => {
    try {
      await navigator.clipboard.writeText(clientId);
      setCopiedClientId(true);
      setTimeout(() => setCopiedClientId(false), 3000);
    } catch (err) {
      console.error("Failed to copy client ID:", err);
    }
  };

  const handleSwitchIdentity = (nextClientId: string) => {
    try {
      setActiveClientId(nextClientId);
      refreshIdentityState();
      setIdentityMessage(getString("DetailsIdentitySwitchedMessage"));
    } catch (err) {
      console.error("Failed to switch identity:", err);
      setIdentityMessage(getString("DetailsIdentitySwitchFailedMessage"));
    }
  };

  const handleCreateIdentityByEmail = (email: string) => {
    try {
      getOrCreateIdentityByEmail(email);
      refreshIdentityState();
      setIdentityMessage(getString("DetailsIdentityEmailLinkedMessage"));
    } catch (err) {
      console.error("Failed to create email identity:", err);
      setIdentityMessage(getString("DetailsIdentityEmailInvalidMessage"));
    }
  };

  const handleCreateAnonymousIdentity = () => {
    createAnonymousIdentity();
    refreshIdentityState();
    setIdentityMessage(getString("DetailsIdentityCreatedMessage"));
  };

  return (
    <div className="h-dvh bg-gray-100 flex flex-col">
      <DetailsHeader
        totalRecorded={totalRecorded.totalFormatted}
        onClose={handleClose}
        backLabel={
          getThemeLanguageFromSearch(location.search)
            ? getString("ThemesPageTitleText")
            : getString("ChooseLanguageTitle")
        }
      />

      <DetailsTabs activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="flex-1 px-6 pt-6 pb-6 overflow-y-auto">
        {activeTab === "recordings" ? (
          <DetailsRecordingsTab
            activeClientId={clientId}
            loading={loading}
            error={error}
            recordings={recordings}
            deletingIds={deletingIds}
            onDeleteSelected={handleDeleteSelected}
          />
        ) : (
          <DetailsPrivacyTab
            clientId={clientId}
            copiedClientId={copiedClientId}
            onCopyClientId={copyClientId}
            identities={identities}
            activeClientId={clientId}
            identityMessage={identityMessage}
            onSwitchIdentity={handleSwitchIdentity}
            onCreateIdentityByEmail={handleCreateIdentityByEmail}
            onCreateAnonymousIdentity={handleCreateAnonymousIdentity}
          />
        )}
        <div className="pb-safe" />
      </div>
    </div>
  );
}
