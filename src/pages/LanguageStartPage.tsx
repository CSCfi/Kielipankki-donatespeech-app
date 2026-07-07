import { useNavigate } from "react-router-dom";
import { SamiBarAnimation } from "@/components/SamiBarAnimation";
import {
  type LanguageCode,
  useLocalization,
} from "../contexts/LocalizationContext";

type NativeLanguage =
  | "Davvisámegiella"
  | "Åarjelsaemiengïele"
  | "Julevsámegiella"
  | "Anarâškielâ"
  | "Nuõrttsääʹmǩiõll"
  | "Bidumsámegiella"
  | "Ubmejesámiengiella";

const FIRST_RUN_LANGUAGE_BY_NATIVE_LANGUAGE: Record<
  NativeLanguage,
  LanguageCode
> = {
  Davvisámegiella: "se",
  Åarjelsaemiengïele: "sma",
  Julevsámegiella: "smj",
  Anarâškielâ: "smn",
  Nuõrttsääʹmǩiõll: "sms",
  Bidumsámegiella: "sje",
  Ubmejesámiengiella: "sju",
};

interface LanguageStartPageProps {
  onLanguageChosen: () => void;
}

export default function LanguageStartPage({
  onLanguageChosen,
}: LanguageStartPageProps) {
  const navigate = useNavigate();
  const { setLanguage } = useLocalization();

  const handleChooseLanguage = (language: LanguageCode) => {
    setLanguage(language);
    localStorage.setItem("languageStartCompleted", "true");
    onLanguageChosen();
    navigate("/onboarding", { replace: true });
  };

  return (
    <div className="h-dvh bg-linear-to-b from-white to-background flex flex-col">
      <div className="flex items-center justify-between px-6 pb-2 min-h-[calc(44px+var(--inset-top,env(safe-area-inset-top)))] pt-safe shrink-0">
        <div />
      </div>

      <div className="flex-1 overflow-auto flex flex-col items-center px-6 pb-8">
        <div className="flex justify-center items-center h-50">
          <SamiBarAnimation />
        </div>

        <h1 className="text-[26px] font-extrabold tracking-tight leading-tight text-center text-foreground mb-6">
          Choose app language
        </h1>

        <div className="w-full max-w-sm grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.entries(FIRST_RUN_LANGUAGE_BY_NATIVE_LANGUAGE).map(
            ([nativeLanguage, languageCode]) => (
              <button
                key={nativeLanguage}
                type="button"
                onClick={() => handleChooseLanguage(languageCode)}
                className="h-11 rounded-full border border-border bg-white text-sm font-semibold text-foreground hover:border-primary hover:shadow-[0_2px_12px_rgba(18,44,107,0.06)] transition-all"
              >
                {nativeLanguage}
              </button>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
