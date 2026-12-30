"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { Copy, Check } from "@/components/Icons";

const BODY = `{"users":800,"curve":[8,5,4,4,5,12,30,90,180,240,260,220,160,190,230,210,150,90,70,80,60,40,20,12],"storageGb":200,"dataOutGb":150,"needsOsControl":false,"dataOnCampus":false}`;

function snippets(origin: string, quote: string) {
  return {
    javascript: {
      label: "JavaScript",
      command: "node --version   # 20 or newer",
      code: `const workload = {
  users: 800,
  curve: [8, 5, 4, 4, 5, 12, 30, 90, 180, 240, 260, 220,
          160, 190, 230, 210, 150, 90, 70, 80, 60, 40, 20, 12],
  storageGb: 200,
  dataOutGb: 150,
  needsOsControl: false,
  dataOnCampus: false,
};

const res = await fetch(${quote}${origin}/api/estimate${quote}, {
  method: ${quote}POST${quote},
  headers: { ${quote}Content-Type${quote}: ${quote}application/json${quote} },
  body: JSON.stringify(workload),
});

const estimate = await res.json();
console.log(estimate.recommendation.serviceModel); // PaaS
console.log(estimate.mixedPlan.total); // ${5878}`,
    },
    python: {
      label: "Python",
      command: "pip install requests",
      code: `import requests

payload = {
    "users": 800,
    "curve": [8, 5, 4, 4, 5, 12, 30, 90, 180, 240, 260, 220,
              160, 190, 230, 210, 150, 90, 70, 80, 60, 40, 20, 12],
    "storageGb": 200,
    "dataOutGb": 150,
    "needsOsControl": False,
    "dataOnCampus": False,
}

res = requests.post("${origin}/api/estimate", json=payload)
res.raise_for_status()
estimate = res.json()

print(estimate["recommendation"]["recommendedPlan"]["label"])
print(estimate["mixedPlan"]["total"])  # 5878`,
    },
    curl: {
      label: "cURL",
      command: "curl -s http://localhost:3000/health",
      code: `curl -X POST ${origin}/api/estimate \\
  -H "Content-Type: application/json" \\
  -d '${BODY}'

# 422 with a list of messages for bad values
# 400 for invalid JSON`,
    },
  };
}

type TabId = "javascript" | "python" | "curl";
const ORDER: TabId[] = ["javascript", "python", "curl"];

function copyText(text: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
  } finally {
    ta.remove();
  }
  return Promise.resolve();
}

export function ApiTabs() {
  const [tab, setTab] = useState<TabId>("javascript");
  const [origin, setOrigin] = useState("http://localhost:3000");
  const [copied, setCopied] = useState<"" | "code" | "command">("");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const q = origin.includes("'") ? '"' : "'";
  const all = snippets(origin, q);
  const cur = all[tab];
  const idx = ORDER.indexOf(tab);

  function onKeyDown(e: React.KeyboardEvent) {
    let next = idx;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % ORDER.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + ORDER.length) % ORDER.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = ORDER.length - 1;
    else return;
    e.preventDefault();
    setTab(ORDER[next]);
    refs.current[next]?.focus();
  }

  async function doCopy(kind: "code" | "command") {
    try {
      await copyText(kind === "code" ? cur.code : cur.command);
      setCopied(kind);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(""), 1800);
    } catch {
      setCopied("");
    }
  }

  return (
    <div className="api-editor">
      <div className="api-bar" aria-hidden="true">
        <i /><i /><i />
      </div>
      <div className="api-tabs-row">
        <div className="api-tabs" role="tablist" aria-label="Code examples" onKeyDown={onKeyDown}>
          {ORDER.map((id, i) => (
            <button
              key={id}
              ref={(node) => {
                refs.current[i] = node;
              }}
              type="button"
              role="tab"
              id={`api-tab-${id}`}
              aria-selected={tab === id}
              aria-controls="api-code-panel"
              tabIndex={tab === id ? 0 : -1}
              className={"api-tab" + (tab === id ? " on" : "")}
              onClick={() => setTab(id)}
            >
              {all[id].label}
            </button>
          ))}
        </div>
        <button type="button" className="api-copy" aria-label="Copy code example" title="Copy code" onClick={() => doCopy("code")}>
          {copied === "code" ? <Check size={15} /> : <Copy size={15} />}
        </button>
      </div>
      <div className="api-cmd">
        <code className="mono">
          <span className="api-dollar">$</span> {cur.command}
        </code>
        <button type="button" className="api-copy" aria-label="Copy command" title="Copy command" onClick={() => doCopy("command")}>
          {copied === "command" ? <Check size={15} /> : <Copy size={15} />}
        </button>
      </div>
      <pre id="api-code-panel" role="tabpanel" aria-labelledby={`api-tab-${tab}`} tabIndex={0} className="api-code mono">
        <code key={tab}>
          {cur.code.split("\n").map((line, i, all) => (
            <Fragment key={i}>
              <span className="api-line" style={{ "--i": i } as React.CSSProperties}>
                {line || " "}
              </span>
              {i < all.length - 1 ? "\n" : null}
            </Fragment>
          ))}
        </code>
      </pre>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </div>
  );
}
