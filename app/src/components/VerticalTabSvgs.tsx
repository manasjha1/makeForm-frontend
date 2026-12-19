export function FormPreviewSvg() {
  return (
    <svg viewBox="0 0 960 460" className="block h-auto w-full" role="img" aria-label="Form preview showing Client Onboarding & Project Scope">
      <g fontFamily="Inter, system-ui, -apple-system, sans-serif">
        {/* Top gradient accent bar */}
        <defs>
          <linearGradient id="fp-top" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#4f46e5" />
            <stop offset="65%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#0f766e" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="960" height="460" rx="14" fill="#ffffff" />
        <rect x="0" y="0" width="960" height="6" rx="3" fill="url(#fp-top)" />

        {/* Header */}
        <rect x="36" y="34" width="44" height="44" rx="10" fill="#ecfdf5" />
        <path d="M48 50 H68 M48 56 H64 M48 62 H60" stroke="#0f766e" strokeWidth="2" strokeLinecap="round" />
        <text x="96" y="38" fontSize="10" fontWeight="700" fill="#4f46e5" letterSpacing="0.08em">FORM PREVIEW</text>
        <text x="96" y="64" fontSize="22" fontWeight="700" fill="#0f172a">Client Onboarding &amp; Project Scope</text>
        <text x="96" y="84" fontSize="12" fill="#64748b">Please complete this brief questionnaire to help us customize your project setup and deliver optimal results.</text>

        {/* Show Example Errors button */}
        <rect x="760" y="36" width="164" height="36" rx="8" fill="#ffffff" stroke="#e2e8f0" />
        <text x="842" y="59" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#4f46e5">✦ Show Example Errors</text>

        <line x1="0" y1="108" x2="960" y2="108" stroke="#e2e8f0" />

        {/* Row 1 */}
        <text x="36" y="148" fontSize="12.5" fontWeight="600" fill="#0f172a">Full Legal Name <tspan fill="#ef4444">*</tspan></text>
        <text x="36" y="166" fontSize="10.5" fill="#64748b">Enter your primary contact name</text>
        <rect x="36" y="176" width="424" height="40" rx="8" fill="#ffffff" stroke="#cbd5e1" />
        <text x="58" y="201" fontSize="12.5" fill="#94a3b8">e.g. Eleanor Vance</text>

        <text x="498" y="148" fontSize="12.5" fontWeight="600" fill="#0f172a">Corporate Email Address <tspan fill="#ef4444">*</tspan></text>
        <text x="498" y="166" fontSize="10.5" fill="#64748b">We will send project updates to this address</text>
        <rect x="498" y="176" width="424" height="40" rx="8" fill="#ffffff" stroke="#cbd5e1" />
        <text x="522" y="201" fontSize="12.5" fill="#94a3b8">eleanor@acme.corp</text>

        {/* Row 2 */}
        <text x="36" y="256" fontSize="12.5" fontWeight="600" fill="#0f172a">Primary Project Type <tspan fill="#ef4444">*</tspan></text>
        <text x="36" y="274" fontSize="10.5" fill="#64748b">Choose the option that best fits your immediate needs</text>
        <rect x="36" y="284" width="424" height="40" rx="8" fill="#ffffff" stroke="#cbd5e1" />
        <text x="58" y="309" fontSize="12.5" fill="#94a3b8">Select a project track...</text>
        <path d="M436 301 L442 307 L448 301" stroke="#64748b" strokeWidth="1.5" fill="none" strokeLinecap="round" />

        <text x="498" y="256" fontSize="12.5" fontWeight="600" fill="#0f172a">Estimated Budget Range ($USD) <tspan fontSize="10.5" fontWeight="400" fill="#64748b">(Optional)</tspan></text>
        <text x="498" y="274" fontSize="10.5" fill="#64748b">Minimum project allocation starts at $10,000</text>
        <rect x="498" y="284" width="424" height="40" rx="8" fill="#ffffff" stroke="#cbd5e1" />
        <text x="522" y="309" fontSize="12.5" fill="#94a3b8">#  25000</text>

        {/* Row 3 */}
        <text x="36" y="362" fontSize="12.5" fontWeight="600" fill="#0f172a">Preferred Launch Timeline <tspan fill="#ef4444">*</tspan></text>
        <circle cx="46" cy="390" r="7" stroke="#94a3b8" strokeWidth="1.3" fill="none" />
        <text x="62" y="394" fontSize="12" fill="#334155">Urgent (Under 30 Days)</text>
        <circle cx="46" cy="418" r="7" stroke="#94a3b8" strokeWidth="1.3" fill="none" />
        <text x="62" y="422" fontSize="12" fill="#334155">Standard (1 - 3 Months)</text>

        <text x="498" y="362" fontSize="12.5" fontWeight="600" fill="#0f172a">Target Kickoff Date <tspan fontSize="10.5" fontWeight="400" fill="#64748b">(Optional)</tspan></text>
        <text x="498" y="380" fontSize="10.5" fill="#64748b">Select your ideal team onboarding date</text>
        <rect x="498" y="390" width="424" height="40" rx="8" fill="#ffffff" stroke="#cbd5e1" />
        <text x="522" y="415" fontSize="12.5" fill="#334155">dd-mm-yyyy</text>
        <rect x="894" y="402" width="14" height="14" rx="2" stroke="#334155" strokeWidth="1.3" fill="none" />
      </g>
    </svg>
  );
}

