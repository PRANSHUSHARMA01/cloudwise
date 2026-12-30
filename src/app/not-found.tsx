import Link from "next/link";
import { ArrowRight } from "@/components/Icons";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="wrap">
      <div className="state-page">
        <div>
          <span className="code">Error 404</span>
          <h1>This page is not on the rate card.</h1>
          <p>The link may be old or mistyped. Head back to the advisor, or read how every number is worked out.</p>
          <div className="state-actions">
            <Link href="/advisor" className="btn primary">Open the advisor <ArrowRight size={15} /></Link>
            <Link href="/" className="btn">Back to home</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
