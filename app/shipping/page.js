import LegalView, { LEGAL } from "@/components/pages/LegalView";
export const metadata = { title: LEGAL["shipping"].title, alternates: { canonical: "/shipping/" } };
export default function Page() { return <LegalView id="shipping" />; }