export function FormBuilderMiniSvg() {
  return (
    <svg viewBox="0 0 960 480" className="block h-auto w-full" role="img" aria-label="Form Builder workspace">
      <g fontFamily="Inter, system-ui, -apple-system, sans-serif">
        <rect x="0" y="0" width="960" height="480" rx="14" fill="#ffffff" />
        {/* Toolbar */}
        <rect x="0" y="0" width="960" height="42" rx="14" fill="#ffffff" />
        <line x1="0" y1="42" x2="960" y2="42" stroke="#e5e7eb" />
        <rect x="12" y="8" width="76" height="26" rx="6" fill="#ffffff" stroke="#e5e7eb" />
        <rect x="20" y="15" width="12" height="12" rx="3" fill="#4f46e5" />
        <text x="38" y="25" fontSize="11" fontWeight="600" fill="#111827">Canvas</text>
        <text x="480" y="25" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#111827">Client Onboarding &amp; Project Scope (Business)</text>
        <rect x="760" y="8" width="84" height="26" rx="6" fill="#ffffff" stroke="#e5e7eb" />
        <text x="802" y="25" textAnchor="middle" fontSize="10.5" fontWeight="500" fill="#111827">Save Draft</text>
        <rect x="850" y="8" width="98" height="26" rx="6" fill="#09090b" />
        <text x="899" y="25" textAnchor="middle" fontSize="10.5" fontWeight="500" fill="#ffffff">Publish &amp; Share</text>

        {/* Columns */}
        <rect x="0" y="42" width="190" height="438" fill="#ffffff" />
        <rect x="190" y="42" width="560" height="438" fill="#f3f4f6" />
        <rect x="750" y="42" width="210" height="438" fill="#ffffff" />
        <line x1="190" y1="42" x2="190" y2="480" stroke="#e5e7eb" />
        <line x1="750" y1="42" x2="750" y2="480" stroke="#e5e7eb" />

        {/* Left Sidebar */}
        <rect x="12" y="56" width="60" height="22" rx="5" fill="#f3f4f6" />
        <text x="20" y="71" fontSize="10" fontWeight="600" fill="#111827">Fields 26</text>
        <text x="90" y="71" fontSize="10" fill="#6b7280">Layers 11</text>
        <rect x="12" y="88" width="166" height="26" rx="6" fill="#f9fafb" stroke="#e5e7eb" />
        <text x="22" y="105" fontSize="10" fill="#9ca3af">Search 26 elements...</text>
        <text x="16" y="138" fontSize="9.5" fontWeight="700" fill="#4f46e5">BASIC</text>
        {["Text", "Textarea", "Number", "Email", "Phone", "URL"].map((label, i) => (
          <g key={label}>
            <rect x="14" y={150 + i * 28} width="20" height="20" rx="5" fill="#eef2ff" />
            <text x="42" y={164 + i * 28} fontSize="10.5" fill="#1f2937">{label}</text>
          </g>
        ))}
        <text x="16" y="340" fontSize="9.5" fontWeight="700" fill="#4f46e5">CHOICE</text>
        {["Select", "Multi-select", "Radio", "Checkbox"].map((label, i) => (
          <g key={label}>
            <rect x="14" y={352 + i * 28} width="20" height="20" rx="5" fill="#eef2ff" />
            <text x="42" y={366 + i * 28} fontSize="10.5" fill="#1f2937">{label}</text>
          </g>
        ))}

        {/* Center Canvas */}
        <rect x="228" y="64" width="484" height="92" rx="10" fill="#ffffff" stroke="#e5e7eb" />
        <rect x="228" y="64" width="484" height="4" rx="2" fill="#4f46e5" />
        <text x="248" y="92" fontSize="9" fontWeight="600" fill="#6b7280">FORM HEADER  9 INPUT FIELDS · 2 LAYOUT</text>
        <text x="248" y="122" fontSize="18" fontWeight="700" fill="#0f172a">Client Onboarding &amp; Project Scope</text>
        <text x="248" y="142" fontSize="10" fill="#6b7280">Please complete this brief questionnaire to customize your setup.</text>

        <rect x="228" y="172" width="484" height="132" rx="10" fill="#ffffff" stroke="#4f46e5" strokeWidth="1.8" />
        <text x="248" y="196" fontSize="9.5" fontWeight="700" fill="#4f46e5">T  TEXT #1</text>
        <text x="248" y="220" fontSize="11.5" fontWeight="600" fill="#111827">Full Legal Name <tspan fill="#ef4444">*</tspan></text>
        <rect x="248" y="232" width="444" height="30" rx="6" fill="#f9fafb" stroke="#e5e7eb" />
        <text x="260" y="251" fontSize="10.5" fill="#6b7280">e.g. Eleanor Vance</text>
        <rect x="248" y="272" width="90" height="18" rx="5" fill="#eef2ff" />
        <text x="293" y="284" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#4f46e5">Selected Element</text>

        <rect x="228" y="320" width="484" height="106" rx="10" fill="#ffffff" stroke="#e5e7eb" />
        <text x="248" y="344" fontSize="9.5" fontWeight="700" fill="#4b5563">✉  EMAIL #2</text>
        <text x="248" y="368" fontSize="11.5" fontWeight="600" fill="#111827">Corporate Email Address <tspan fill="#ef4444">*</tspan></text>
        <rect x="248" y="380" width="444" height="28" rx="6" fill="#f9fafb" stroke="#e5e7eb" />
        <text x="260" y="398" fontSize="10.5" fill="#374151">eleanor@acme.corp</text>

        {/* Right Inspector */}
        <rect x="766" y="58" width="24" height="24" rx="6" fill="#eef2ff" />
        <text x="778" y="75" textAnchor="middle" fontSize="12" fontWeight="600" fill="#4f46e5">T</text>
        <text x="798" y="66" fontSize="8.5" fontWeight="600" fill="#9ca3af">BASIC • TEXT</text>
        <text x="798" y="79" fontSize="11" fontWeight="600" fill="#111827">Full Legal Name</text>

        <rect x="766" y="96" width="178" height="24" rx="6" fill="#f3f4f6" />
        <rect x="769" y="99" width="56" height="18" rx="4" fill="#ffffff" />
        <text x="797" y="112" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#111827">General</text>
        <text x="855" y="112" textAnchor="middle" fontSize="9.5" fill="#6b7280">Rules</text>
        <text x="914" y="112" textAnchor="middle" fontSize="9.5" fill="#6b7280">Logic</text>

        {["Field Label *", "Placeholder Text", "Help Text / Description", "Default Value"].map((label, i) => (
          <g key={label}>
            <text x="766" y={146 + i * 54} fontSize="10" fontWeight="600" fill="#111827">{label}</text>
            <rect x="766" y={154 + i * 54} width="178" height="26" rx="6" fill="#f9fafb" stroke="#e5e7eb" />
          </g>
        ))}
        <text x="766" y="382" fontSize="10" fontWeight="600" fill="#111827">Required Field</text>
        <text x="766" y="396" fontSize="8.5" fill="#6b7280">Prevents submission if empty</text>
        <rect x="910" y="374" width="30" height="16" rx="8" fill="#4f46e5" />
        <circle cx="932" cy="382" r="6" fill="#ffffff" />
      </g>
    </svg>
  );
}

