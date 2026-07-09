import { useState, useEffect, useCallback } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import {
  getItemMediaUrl,
  getStateMediaUrl,
  isMediaItem,
  isPromptItem,
} from "../types/Schedule";
import { useRecording, formatDuration } from "../hooks/useRecording";
import { ScheduleNavigationBar } from "../components/ScheduleNavigationBar";
import { ScheduleMediaSection } from "../components/ScheduleMediaSection";
import { ScheduleItemNavigator } from "../components/ScheduleItemNavigator";
import { ScheduleItemContent } from "../components/ScheduleItemContent";
import { ScheduleRecordingBar } from "../components/ScheduleRecordingBar";
import { ScheduleContinueBar } from "../components/ScheduleContinueBar";
import { ScheduleLoadingState } from "../components/ScheduleLoadingState";
import { ScheduleErrorState } from "../components/ScheduleErrorState";
import { getMediaUrl } from "../utils/mediaUrl";
import { useTotalRecorded } from "../hooks/useTotalRecorded";
import { addRecordedSeconds } from "../utils/preferences";
import { useAutoUpload } from "../hooks/useAutoUpload";
import { getClientId } from "../utils/clientId";
import { useTranslation } from "../hooks/useTranslation";
import { getLocalizedText } from "../utils/localization";
import { useItemState } from "../hooks/useItemState";
import { useSchedule } from "../hooks/useSchedule";
import { useLocalization } from "../contexts/LocalizationContext";
import { SchedulePromptSection } from "@/components/SchedulePromptSection";
import {
  appendSearch,
  getThemeIdFromSearch,
  getThemeLanguageFromSearch,
} from "../utils/themeLanguage";

const isFakeYleMediaType = (itemType: string) =>
  itemType === "fake-yle-audio" || itemType === "fake-yle-video";
