import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useEffect, useState } from "react";
import OnboardingPage from "./pages/OnboardingPage";
import LanguageStartPage from "./pages/LanguageStartPage";
import TermsPage from "./pages/TermsPage";
import ThemesPage from "./pages/ThemesPage";
import SchedulePage from "./pages/SchedulePage";
import ScheduleStartPage from "./pages/ScheduleStartPage";
import ScheduleFinishPage from "./pages/ScheduleFinishPage";
import DetailsPage from "./pages/DetailsPage";
import { OnboardingResetButton } from "./components/OnboardingResetButton";
import { getClientId } from "./utils/clientId";
import { platformApi } from "./platform";

function App() {
  const [onboardingCompleted, setOnboardingCompleted] = useState<
    boolean | null
  >(null);
  const [startScreenCompleted, setStartScreenCompleted] = useState<
    boolean | null
  >(null);

  // Check first-run flags from local storage
  useEffect(() => {
    const onboardingDone =
      localStorage.getItem("onboardingCompleted") === "true";
    const startDone = localStorage.getItem("languageStartCompleted") === "true";
    setOnboardingCompleted(onboardingDone);
    setStartScreenCompleted(startDone);
  }, []);

  // Fix any existing recordings that have test-client-id
  useEffect(() => {
    const fixExistingRecordings = async () => {
      try {
        const clientId = getClientId();
        const updated = await platformApi.fixClientIds(clientId);
        if (updated > 0) {
          console.log(`Fixed client IDs for ${updated} recordings`);
        }
      } catch (error) {
        console.error("Failed to fix client IDs:", error);
      }
    };

    fixExistingRecordings();
  }, []);

  // Show loading state while checking onboarding status
  if (onboardingCompleted === null || startScreenCompleted === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <Router basename={import.meta.env.BASE_URL}>
      <Routes>
        {/* Default route - redirect based on onboarding status */}
        <Route
          path="/"
          element={
            <Navigate
              to={
                onboardingCompleted
                  ? "/themes"
                  : startScreenCompleted
                    ? "/onboarding"
                    : "/start-language"
              }
              replace
            />
          }
        />

        {/* One-time language start screen */}
        <Route
          path="/start-language"
          element={
            onboardingCompleted ? (
              <Navigate to="/themes" replace />
            ) : (
              <LanguageStartPage
                onLanguageChosen={() => setStartScreenCompleted(true)}
              />
            )
          }
        />

        {/* Onboarding flow */}
        <Route
          path="/onboarding"
          element={
            startScreenCompleted ? (
              <OnboardingPage />
            ) : (
              <Navigate to="/start-language" replace />
            )
          }
        />
        <Route path="/terms" element={<TermsPage />} />

        {/* Themes page - main entry point after onboarding */}
        <Route path="/themes" element={<ThemesPage />} />

        {/* Schedule flow - start page, schedule items, finish page */}
        <Route
          path="/schedule/:scheduleId/start"
          element={<ScheduleStartPage />}
        />
        <Route path="/schedule/:scheduleId" element={<SchedulePage />} />
        <Route
          path="/schedule/:scheduleId/finish"
          element={<ScheduleFinishPage />}
        />

        {/* Details page - view and manage recordings */}
        <Route path="/details" element={<DetailsPage />} />
      </Routes>
      <OnboardingResetButton />
    </Router>
  );
}

export default App;
