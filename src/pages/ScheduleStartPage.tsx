import { useLocation, useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getStateMediaUrl } from "../types/Schedule";
import { useTranslation } from "../hooks/useTranslation";
import { useSchedule } from "../hooks/useSchedule";
import { useTotalRecorded } from "../hooks/useTotalRecorded";
import { getLocalizedText } from "../utils/localization";
import { useLocalization } from "../contexts/LocalizationContext";
import { ScheduleNavigationBar } from "../components/ScheduleNavigationBar";
import { ScheduleStartSummary } from "../components/ScheduleStartSummary";
import { ScheduleStartActions } from "../components/ScheduleStartActions";
import { ScheduleLoadingState } from "../components/ScheduleLoadingState";
import { ScheduleErrorState } from "../components/ScheduleErrorState";
import { RecordingConsentModal } from "../components/RecordingConsentModal";
import { getMediaUrl } from "../utils/mediaUrl";
import {
  appendSearch,
  getThemeLanguageFromSearch,
  getThemesPath,
} from "../utils/themeLanguage";

export default function ScheduleStartPage() {
  const { scheduleId } = useParams<{ scheduleId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { getString } = useTranslation();
  const totalRecorded = useTotalRecorded();
  const { currentLanguage } = useLocalization();
  const requestedLanguage = getThemeLanguageFromSearch(location.search);
  const scheduleLanguage = requestedLanguage ?? currentLanguage;

  const { schedule, loading, error } = useSchedule({
    scheduleId,
    language: scheduleLanguage,
    noItemsError: getString("SchedulePageNoItemsError"),
  });

  const [showRecordingConsent, setShowRecordingConsent] = useState(false);

  const goToSchedule = () => {
    if (!scheduleId) return;
    navigate(appendSearch(`/schedule/${scheduleId}`, location.search));
  };

  const handleStart = () => {
    if (!schedule || !scheduleId) return;

    if (localStorage.getItem("recordingConsentGiven") === "true") {
      goToSchedule();
      return;
    }

    setShowRecordingConsent(true);
  };

  const handleBack = () => {
    navigate(getThemesPath(requestedLanguage));
  };

  const handleConsentAllow = () => {
    localStorage.setItem("recordingConsentGiven", "true");
    setShowRecordingConsent(false);
    goToSchedule();
  };

  const handleConsentDecline = () => {
    setShowRecordingConsent(false);
    handleBack();
  };

  const startTitle = schedule?.start?.title
    ? getLocalizedText(schedule.start.title, currentLanguage)
    : getString("ScheduleStartFallbackTitle");
  const startBody1 = schedule?.start?.body1
    ? getLocalizedText(schedule.start.body1, currentLanguage)
    : "";
  const startBody2 = schedule?.start?.body2
    ? getLocalizedText(schedule.start.body2, currentLanguage)
    : "";
  const [startImageUrl, setStartImageUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const mediaSource = getStateMediaUrl(schedule?.start);

    if (!mediaSource) {
      setStartImageUrl(null);
      return;
    }

    void getMediaUrl(mediaSource)
      .then((resolvedUrl) => {
        if (!cancelled) {
          setStartImageUrl(resolvedUrl);
        }
      })
      .catch((error) => {
        console.error("Failed to load start image:", error);
        if (!cancelled) {
          setStartImageUrl(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [schedule?.scheduleId, schedule?.start]);

  if (loading) {
    return <ScheduleLoadingState />;
  }

  if (error) {
    return (
      <ScheduleErrorState
        error={error}
        onBack={handleBack}
        backLabel={getString("BackToThemesButtonText")}
      />
    );
  }

  return (
    <div className="h-dvh bg-linear-to-b from-white to-background flex flex-col">
      <ScheduleNavigationBar
        onBack={handleBack}
        totalRecorded={totalRecorded.totalFormatted}
        backLabel={getString("ThemesPageTitleText")}
      />

      <ScheduleStartSummary
        startImageUrl={startImageUrl}
        title={startTitle}
        body1={startBody1}
        body2={startBody2}
      />

      <ScheduleStartActions
        onStart={handleStart}
        startLabel={getString("StartButtonText")}
      />

      {showRecordingConsent && (
        <RecordingConsentModal
          title={getString("RecordingConsentTitle")}
          body={getString("RecordingConsentBody")}
          allowLabel={getString("RecordingConsentAllow")}
          declineLabel={getString("RecordingConsentDecline")}
          onAllow={handleConsentAllow}
          onDecline={handleConsentDecline}
        />
      )}
    </div>
  );
}
