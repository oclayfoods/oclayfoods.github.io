import LegalView, { LEGAL } from "@/components/pages/LegalView";
export const metadata = { title: LEGAL["terms"].title, alternates: { canonical: "/terms/" } };
export default function Page() { return <LegalView id="terms" />; }
