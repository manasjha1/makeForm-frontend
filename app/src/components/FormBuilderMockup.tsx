export function FormBuilderMockup() {
  return (
    <div className="relative mx-auto mt-12 w-full max-w-6xl overflow-hidden rounded-2xl border border-border/60 shadow-2xl">
      {/* Cloud background image */}
      <img
        src="https://i.pinimg.com/736x/f2/57/74/f257746e99c664ac22c49c311d6f7ae2.jpg"
        alt="Cloud sky background"
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-b from-white/5 via-transparent to-black/10" />

      {/* Centered macOS browser window containing exact Form Builder SVG */}
      <div className="absolute inset-0 flex items-end justify-center px-6 pt-8 sm:px-10 sm:pt-10 lg:px-14 lg:pt-12">
        <div className="w-full overflow-hidden rounded-t-xl border border-b-0 border-black/10 bg-white shadow-[0_24px_60px_-12px_rgba(15,23,42,0.28)] dark:bg-white">
          <svg
            viewBox="0 0 1200 620"
            className="block h-auto w-full"
            role="img"
            aria-label="makeForm Form Builder workspace preview showing Client Onboarding & Project Scope form"
          >
            <defs>
              <clipPath id="fb-window-clip">
                <rect x="0" y="0" width="1200" height="620" />
              </clipPath>
              <filter
                id="fb-card-shadow"
                x="-5%"
                y="-5%"
                width="110%"
                height="120%"
              >
                <feDropShadow
                  dx="0"
                  dy="1"
                  stdDeviation="2"
                  floodColor="#0f172a"
                  floodOpacity="0.06"
                />
              </filter>
            </defs>

            <g
              clipPath="url(#fb-window-clip)"
              fontFamily="Inter, system-ui, -apple-system, sans-serif"
            >
              {/* macOS Browser Title Bar */}
              <rect x="0" y="0" width="1200" height="32" fill="#f8fafc" />
              <line
                x1="0"
                y1="32"
                x2="1200"
                y2="32"
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <circle cx="18" cy="16" r="5" fill="#e2e8f0" />
              <circle cx="34" cy="16" r="5" fill="#e2e8f0" />
              <circle cx="50" cy="16" r="5" fill="#e2e8f0" />
              <text
                x="600"
                y="20"
                textAnchor="middle"
                fontSize="11"
                fill="#64748b"
                fontWeight="500"
              >
                makeform.app / form-builder
              </text>

              {/* App Top Toolbar */}
              <rect x="0" y="32" width="1200" height="44" fill="#ffffff" />
              <line
                x1="0"
                y1="76"
                x2="1200"
                y2="76"
                stroke="#e5e7eb"
                strokeWidth="1"
              />

              {/* Left Toolbar: Canvas pill, Undo, Redo, Refresh */}
              <rect
                x="14"
                y="40"
                width="84"
                height="28"
                rx="6"
                fill="#ffffff"
                stroke="#e5e7eb"
              />
              {/* Mini logo mark */}
              <rect
                x="24"
                y="48"
                width="12"
                height="12"
                rx="3"
                fill="#4f46e5"
              />
              <path
                d="M27 54 L30 51 L33 54"
                stroke="#ffffff"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text
                x="42"
                y="58"
                fontSize="11.5"
                fontWeight="600"
                fill="#111827"
              >
                Canvas
              </text>

              <rect
                x="108"
                y="40"
                width="32"
                height="28"
                rx="6"
                fill="#ffffff"
                stroke="#e5e7eb"
              />
              <path
                d="M128 54 H120 M120 54 L123 51 M120 54 L123 57"
                stroke="#9ca3af"
                strokeWidth="1.3"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <rect
                x="146"
                y="40"
                width="32"
                height="28"
                rx="6"
                fill="#ffffff"
                stroke="#e5e7eb"
              />
              <path
                d="M158 54 H166 M166 54 L163 51 M166 54 L163 57"
                stroke="#9ca3af"
                strokeWidth="1.3"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <rect
                x="184"
                y="40"
                width="32"
                height="28"
                rx="6"
                fill="#ffffff"
                stroke="#e5e7eb"
              />
              <circle
                cx="200"
                cy="54"
                r="5"
                stroke="#4b5563"
                strokeWidth="1.3"
                fill="none"
                strokeDasharray="24 7"
              />

              {/* Center Form Title */}
              <text
                x="560"
                y="58"
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill="#111827"
              >
                Client Onboarding &amp; Project Scope (Business)
              </text>

              {/* Right Toolbar: Grid, Play, Save Draft, Publish & Share */}
              <rect
                x="902"
                y="40"
                width="32"
                height="28"
                rx="6"
                fill="#f9fafb"
                stroke="#e5e7eb"
              />
              <rect
                x="912"
                y="48"
                width="5"
                height="5"
                rx="1"
                stroke="#4b5563"
                strokeWidth="1.1"
                fill="none"
              />
              <rect
                x="919"
                y="48"
                width="5"
                height="5"
                rx="1"
                stroke="#4b5563"
                strokeWidth="1.1"
                fill="none"
              />
              <rect
                x="912"
                y="55"
                width="5"
                height="5"
                rx="1"
                stroke="#4b5563"
                strokeWidth="1.1"
                fill="none"
              />
              <rect
                x="919"
                y="55"
                width="5"
                height="5"
                rx="1"
                stroke="#4b5563"
                strokeWidth="1.1"
                fill="none"
              />

              <rect
                x="940"
                y="40"
                width="32"
                height="28"
                rx="6"
                fill="#ffffff"
                stroke="#e5e7eb"
              />
              <polygon
                points="953,49 953,59 961,54"
                stroke="#374151"
                strokeWidth="1.2"
                fill="none"
                strokeLinejoin="round"
              />

              <rect
                x="978"
                y="40"
                width="88"
                height="28"
                rx="6"
                fill="#ffffff"
                stroke="#e5e7eb"
              />
              <rect
                x="990"
                y="49"
                width="10"
                height="10"
                rx="1.5"
                stroke="#374151"
                strokeWidth="1.2"
                fill="none"
              />
              <text
                x="1006"
                y="58"
                fontSize="11"
                fontWeight="500"
                fill="#111827"
              >
                Save Draft
              </text>

              <rect
                x="1072"
                y="40"
                width="114"
                height="28"
                rx="6"
                fill="#09090b"
              />
              <circle cx="1088" cy="51" r="1.8" fill="#ffffff" />
              <circle cx="1088" cy="57" r="1.8" fill="#ffffff" />
              <circle cx="1083" cy="54" r="1.8" fill="#ffffff" />
              <text
                x="1096"
                y="58"
                fontSize="11"
                fontWeight="500"
                fill="#ffffff"
              >
                Publish &amp; Share
              </text>

              {/* Main 3-Column Workspace Background */}
              <rect x="0" y="76" width="224" height="544" fill="#ffffff" />
              <rect x="224" y="76" width="716" height="544" fill="#f3f4f6" />
              <rect x="940" y="76" width="260" height="544" fill="#ffffff" />
              <line
                x1="224"
                y1="76"
                x2="224"
                y2="620"
                stroke="#e5e7eb"
                strokeWidth="1"
              />
              <line
                x1="940"
                y1="76"
                x2="940"
                y2="620"
                stroke="#e5e7eb"
                strokeWidth="1"
              />

              {/* ================= LEFT SIDEBAR ================= */}
              {/* Tabs: Fields 26 / Layers 11 */}
              <rect
                x="12"
                y="88"
                width="68"
                height="24"
                rx="6"
                fill="#f3f4f6"
              />
              <text
                x="20"
                y="104"
                fontSize="10.5"
                fontWeight="600"
                fill="#111827"
              >
                Fields
              </text>
              <rect
                x="55"
                y="93"
                width="18"
                height="14"
                rx="4"
                fill="#e0e7ff"
              />
              <text
                x="64"
                y="103"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="600"
                fill="#4f46e5"
              >
                26
              </text>

              <text
                x="100"
                y="104"
                fontSize="10.5"
                fontWeight="500"
                fill="#6b7280"
              >
                Layers
              </text>
              <rect
                x="137"
                y="93"
                width="18"
                height="14"
                rx="4"
                fill="#f3f4f6"
              />
              <text
                x="146"
                y="103"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="500"
                fill="#6b7280"
              >
                11
              </text>

              {/* Category Dropdown */}
              <rect
                x="12"
                y="122"
                width="200"
                height="28"
                rx="6"
                fill="#f9fafb"
                stroke="#e5e7eb"
              />
              <text
                x="22"
                y="140"
                fontSize="10.5"
                fill="#374151"
                fontWeight="500"
              >
                All Categories (26)
              </text>
              <path
                d="M196 134 L200 138 L204 134"
                stroke="#6b7280"
                strokeWidth="1.2"
                fill="none"
                strokeLinecap="round"
              />

              {/* Search */}
              <rect
                x="12"
                y="158"
                width="200"
                height="28"
                rx="6"
                fill="#f9fafb"
                stroke="#e5e7eb"
              />
              <circle
                cx="24"
                cy="172"
                r="4"
                stroke="#9ca3af"
                strokeWidth="1.2"
                fill="none"
              />
              <line
                x1="27"
                y1="175"
                x2="30"
                y2="178"
                stroke="#9ca3af"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <text x="36" y="176" fontSize="10" fill="#9ca3af">
                Search 26 elements...
              </text>

              {/* BASIC Group */}
              <rect
                x="12"
                y="198"
                width="194"
                height="226"
                rx="8"
                fill="#ffffff"
                stroke="#e5e7eb"
              />
              <path
                d="M22 212 L25 215 L28 212"
                stroke="#4f46e5"
                strokeWidth="1.3"
                fill="none"
                strokeLinecap="round"
              />
              <text
                x="34"
                y="216"
                fontSize="9.5"
                fontWeight="700"
                fill="#4f46e5"
                letterSpacing="0.04em"
              >
                BASIC
              </text>
              <rect
                x="176"
                y="205"
                width="18"
                height="14"
                rx="4"
                fill="#f3f4f6"
              />
              <text
                x="185"
                y="215"
                textAnchor="middle"
                fontSize="8.5"
                fill="#6b7280"
              >
                6
              </text>

              {[
                { label: "Text", icon: "T", y: 230 },
                { label: "Textarea", icon: "≡", y: 262 },
                { label: "Number", icon: "#", y: 294 },
                { label: "Email", icon: "✉", y: 326 },
                { label: "Phone", icon: "☎", y: 358 },
                { label: "URL", icon: "∞", y: 390 },
              ].map((item) => (
                <g key={item.label}>
                  <rect
                    x="20"
                    y={item.y}
                    width="22"
                    height="22"
                    rx="5"
                    fill="#eef2ff"
                  />
                  <text
                    x="31"
                    y={item.y + 15}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#4f46e5"
                  >
                    {item.icon}
                  </text>
                  <text
                    x="50"
                    y={item.y + 15}
                    fontSize="11"
                    fontWeight="500"
                    fill="#1f2937"
                  >
                    {item.label}
                  </text>
                </g>
              ))}

              {/* CHOICE Group */}
              <rect
                x="12"
                y="434"
                width="194"
                height="186"
                rx="8"
                fill="#ffffff"
                stroke="#e5e7eb"
              />
              <path
                d="M22 448 L25 451 L28 448"
                stroke="#4f46e5"
                strokeWidth="1.3"
                fill="none"
                strokeLinecap="round"
              />
              <text
                x="34"
                y="452"
                fontSize="9.5"
                fontWeight="700"
                fill="#4f46e5"
                letterSpacing="0.04em"
              >
                CHOICE
              </text>
              <rect
                x="176"
                y="441"
                width="18"
                height="14"
                rx="4"
                fill="#f3f4f6"
              />
              <text
                x="185"
                y="451"
                textAnchor="middle"
                fontSize="8.5"
                fill="#6b7280"
              >
                6
              </text>

              {[
                { label: "Select", icon: "⌄", y: 466 },
                { label: "Multi-select", icon: "⋮", y: 498 },
                { label: "Radio", icon: "◉", y: 530 },
                { label: "Checkbox", icon: "☑", y: 562 },
                { label: "Yes/No", icon: "⇄", y: 594 },
              ].map((item) => (
                <g key={item.label}>
                  <rect
                    x="20"
                    y={item.y}
                    width="22"
                    height="22"
                    rx="5"
                    fill="#eef2ff"
                  />
                  <text
                    x="31"
                    y={item.y + 15}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="600"
                    fill="#4f46e5"
                  >
                    {item.icon}
                  </text>
                  <text
                    x="50"
                    y={item.y + 15}
                    fontSize="11"
                    fontWeight="500"
                    fill="#1f2937"
                  >
                    {item.label}
                  </text>
                </g>
              ))}

              {/* Subtle scrollbar track */}
              <rect
                x="213"
                y="200"
                width="5"
                height="220"
                rx="2.5"
                fill="#cbd5e1"
              />

              {/* ================= CENTER CANVAS ================= */}
              {/* Form Header Card */}
              <g filter="url(#fb-card-shadow)">
                <rect
                  x="298"
                  y="96"
                  width="564"
                  height="114"
                  rx="10"
                  fill="#ffffff"
                  stroke="#e5e7eb"
                />
                <path
                  d="M298 106 Q298 96 308 96 H852 Q862 96 862 106 V100 H298 Z"
                  fill="#4f46e5"
                />
                <rect
                  x="298"
                  y="96"
                  width="564"
                  height="4"
                  rx="2"
                  fill="#4f46e5"
                />
              </g>
              <text
                x="322"
                y="128"
                fontSize="9.5"
                fontWeight="600"
                fill="#6b7280"
                letterSpacing="0.06em"
              >
                FORM HEADER 9 INPUT FIELDS · 2 LAYOUT
              </text>
              <path
                d="M834 121 L840 115 L843 118 L837 124 L833 125 Z"
                stroke="#6b7280"
                strokeWidth="1.2"
                fill="none"
              />
              <text
                x="322"
                y="164"
                fontSize="22"
                fontWeight="700"
                fill="#0f172a"
                letterSpacing="-0.02em"
              >
                Client Onboarding &amp; Project Scope
              </text>
              <text x="322" y="188" fontSize="11" fill="#6b7280">
                Please complete this brief questionnaire to help us customize
                your project setup and deliver optimal results.
              </text>

              {/* Card #1: Full Legal Name (SELECTED) */}
              <g filter="url(#fb-card-shadow)">
                <rect
                  x="298"
                  y="226"
                  width="564"
                  height="156"
                  rx="10"
                  fill="#ffffff"
                  stroke="#4f46e5"
                  strokeWidth="1.8"
                />
              </g>
              <text x="316" y="252" fontSize="10" fill="#9ca3af">
                ⋮⋮
              </text>
              <text
                x="332"
                y="252"
                fontSize="10"
                fontWeight="700"
                fill="#4f46e5"
              >
                T TEXT
              </text>
              <text x="376" y="252" fontSize="9.5" fill="#9ca3af">
                #1
              </text>
              {/* Action icons */}
              <text x="772" y="252" fontSize="11" fill="#6b7280">
                ↑
              </text>
              <text x="794" y="252" fontSize="11" fill="#6b7280">
                ↓
              </text>
              <rect
                x="812"
                y="242"
                width="10"
                height="10"
                rx="1.5"
                stroke="#6b7280"
                strokeWidth="1.1"
                fill="none"
              />
              <rect
                x="832"
                y="242"
                width="9"
                height="10"
                rx="1"
                stroke="#6b7280"
                strokeWidth="1.1"
                fill="none"
              />

              <text
                x="322"
                y="282"
                fontSize="12"
                fontWeight="600"
                fill="#111827"
              >
                Full Legal Name <tspan fill="#ef4444">*</tspan>
              </text>
              <text x="322" y="298" fontSize="10.5" fill="#6b7280">
                Enter your primary contact name
              </text>
              <rect
                x="322"
                y="310"
                width="516"
                height="32"
                rx="6"
                fill="#f9fafb"
                stroke="#e5e7eb"
              />
              <text x="334" y="330" fontSize="11" fill="#6b7280">
                e.g. Eleanor Vance
              </text>

              {/* Selected Element badge */}
              <rect
                x="322"
                y="352"
                width="98"
                height="20"
                rx="5"
                fill="#eef2ff"
                stroke="#c7d2fe"
              />
              <circle
                cx="332"
                cy="362"
                r="4"
                stroke="#4f46e5"
                strokeWidth="1.1"
                fill="none"
              />
              <text
                x="340"
                y="366"
                fontSize="9"
                fontWeight="600"
                fill="#4f46e5"
              >
                Selected Element
              </text>

              {/* Card #2: Corporate Email Address */}
              <g filter="url(#fb-card-shadow)">
                <rect
                  x="298"
                  y="398"
                  width="564"
                  height="122"
                  rx="10"
                  fill="#ffffff"
                  stroke="#e5e7eb"
                />
              </g>
              <text x="316" y="424" fontSize="10" fill="#9ca3af">
                ⋮⋮
              </text>
              <text
                x="332"
                y="424"
                fontSize="10"
                fontWeight="700"
                fill="#4b5563"
              >
                ✉ EMAIL
              </text>
              <text x="380" y="424" fontSize="9.5" fill="#9ca3af">
                #2
              </text>
              <text x="772" y="424" fontSize="11" fill="#9ca3af">
                ↑
              </text>
              <text x="794" y="424" fontSize="11" fill="#9ca3af">
                ↓
              </text>
              <rect
                x="812"
                y="414"
                width="10"
                height="10"
                rx="1.5"
                stroke="#9ca3af"
                strokeWidth="1.1"
                fill="none"
              />
              <rect
                x="832"
                y="414"
                width="9"
                height="10"
                rx="1"
                stroke="#9ca3af"
                strokeWidth="1.1"
                fill="none"
              />

              <text
                x="322"
                y="454"
                fontSize="12"
                fontWeight="600"
                fill="#111827"
              >
                Corporate Email Address <tspan fill="#ef4444">*</tspan>
              </text>
              <text x="322" y="470" fontSize="10.5" fill="#6b7280">
                We will send project updates to this address
              </text>
              <rect
                x="322"
                y="482"
                width="516"
                height="30"
                rx="6"
                fill="#f9fafb"
                stroke="#e5e7eb"
              />
              <text x="334" y="501" fontSize="11" fill="#374151">
                eleanor@acme.corp
              </text>

              {/* Card #3: Primary Project Type */}
              <g filter="url(#fb-card-shadow)">
                <rect
                  x="298"
                  y="536"
                  width="564"
                  height="84"
                  rx="10"
                  fill="#ffffff"
                  stroke="#e5e7eb"
                />
              </g>
              <text x="316" y="562" fontSize="10" fill="#9ca3af">
                ⋮⋮
              </text>
              <text
                x="332"
                y="562"
                fontSize="10"
                fontWeight="700"
                fill="#4b5563"
              >
                ⌄ SELECT
              </text>
              <text x="386" y="562" fontSize="9.5" fill="#9ca3af">
                #3
              </text>
              <text
                x="322"
                y="592"
                fontSize="12"
                fontWeight="600"
                fill="#111827"
              >
                Primary Project Type <tspan fill="#ef4444">*</tspan>
              </text>
              <text x="322" y="608" fontSize="10.5" fill="#6b7280">
                Choose the option that best fits your immediate needs
              </text>

              {/* ================= RIGHT INSPECTOR ================= */}
              <rect
                x="954"
                y="90"
                width="28"
                height="28"
                rx="6"
                fill="#eef2ff"
              />
              <text
                x="968"
                y="109"
                textAnchor="middle"
                fontSize="13"
                fontWeight="600"
                fill="#4f46e5"
              >
                T
              </text>
              <text
                x="990"
                y="97"
                fontSize="8.5"
                fontWeight="600"
                fill="#9ca3af"
                letterSpacing="0.04em"
              >
                BASIC • TEXT
              </text>
              <text
                x="990"
                y="110"
                fontSize="11.5"
                fontWeight="600"
                fill="#111827"
              >
                Full Legal Name
              </text>
              <text x="990" y="121" fontSize="8.5" fill="#9ca3af">
                ID: cmxt5wcnd0007exjogfk3nrmi
              </text>

              {/* Tabs: General / Rules / Logic */}
              <rect
                x="954"
                y="136"
                width="232"
                height="28"
                rx="6"
                fill="#f3f4f6"
              />
              <rect
                x="957"
                y="139"
                width="70"
                height="22"
                rx="5"
                fill="#ffffff"
              />
              <text
                x="992"
                y="154"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                fill="#111827"
              >
                General
              </text>
              <text
                x="1068"
                y="154"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="500"
                fill="#6b7280"
              >
                Rules
              </text>
              <text
                x="1142"
                y="154"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="500"
                fill="#6b7280"
              >
                Logic
              </text>

              {/* Field Label */}
              <text
                x="954"
                y="188"
                fontSize="10.5"
                fontWeight="600"
                fill="#111827"
              >
                Field Label <tspan fill="#ef4444">*</tspan>
              </text>
              <rect
                x="954"
                y="196"
                width="232"
                height="28"
                rx="6"
                fill="#f9fafb"
                stroke="#e5e7eb"
              />
              <text x="964" y="214" fontSize="10.5" fill="#111827">
                Full Legal Name
              </text>

              {/* Placeholder Text */}
              <text
                x="954"
                y="246"
                fontSize="10.5"
                fontWeight="600"
                fill="#111827"
              >
                Placeholder Text
              </text>
              <rect
                x="954"
                y="254"
                width="232"
                height="28"
                rx="6"
                fill="#f9fafb"
                stroke="#e5e7eb"
              />
              <text x="964" y="272" fontSize="10.5" fill="#374151">
                e.g. Eleanor Vance
              </text>

              {/* Help Text / Description */}
              <text
                x="954"
                y="304"
                fontSize="10.5"
                fontWeight="600"
                fill="#111827"
              >
                Help Text / Description
              </text>
              <rect
                x="954"
                y="312"
                width="232"
                height="44"
                rx="6"
                fill="#f9fafb"
                stroke="#e5e7eb"
              />
              <text x="964" y="330" fontSize="10" fill="#374151">
                Enter your primary contact name
              </text>

              {/* Default Value */}
              <text
                x="954"
                y="378"
                fontSize="10.5"
                fontWeight="600"
                fill="#111827"
              >
                Default Value
              </text>
              <rect
                x="954"
                y="386"
                width="232"
                height="28"
                rx="6"
                fill="#f9fafb"
                stroke="#e5e7eb"
              />
              <text x="964" y="404" fontSize="10.5" fill="#9ca3af">
                Pre-filled value
              </text>

              {/* Required Field Toggle */}
              <line
                x1="954"
                y1="432"
                x2="1186"
                y2="432"
                stroke="#e5e7eb"
                strokeWidth="1"
              />
              <text
                x="954"
                y="454"
                fontSize="10.5"
                fontWeight="600"
                fill="#111827"
              >
                Required Field
              </text>
              <text x="954" y="468" fontSize="9.5" fill="#6b7280">
                Prevents form submission if empty
              </text>
              <rect
                x="1150"
                y="446"
                width="32"
                height="18"
                rx="9"
                fill="#4f46e5"
              />
              <circle cx="1173" cy="455" r="7" fill="#ffffff" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
