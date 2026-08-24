import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Check } from "lucide-react";

interface TermsAcceptSectionProps {
  acceptLabel: string;
  acknowledgeLabel: string;
  acknowledged: boolean;
  onAcknowledgeChange: (acknowledged: boolean) => void;
  onAccept: () => void;
}

export function TermsAcceptSection({
  acceptLabel,
  acknowledgeLabel,
  acknowledged,
  onAcknowledgeChange,
  onAccept,
}: TermsAcceptSectionProps) {
  return (
    <div className="px-6 pb-10 pt-4 flex flex-col gap-4">
      <label className="flex items-start gap-3 cursor-pointer">
        <Checkbox
          checked={acknowledged}
          onCheckedChange={(checked) => onAcknowledgeChange(checked === true)}
          className="mt-0.5"
        />
        <span className="text-sm text-muted-foreground leading-relaxed">
          {acknowledgeLabel}
        </span>
      </label>

      <Button
        onClick={onAccept}
        disabled={!acknowledged}
        size="lg"
        className="w-full text-base font-semibold rounded-full py-4 h-auto"
      >
        {acceptLabel}
        <Check className="w-5 h-5 ml-2" />
      </Button>
    </div>
  );
}
