import { useLocalization } from "../contexts/LocalizationContext";
import type { LanguageCode } from "../contexts/LocalizationContext";
import { useTranslation } from "../hooks/useTranslation";
import { Globe } from "lucide-react";
import { LANGUAGE_BY_NATIVE_NAME } from "../utils/languageNames";

function getLanguageOptions(): Array<{
  code: LanguageCode;
  displayName: string;
}> {
  return Object.entries(LANGUAGE_BY_NATIVE_NAME).map(([displayName, code]) => {
    const langCode = code as LanguageCode;

    return {
      code: langCode,
      displayName,
    };
  });
}

export default function LanguageSelector() {
  const { currentLanguage, setLanguage } = useLocalization();
  const { getString } = useTranslation();
  const languageOptions = getLanguageOptions();

  return (
    <div className="relative inline-flex items-center">
      <Globe className="pointer-events-none absolute left-2.5 w-4 h-4 text-muted-foreground" />
      <select
        value={currentLanguage}
        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
        className="pill-base appearance-none bg-background border border-input pl-8 pr-8 transition-all focus:outline-none focus:border-primary focus:shadow-[0_2px_12px_rgba(18,44,107,0.06)]"
        aria-label={getString("ChooseLanguageTitle")}
      >
        {languageOptions.map((languageOption) => (
          <option key={languageOption.code} value={languageOption.code}>
            {languageOption.displayName}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute right-0 inset-y-0 flex items-center px-2 text-muted-foreground">
        <svg
          className="fill-current h-4 w-4"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
        >
          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
        </svg>
      </div>
    </div>
  );
}