export function PublishModalSvg() {
  return (
    <svg viewBox="0 0 960 440" className="block h-auto w-full" role="img" aria-label="Publish & Share modal">
      <g fontFamily="Inter, system-ui, -apple-system, sans-serif">
        {/* Soft blurred workspace backdrop */}
        <rect x="0" y="0" width="960" height="440" rx="14" fill="#9ca3af" fillOpacity="0.28" />
        <rect x="120" y="42" width="720" height="356" rx="12" fill="#e5e7eb" fillOpacity="0.55" />
        {/* Modal Card */}
        <rect x="210" y="96" width="540" height="248" rx="16" fill="#ffffff" />

        {/* Badges */}
        <rect x="242" y="128" width="118" height="24" rx="12" fill="#eef2ff" />
        <text x="301" y="144" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4338ca">LIVE &amp; PUBLISHED</text>

        <rect x="368" y="128" width="136" height="24" rx="12" fill="#e0f2fe" />
        <text x="436" y="144" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0369a1">Admin Protected Link</text>

        {/* Close X */}
        <text x="716" y="142" fontSize="18" fill="#6b7280">×</text>

        {/* Heading & desc */}
        <text x="242" y="184" fontSize="21" fontWeight="700" fill="#0f172a">Your Form is Live &amp; Ready to Share!</text>
        <text x="242" y="206" fontSize="11.5" fill="#475569">Published with your unique Admin ID. Anyone with this link will navigate</text>
        <text x="242" y="222" fontSize="11.5" fill="#475569">exclusively to your form, preventing any other admin or candidate overlap.</text>

        {/* Public Form Link */}
        <text x="242" y="250" fontSize="11.5" fontWeight="600" fill="#0f172a">Public Form Link:</text>
        <rect x="242" y="260" width="380" height="38" rx="8" fill="#f8fafc" stroke="#e2e8f0" />
        <text x="256" y="283" fontSize="10.5" fill="#334155" fontFamily="monospace">https://makeform.app/form/cmu5ges4a0001exekbpw4d6z</text>

        {/* Copy Link button */}
        <rect x="630" y="260" width="90" height="38" rx="8" fill="#4f46e5" />
        <text x="675" y="283" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#ffffff">Copy Link</text>

        {/* Footer links */}
        <text x="242" y="324" fontSize="11" fontWeight="600" fill="#4f46e5">↗ Open Form in New Tab</text>
        <text x="580" y="324" fontSize="11" fontWeight="500" fill="#334155">View in Admin Dashboard</text>
      </g>
    </svg>
  );
}