export default function SchedulePage() {
  const { scheduleId } = useParams<{ scheduleId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { getString } = useTranslation();
  const { currentLanguage } = useLocalization();
  const requestedThemeId = getThemeIdFromSearch(location.search);
  const requestedLanguage = getThemeLanguageFromSearch(location.search);
  const scheduleLanguage = requestedLanguage ?? currentLanguage;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [currentMediaUrl, setCurrentMediaUrl] = useState<string>("");
  const [mediaError, setMediaError] = useState<string>("");
  const [actionError, setActionError] = useState<string>("");
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const { schedule, loading, error } = useSchedule({
    scheduleId,
    themeId: requestedThemeId ?? undefined,
    language: scheduleLanguage,
    noItemsError: getString("SchedulePageNoItemsError"),
  });

  const handleAnswerChange = useCallback((itemId: string, answer: string) => {
    // Avoid unnecessary rerenders when prompt components emit the same value.
    setAnswers((prev) => {
      if (prev[itemId] === answer) {
        return prev;
      }

      return {
        ...prev,
        [itemId]: answer,
      };
    });
  }, []);

  // Callback when max recording time is reached
  const handleMaxTimeReached = async () => {
    setSaving(true);
    try {
      if (!schedule) return;
      const currentItem = schedule.items[currentIndex];
      const itemId = currentItem.itemId;
      const clientId = getClientId();
      const response = await recording.stopRecording(itemId, clientId);
      if (response) {
        const durationSeconds = Math.floor(response.durationSeconds);
        addRecordedSeconds(durationSeconds);
        totalRecorded.refresh();
      }
      autoUpload.uploadNow();
      alert(
        `${getString("RecordingStoppedLimitTitle")}\n\n${getString("RecordingStoppedLimitMessage")}`,
      );
      handleContinue();
    } catch (err) {
      console.error("Error auto-stopping recording:", err);
      setActionError(
        err instanceof Error
          ? err.message
          : getString("RecordingSaveFailedError"),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleWarningThreshold = () => {
    alert(getString("RecordingApproachingLimitMessage"));
  };

  const recording = useRecording(handleMaxTimeReached, handleWarningThreshold);
  const totalRecorded = useTotalRecorded();
  const autoUpload = useAutoUpload();

  // Get current item and its state
  const currentItem = schedule?.items[currentIndex] || null;
  const { currentState, stateContent, transitionTo } = useItemState(
    currentItem,
    recording.isRecording,
  );

  useEffect(() => {
    setCurrentIndex(0);
  }, [schedule?.scheduleId]);

  // Ensure each recording-enabled item starts with a fresh on-screen timer.
  useEffect(() => {
    if (!schedule) {
      return;
    }

    const item = schedule.items[currentIndex];
    if (!item) {
      return;
    }

    const isRecordingEnabledItem =
      isMediaItem(item) && "isRecording" in item && item.isRecording;

    if (isRecordingEnabledItem) {
      recording.resetDuration();
    }
  }, [schedule?.scheduleId, currentIndex]);

  useEffect(() => {
    const loadMediaUrl = async () => {
      if (schedule && schedule.items[currentIndex]) {
        const item = schedule.items[currentIndex];

        // Fake YLE items should keep the same flow as normal media items,
        // but never attempt playback/download.
        if (isFakeYleMediaType(item.itemType)) {
          setCurrentMediaUrl("");
          setMediaError("");
          return;
        }

        const itemUrl = getItemMediaUrl(item);

        if (itemUrl) {
          try {
            setCurrentMediaUrl(""); // Reset to show loading spinner
            setMediaError(""); // Clear any previous errors
            const fullUrl = await getMediaUrl(itemUrl);
            setCurrentMediaUrl(fullUrl);
          } catch (err) {
            console.error("Failed to load media URL:", err);
            setMediaError(
              err instanceof Error ? err.message : "Failed to load media file",
            );
            setCurrentMediaUrl("");
          }
        } else {
          setCurrentMediaUrl("");
          setMediaError("");
        }
      }
    };
    loadMediaUrl();
  }, [schedule, currentIndex]);

  const handlePrevious = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleNext = () => {
    if (!schedule || currentIndex >= schedule.items.length - 1) {
      return;
    }

    setCurrentIndex((prev) => prev + 1);
  };

  const handleContinue = () => {
    if (schedule && currentIndex < schedule.items.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      if (schedule && scheduleId) {
        navigate(
          appendSearch(`/schedule/${scheduleId}/finish`, location.search),
          {
            state: {
              finish: schedule.finish ?? null,
              itemsCompleted: schedule.items.length,
            },
            replace: true,
          },
        );
      }
    }
  };

  const handleRecord = async () => {
    if (recording.isRecording) {
      // Stop recording and transition to finish state
      transitionTo("finish");
      setSaving(true);
      try {
        const currentItem = schedule!.items[currentIndex];
        const itemId = currentItem.itemId;
        const clientId = getClientId();
        const response = await recording.stopRecording(itemId, clientId);
        if (response) {
          const durationSeconds = Math.floor(response.durationSeconds);
          addRecordedSeconds(durationSeconds);
          totalRecorded.refresh();
        }
        autoUpload.uploadNow();
      } catch (err) {
        console.error("Error saving recording:", err);
      } finally {
        setSaving(false);
      }
    } else {
      // Pause any active video playback before starting recording.
      document.querySelectorAll("video").forEach((video) => {
        if (!video.paused) {
          video.pause();
        }
      });

      // Start recording and transition to start then recording state
      transitionTo("start");
      try {
        await recording.startRecording();
        // The useItemState hook will auto-transition to "recording" when isRecording becomes true
      } catch (err) {
        console.error("Error starting recording:", err);
      }
    }
  };

  const handleBack = () => {
    navigate(appendSearch(`/schedule/${scheduleId}/start`, location.search));
  };

  if (loading) {
    return <ScheduleLoadingState />;
  }

  if (error || actionError || !schedule || !currentItem) {
    return (
      <ScheduleErrorState
        error={actionError || error}
        onBack={handleBack}
        backLabel={getString("BackToThemesButtonText")}
      />
    );
  }

  const isMedia = isMediaItem(currentItem);
  const isPrompt = isPromptItem(currentItem);
  const canGoPrevious = currentIndex > 0;
  const canGoNext = currentIndex < schedule.items.length - 1;
  const isLastItem = currentIndex === schedule.items.length - 1;
  const isFakeYleItem = isFakeYleMediaType(currentItem.itemType);
  const isRecordingMediaItem =
    isMedia && "isRecording" in currentItem && currentItem.isRecording;
  const showRecordButtonBar = isRecordingMediaItem && currentState !== "finish";
  const showManualContinueAfterFinish =
    isRecordingMediaItem && currentState === "finish";
  const showContinueButtonBar =
    isPrompt ||
    (isMedia && !isRecordingMediaItem) ||
    showManualContinueAfterFinish;

  const startBackLabel = schedule.start?.title
    ? getLocalizedText(schedule.start.title, currentLanguage)
    : getString("ScheduleStartFallbackTitle");

  // Get localized content from state
  const title = getLocalizedText(stateContent.title, currentLanguage);
  const body1 = getLocalizedText(stateContent.body1, currentLanguage);
  const body2 = getLocalizedText(stateContent.body2, currentLanguage);
  const stateMediaUrl = getStateMediaUrl(stateContent);
  const stateImageUrl = stateMediaUrl;
  const progressPercent = ((currentIndex + 1) / schedule.items.length) * 100;

  return (
    <div className="h-dvh bg-linear-to-b from-white to-background flex flex-col">
      <ScheduleNavigationBar
        onBack={handleBack}
        totalRecorded={totalRecorded.totalFormatted}
        backLabel={startBackLabel}
      />

      {/* Progress */}
      <div className="px-5 pb-2 flex flex-col gap-2">
        <span className="text-[13px] text-muted-foreground text-center">
          {currentIndex + 1} / {schedule.items.length}
        </span>
        <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-[width] duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto px-5 py-3 flex flex-col gap-5 pb-48">
        {/* Media Content */}
        {isMedia && (
          <ScheduleMediaSection
            currentItem={currentItem}
            mediaError={mediaError}
            isFakeYleItem={isFakeYleItem}
            stateImageUrl={stateImageUrl}
            title={title}
            currentMediaUrl={currentMediaUrl}
          />
        )}

        <ScheduleItemContent
          currentItem={currentItem}
          title={title}
          body1={body1}
          body2={body2}
        />

        {isPrompt && (
          <SchedulePromptSection
            currentItem={currentItem}
            answers={answers}
            onAnswerChange={handleAnswerChange}
          />
        )}

        <ScheduleItemNavigator
          onPrevious={handlePrevious}
          onNext={handleNext}
          canGoPrevious={canGoPrevious}
          canGoNext={canGoNext}
          currentIndex={currentIndex}
        />
      </div>

      {/* Bottom Button Bar */}
      {showRecordButtonBar && (
        <ScheduleRecordingBar
          saving={saving}
          error={recording.error}
          onRecord={handleRecord}
          isRecording={recording.isRecording}
          startLabel={getString("StartRecording")}
          stopLabel={getString("StopRecording")}
          durationText={formatDuration(recording.duration)}
        />
      )}

      {showContinueButtonBar && (
        <ScheduleContinueBar
          showManualContinueAfterFinish={showManualContinueAfterFinish}
          saving={saving}
          recordingError={recording.error}
          onContinue={handleContinue}
          isLastItem={isLastItem}
          exitLabel={getString("ExitButtonText")}
          continueLabel={getString("ContinueSchedule")}
        />
      )}
    </div>
  );
}
