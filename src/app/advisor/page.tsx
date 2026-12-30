import { Advisor } from "@/components/Advisor";

export const metadata = { title: "Advisor" };

export default function Page() {
  return (
    <div className="wrap">
      <header className="page-head">
        <span className="sec-num">/ Advisor</span>
        <h1>Size it once. See every option.</h1>
        <p>Describe your workload, pick a template or type the 24-hour traffic curve. The recommendation, cost comparison and elasticity simulation update live as you type.</p>
      </header>
      <Advisor />
    </div>
  );
}
