import { openUrl } from "@tauri-apps/plugin-opener";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface TermsContentProps {
  getString: (id: string) => string;
}

export function TermsContent({ getString }: TermsContentProps) {
  const [openItem, setOpenItem] = useState<string | null>(null);
  const toggleItem = (id: string) => {
    setOpenItem(openItem === id ? null : id);
  };
  const openLink = (url: string) => {
    openUrl(url);
  };

  const accordionItems = [
    {
      id: "usage",
      title: getString("TermsRightsTitle"),
      content: (
        <p className="text-[15px] text-muted-foreground whitespace-pre-line leading-relaxed">
          {getString("TermsRightsBody")}
        </p>
      ),
    },
    {
      id: "sharing",
      title: getString("TermsSharingTitle"),
      content: (
        <p className="text-[15px] text-muted-foreground whitespace-pre-line leading-relaxed">
          {getString("TermsSharingBody")}
        </p>
      ),
    },
    {
      id: "deletion",
      title: getString("TermsDeletionTitle"),
      content: (
        <p className="text-[15px] text-muted-foreground whitespace-pre-line leading-relaxed">
          {getString("TermsDeletionBody")}
        </p>
      ),
    },
    {
      id: "privacy",
      title: getString("TermsPrivacyTitle"),
      content: (
        <button
          onClick={() => openLink(getString("PrivacyPolicyUrl"))}
          className="text-primary hover:underline text-sm"
        >
          {getString("TermsPrivacyLink")}
        </button>
      ),
    },
    {
      id: "voluntary",
      title: getString("TermsVoluntaryTitle"),
      content: (
        <p className="text-[15px] text-muted-foreground leading-relaxed">
          {getString("TermsVoluntaryBody")}
        </p>
      ),
    },
    {
      id: "appropriate",
      title: getString("TermsAppropriateUseTitle"),
      content: (
        <p className="text-[15px] text-muted-foreground leading-relaxed">
          {getString("TermsAppropriateUseBody")}
        </p>
      ),
    },
    {
      id: "additional",
      title: getString("TermsAdditionalTitle"),
      content: (
        <div className="space-y-2 text-[15px] text-muted-foreground leading-relaxed">
          <p>
            {getString("TermsAdditionalWebsite")}{" "}
            <button
              onClick={() => openLink(getString("TermsAdditionalWebsiteUrl"))}
              className="text-primary hover:underline"
            >
              {getString("TermsAdditionalWebsiteLink")}
            </button>
          </p>
          <p>{getString("TermsAdditionalContact")}</p>
          <p>
            <a
              href={`mailto:${getString("TermsAdditionalEmail")}`}
              className="text-primary hover:underline"
            >
              {getString("TermsAdditionalEmail")}
            </a>
          </p>
        </div>
      ),
    },
  ];

  return (
    <div className="px-6 flex-1">
      {accordionItems.map((item, index) => (
        <div
          key={item.id}
          className={
            index < accordionItems.length - 1 ? "border-b border-border" : ""
          }
        >
          <button
            onClick={() => toggleItem(item.id)}
            className="flex items-center justify-between w-full py-4 text-left hover:text-primary transition-colors"
          >
            <span className="text-base font-semibold text-foreground">
              {item.title}
            </span>
            <ChevronDown
              className={`w-5 h-5 text-muted-foreground shrink-0 transition-transform ${
                openItem === item.id ? "rotate-180" : ""
              }`}
            />
          </button>
          {openItem === item.id && <div className="pb-4">{item.content}</div>}
        </div>
      ))}
    </div>
  );
}
