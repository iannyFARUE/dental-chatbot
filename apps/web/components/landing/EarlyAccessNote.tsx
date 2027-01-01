// Slice 4 deletes this component. Once slice 3 is live, change the text to:
// "Try your chatbot today. Adding it to your website is coming soon."
export function EarlyAccessNote() {
  return (
    <p className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-slate-700">
      <strong className="font-semibold text-indigo-700">Early access</strong> · The chatbot itself is coming soon.
      Create your account and upload your documents now, so you&apos;re ready on day one.
    </p>
  );
}
