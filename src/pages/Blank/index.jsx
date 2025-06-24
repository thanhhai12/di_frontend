import { Button } from "primereact/button";

function BlankPage() {
  return (
    <div className="flex p-4 h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 h-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full items-center p-4">
          {/* Text Content - Left Column */}
          <div className="flex flex-col justify-center space-y-6">
            <h1 className="text-5xl font-bold text-gray-900 dark:text-white">
              404: Pipeline Broken
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Oops! Looks like our data pipeline hit a snag. The page you're looking for might have been moved, deleted, or temporarily disconnected.
            </p>

            <div className="w-fit">
              <Button
                label="Return Home"
                icon="pi pi-home"
                className="p-button-primary p-button-rounded transition-all duration-200 hover:scale-105"
                onClick={() => (window.location.href = "/")}
              />
            </div>

          </div>

          {/* Creative Pipeline Illustration - Right Column */}
          <div className="flex justify-center md:justify-end">
            <div className="w-full max-w-lg">
              <svg viewBox="0 0 400 320" className="w-full h-full drop-shadow-lg">
                <defs>
                  {/* Gradient definitions */}
                  <linearGradient id="pipeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6B7280" />
                    <stop offset="100%" stopColor="#4B5563" />
                  </linearGradient>
                  <linearGradient id="dataGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="50%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#1D4ED8" />
                  </linearGradient>
                  <linearGradient id="sparkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FCD34D" />
                    <stop offset="100%" stopColor="#F59E0B" />
                  </linearGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Main Pipeline System */}
                <g transform="translate(20, 60)">
                  {/* Left Pipeline Section */}
                  <g>
                    {/* Main pipe */}
                    <rect x="0" y="40" width="120" height="24" rx="12" fill="url(#pipeGradient)" />
                    {/* Pipe joints */}
                    <circle cx="15" cy="52" r="18" fill="#374151" stroke="#6B7280" strokeWidth="2" />
                    <circle cx="105" cy="52" r="12" fill="#4B5563" />

                    {/* Data flow indicators inside pipe */}
                    <g className="animate-pulse">
                      <circle cx="30" cy="52" r="4" fill="url(#dataGradient)" opacity="0.8" />
                      <circle cx="50" cy="52" r="4" fill="url(#dataGradient)" opacity="0.6" />
                      <circle cx="70" cy="52" r="4" fill="url(#dataGradient)" opacity="0.4" />
                      <circle cx="90" cy="52" r="4" fill="url(#dataGradient)" opacity="0.2" />
                    </g>
                  </g>

                  {/* Break/Explosion Area */}
                  <g transform="translate(120, 30)">
                    {/* Jagged break */}
                    <path
                      d="M 0,22 L 8,15 L 15,25 L 22,12 L 30,20 L 38,8 L 45,18 L 50,22 L 50,46 L 45,50 L 38,42 L 30,55 L 22,45 L 15,52 L 8,42 L 0,46 Z"
                      fill="#EF4444"
                      stroke="#DC2626"
                      strokeWidth="2"
                      filter="url(#glow)"
                    />

                    {/* Sparks and electrical effects */}
                    <g className="animate-bounce">
                      <path
                        d="M 10,20 L 15,10 L 12,15 L 18,8 L 13,12 L 20,5"
                        stroke="url(#sparkGradient)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        fill="none"
                      />
                      <path
                        d="M 35,15 L 40,5 L 37,10 L 43,3 L 38,7 L 45,0"
                        stroke="url(#sparkGradient)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        fill="none"
                      />
                    </g>

                    {/* Spilling data particles */}
                    <g className="animate-pulse">
                      <circle cx="25" cy="75" r="6" fill="url(#dataGradient)" opacity="0.9" />
                      <circle cx="45" cy="85" r="8" fill="url(#dataGradient)" opacity="0.7" />
                      <circle cx="15" cy="90" r="5" fill="url(#dataGradient)" opacity="0.5" />
                      <circle cx="35" cy="95" r="7" fill="url(#dataGradient)" opacity="0.6" />
                      <circle cx="55" cy="100" r="4" fill="url(#dataGradient)" opacity="0.4" />
                    </g>

                    {/* Data stream effect */}
                    <g className="animate-bounce" style={{ animationDelay: "0.2s" }}>
                      <circle cx="10" cy="105" r="3" fill="url(#dataGradient)" opacity="0.8" />
                      <circle cx="20" cy="110" r="3" fill="url(#dataGradient)" opacity="0.6" />
                      <circle cx="30" cy="115" r="3" fill="url(#dataGradient)" opacity="0.4" />
                      <circle cx="40" cy="120" r="3" fill="url(#dataGradient)" opacity="0.2" />
                    </g>
                  </g>

                  {/* Right Pipeline Section (disconnected) */}
                  <g transform="translate(220, 0)">
                    {/* Main pipe */}
                    <rect x="0" y="40" width="120" height="24" rx="12" fill="url(#pipeGradient)" opacity="0.7" />
                    {/* Pipe joints */}
                    <circle cx="15" cy="52" r="12" fill="#6B7280" opacity="0.7" />
                    <circle cx="105" cy="52" r="18" fill="#374151" stroke="#6B7280" strokeWidth="2" opacity="0.7" />

                    {/* Empty pipe indication */}
                    <text x="60" y="58" textAnchor="middle" fill="#9CA3AF" fontSize="12" fontFamily="monospace">
                      EMPTY
                    </text>
                  </g>

                  {/* Warning Sign */}
                  <g transform="translate(160, 10)">
                    {/* Warning triangle */}
                    <path d="M 20,5 L 35,30 L 5,30 Z" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2" />
                    {/* Exclamation mark */}
                    <circle cx="20" cy="22" r="2" fill="#F59E0B" />
                    <rect x="18" y="12" width="4" height="8" rx="2" fill="#F59E0B" />
                  </g>

                  {/* Error Code Display */}
                  <g transform="translate(150, 140)">
                    <rect x="0" y="0" width="80" height="40" rx="8" fill="#1F2937" stroke="#374151" strokeWidth="2" />
                    <text
                      x="40"
                      y="20"
                      textAnchor="middle"
                      fill="#EF4444"
                      fontSize="14"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      404
                    </text>
                    <text x="40" y="35" textAnchor="middle" fill="#60A5FA" fontSize="10" fontFamily="monospace">
                      ERROR
                    </text>
                    {/* Blinking cursor */}
                    <rect x="65" y="30" width="2" height="8" fill="#60A5FA" className="animate-pulse" />
                  </g>

                  {/* Floating data symbols */}
                  <g className="animate-bounce" style={{ animationDelay: "0.5s" }}>
                    <text x="80" y="150" fill="#6B7280" fontSize="16" fontFamily="monospace" opacity="0.5">
                      010101
                    </text>
                    <text x="280" y="170" fill="#6B7280" fontSize="16" fontFamily="monospace" opacity="0.3">
                      110010
                    </text>
                    <text x="50" y="180" fill="#6B7280" fontSize="16" fontFamily="monospace" opacity="0.4">
                      101110
                    </text>
                  </g>
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BlankPage;
