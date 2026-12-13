import LegalView, { LEGAL } from "@/components/pages/LegalView";
export const metadata = { title: LEGAL["privacy"].title, alternates: { canonical: "/privacy/" } };
export default function Page() { return <LegalView id="privacy" />; }
