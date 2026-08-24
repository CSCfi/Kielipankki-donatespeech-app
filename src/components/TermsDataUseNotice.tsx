interface TermsDataUseNoticeProps {
  title: string;
  body: string;
}

export function TermsDataUseNotice({ title, body }: TermsDataUseNoticeProps) {
  return (
    <div className="mx-6 mb-2 bg-muted border border-border rounded-2xl p-5 flex flex-col gap-2">
      <h2 className="text-base font-bold text-foreground">{title}</h2>
      <p className="text-[15px] text-muted-foreground whitespace-pre-line leading-relaxed">
        {body}
      </p>
    </div>
  );
}