export function AdminDashboardSvg() {
  return (
    <svg viewBox="0 0 960 470" className="block h-auto w-full" role="img" aria-label="Submissions & Forms Admin Dashboard">
      <g fontFamily="Inter, system-ui, -apple-system, sans-serif">
        <rect x="0" y="0" width="960" height="470" rx="14" fill="#f8fafc" />
        {/* Header bar */}
        <rect x="0" y="0" width="960" height="46" rx="14" fill="#ffffff" />
        <line x1="0" y1="46" x2="960" y2="46" stroke="#e2e8f0" />
        <text x="36" y="28" fontSize="13" fontWeight="700" fill="#4f46e5">makeForm</text>
        <text x="370" y="28" fontSize="11" fill="#475569">Templates</text>
        <text x="444" y="28" fontSize="11" fontWeight="600" fill="#4f46e5">Dashboard</text>
        <text x="520" y="28" fontSize="11" fill="#475569">Form Builder</text>
        <text x="604" y="28" fontSize="11" fill="#475569">Live Preview</text>
        <circle cx="916" cy="23" r="13" fill="#e2e8f0" />
        <text x="916" y="27" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">M</text>

        {/* Title row */}
        <rect x="36" y="66" width="88" height="20" rx="6" fill="#eef2ff" />
        <text x="80" y="80" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f46e5">Admin Console</text>
        <text x="134" y="80" fontSize="10" fill="#64748b">Live Data</text>
        <text x="36" y="108" fontSize="20" fontWeight="700" fill="#0f172a">Submissions &amp; Forms Dashboard</text>
        <text x="36" y="125" fontSize="11" fill="#64748b">Welcome back, Manas. Manage your forms and inspect incoming submissions.</text>

        <rect x="734" y="88" width="68" height="30" rx="7" fill="#ffffff" stroke="#e2e8f0" />
        <text x="768" y="107" textAnchor="middle" fontSize="10.5" fill="#334155">Refresh</text>
        <rect x="810" y="88" width="114" height="30" rx="7" fill="#4f46e5" />
        <text x="867" y="107" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#ffffff">+ Create New Form</text>

        {/* 4 KPI Cards */}
        {[
          { title: "Total Forms Created", value: "1", sub: "Created in your workspace", color: "#0f172a", bg: "#eef2ff" },
          { title: "Total Submissions", value: "0", sub: "Responses recorded across forms", color: "#4f46e5", bg: "#e0f2fe" },
          { title: "Active Forms", value: "1", sub: "0 draft • 0 closed", color: "#4f46e5", bg: "#eef2ff" },
          { title: "Avg Submissions", value: "0.0", sub: "Average engagement per form", color: "#0f172a", bg: "#f1f5f9" },
        ].map((kpi, i) => (
          <g key={kpi.title} transform={`translate(${36 + i * 224}, 148)`}>
            <rect x="0" y="0" width="212" height="96" rx="12" fill="#ffffff" stroke="#e2e8f0" />
            <text x="16" y="26" fontSize="10.5" fontWeight="600" fill="#0f172a">{kpi.title}</text>
            <rect x="172" y="12" width="26" height="26" rx="7" fill={kpi.bg} />
            <text x="16" y="64" fontSize="24" fontWeight="700" fill={kpi.color}>{kpi.value}</text>
            <text x="16" y="82" fontSize="9.5" fill="#64748b">{kpi.sub}</text>
          </g>
        ))}

        {/* Bottom Left: Search + Form Card */}
        <rect x="36" y="266" width="528" height="44" rx="10" fill="#ffffff" stroke="#e2e8f0" />
        <text x="54" y="292" fontSize="11" fill="#94a3b8">Search forms by title, slug...</text>
        <rect x="448" y="274" width="104" height="28" rx="6" fill="#f8fafc" stroke="#e2e8f0" />
        <text x="500" y="292" textAnchor="middle" fontSize="10.5" fill="#334155">All (1)</text>

        <rect x="36" y="324" width="528" height="122" rx="12" fill="#ffffff" stroke="#e2e8f0" />
        <text x="54" y="352" fontSize="13.5" fontWeight="700" fill="#0f172a">Client Onboarding &amp; Project Scope</text>
        <rect x="282" y="338" width="66" height="18" rx="9" fill="#eef2ff" />
        <text x="315" y="350" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#4f46e5">PUBLISHED</text>
        <text x="54" y="370" fontSize="10" fill="#64748b">Please complete this brief questionnaire to help us customize...</text>
        <text x="524" y="362" textAnchor="end" fontSize="20" fontWeight="700" fill="#4f46e5">0</text>
        <text x="524" y="376" textAnchor="end" fontSize="9" fill="#64748b">submissions</text>
        <rect x="54" y="402" width="112" height="26" rx="6" fill="#eef2ff" stroke="#c7d2fe" />
        <text x="110" y="419" textAnchor="middle" fontSize="10" fontWeight="600" fill="#4f46e5">View Submissions</text>
        <text x="184" y="419" fontSize="10" fill="#475569">Share Link</text>
        <text x="256" y="419" fontSize="10" fill="#475569">Close Submissions</text>
        <text x="524" y="419" textAnchor="end" fontSize="10" fontWeight="500" fill="#334155">Edit Form ›</text>

        {/* Bottom Right: Submission Data Explorer */}
        <rect x="580" y="266" width="344" height="180" rx="12" fill="#ffffff" stroke="#e2e8f0" />
        <text x="600" y="294" fontSize="12.5" fontWeight="700" fill="#0f172a">Submission Data Explorer</text>
        <text x="600" y="310" fontSize="9.5" fill="#64748b">Select any form from the list to view its responses.</text>
        <line x1="580" y1="322" x2="924" y2="322" stroke="#e2e8f0" />
        <rect x="742" y="346" width="5" height="22" rx="2" fill="#cbd5e1" />
        <rect x="752" y="338" width="5" height="30" rx="2" fill="#cbd5e1" />
        <rect x="762" y="352" width="5" height="16" rx="2" fill="#cbd5e1" />
        <text x="752" y="392" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0f172a">No form selected</text>
        <text x="752" y="410" textAnchor="middle" fontSize="9.5" fill="#64748b">Click "View Submissions" on any form to inspect</text>
        <text x="752" y="424" textAnchor="middle" fontSize="9.5" fill="#64748b">submitted values, answers, and timestamps.</text>
      </g>
    </svg>
  );
}
