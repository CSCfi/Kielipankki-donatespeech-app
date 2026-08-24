import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "../hooks/useTranslation";
import { TermsWelcome } from "../components/TermsWelcome";
import { TermsDataUseNotice } from "../components/TermsDataUseNotice";
import { TermsContent } from "../components/TermsContent";
import { TermsAcceptSection } from "../components/TermsAcceptSection";

export default function TermsPage() {
  const navigate = useNavigate();
  const { getString } = useTranslation();
  const [dataUseAcknowledged, setDataUseAcknowledged] = useState(false);

  const handleAccept = () => {
    if (!dataUseAcknowledged) return;
    localStorage.setItem("onboardingCompleted", "true");
    localStorage.setItem("termsAcceptedAt", new Date().toISOString());
    navigate("/themes");
  };

  return (
    <div className="h-dvh bg-linear-to-b from-white to-background flex flex-col">
      <div className="pt-safe shrink-0" />
      <div className="flex-1 overflow-auto">
        <TermsWelcome
          title={getString("TermsHelloTitle")}
          body={getString("TermsHelloBody")}
        />

        <TermsDataUseNotice
          title={getString("TermsRightsTitle")}
          body={getString("TermsRightsBody")}
        />

        <TermsContent getString={getString} />

        <TermsAcceptSection
          acceptLabel={getString("TermsAccept")}
          acknowledgeLabel={getString("TermsAcceptBody")}
          acknowledged={dataUseAcknowledged}
          onAcknowledgeChange={setDataUseAcknowledged}
          onAccept={handleAccept}
        />
        <div className="pb-safe" />
      </div>
    </div>
  );
}
