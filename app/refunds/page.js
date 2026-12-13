import LegalView, { LEGAL } from "@/components/pages/LegalView";
export const metadata = { title: LEGAL["refunds"].title, alternates: { canonical: "/refunds/" } };
export default function Page() { return <LegalView id="refunds" />; }
