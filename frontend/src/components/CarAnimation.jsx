import { useState } from "react";
import { Sun, Moon } from "lucide-react";

const WHEEL_POSITIONS = [145, 315];
const ROAD_MARKS = [0, 120, 240, 360, 480, 600, 720, 840, 960];

export default function CarAnimation() {
  const [timeOfDay, setTimeOfDay] = useState("day");
  const [speed, setSpeed] = useState(45);
  const [isBraking, setIsBraking] = useState(false);

  const isDay = timeOfDay === "day";
  const currentSpeed = isBraking ? 0 : speed;
  const playState = currentSpeed === 0 ? "paused" : "running";

  const roadDuration = currentSpeed > 0 ? `${Math.max(0.22, 18 / currentSpeed)}s` : "0s";
  const wheelDuration = currentSpeed > 0 ? `${Math.max(0.18, 16 / currentSpeed)}s` : "0s";
  const cityDuration = currentSpeed > 0 ? `${Math.max(5, 480 / currentSpeed)}s` : "0s";
  const treeDuration = currentSpeed > 0 ? `${Math.max(1.8, 180 / currentSpeed)}s` : "0s";

  const sky = isDay ? "#F7F5F0" : "#263746";
  const road = isDay ? "#617181" : "#263746";
  const roadEdge = isDay ? "#263746" : "#617181";
  const buildingA = isDay ? "#617181" : "#617181";
  const buildingB = isDay ? "#263746" : "#1f2d3a";
  const mark = "#F7F5F0";
  const carMain = "#2F8F68";
  const carDark = "#263746";
  const treeLeaf = "#2F8F68";
  const treeLeafAlt = "#617181";

  return (
    <div className="relative w-full h-[420px] bg-[#F7F5F0] overflow-hidden rounded-xl border border-[#263746]/14">
      <div className="absolute bottom-4 left-4 z-20 flex items-center gap-3 bg-[#F7F5F0]/95 px-3.5 py-2 rounded-lg border border-[#263746]/14 text-[#263746] text-xs">
        <span className="font-medium text-[#617181]">Gas</span>
        <input
          type="range"
          min="0"
          max="100"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-24 cursor-pointer accent-[#2F8F68]"
          aria-label="Kecepatan"
        />
        <span className="w-14 font-semibold text-[#2F8F68]">{currentSpeed} km/j</span>
        <button
          type="button"
          onMouseDown={() => setIsBraking(true)}
          onMouseUp={() => setIsBraking(false)}
          onMouseLeave={() => setIsBraking(false)}
          onTouchStart={() => setIsBraking(true)}
          onTouchEnd={() => setIsBraking(false)}
          className={`px-2.5 py-1 rounded font-semibold transition-colors duration-150 ${isBraking ? "bg-[#263746] text-[#F7F5F0]" : "bg-[#F7F5F0] text-[#263746] border border-[#263746]/14 hover:bg-[#263746]/5"}`}
        >
          {isBraking ? "Rem" : "Tahan rem"}
        </button>
      </div>

      <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1 bg-[#F7F5F0]/95 p-1 rounded-lg border border-[#263746]/14">
        <button
          type="button"
          onClick={() => setTimeOfDay("day")}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors duration-150 ${isDay ? "bg-[#2F8F68] text-[#F7F5F0]" : "text-[#617181] hover:text-[#263746]"}`}
        >
          <Sun className="w-3.5 h-3.5" />
          Siang
        </button>
        <button
          type="button"
          onClick={() => setTimeOfDay("night")}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors duration-150 ${!isDay ? "bg-[#2F8F68] text-[#F7F5F0]" : "text-[#617181] hover:text-[#263746]"}`}
        >
          <Moon className="w-3.5 h-3.5" />
          Malam
        </button>
      </div>

      <svg className="w-full h-full" viewBox="0 0 800 420" preserveAspectRatio="xMidYMax slice" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="800" height="330" fill={sky} />
        {isDay && <rect x="0" y="250" width="800" height="80" fill="#263746" opacity="0.04" />}

        {!isDay && (
          <g opacity="0.55" fill="#F7F5F0">
            <circle cx="110" cy="60" r="1.5" />
            <circle cx="230" cy="95" r="1.2" />
            <circle cx="340" cy="48" r="1.8" />
            <circle cx="460" cy="82" r="1.2" />
            <circle cx="520" cy="40" r="1.5" />
            <circle cx="720" cy="70" r="1.6" />
          </g>
        )}

        {isDay && (
          <g opacity="0.35" fill="#617181">
            <g transform="translate(140, 82)">
              <ellipse cx="0" cy="0" rx="38" ry="14" />
              <ellipse cx="-18" cy="4" rx="22" ry="10" />
              <ellipse cx="22" cy="5" rx="24" ry="10" />
            </g>
            <g transform="translate(450, 68)">
              <ellipse cx="0" cy="0" rx="44" ry="15" />
              <ellipse cx="-22" cy="5" rx="24" ry="11" />
              <ellipse cx="25" cy="6" rx="26" ry="11" />
            </g>
          </g>
        )}

        <g onClick={() => setTimeOfDay((p) => (p === "day" ? "night" : "day"))} className="cursor-pointer">
          <circle cx="645" cy="98" r="48" fill="transparent" />
          {isDay ? (
            <>
              <circle cx="645" cy="98" r="28" fill="#2F8F68" opacity="0.18" />
              <circle cx="645" cy="98" r="20" fill="#2F8F68" opacity="0.35" />
              <circle cx="645" cy="98" r="14" fill="#F7F5F0" stroke="#2F8F68" strokeWidth="2" />
            </>
          ) : (
            <>
              <circle cx="645" cy="98" r="28" fill="#F7F5F0" opacity="0.08" />
              <path d="M656 72 A 28 28 0 1 0 672 118 A 23 23 0 1 1 656 72 Z" fill="#F7F5F0" opacity="0.9" />
            </>
          )}
        </g>

        <g style={{ animation: `scrollCityX ${cityDuration} linear infinite`, animationPlayState: playState }} opacity={isDay ? "0.45" : "0.35"}>
          {[0, 400, 800].map((offset) => (
            <g key={offset} transform={`translate(${offset}, 0)`}>
              <rect x="20" y="175" width="56" height="155" fill={buildingA} rx="2" />
              <rect x="92" y="128" width="70" height="202" fill={buildingB} rx="2" />
              <rect x="178" y="195" width="46" height="135" fill={buildingA} rx="2" />
              <rect x="240" y="146" width="78" height="184" fill={buildingB} rx="2" />
              <rect x="334" y="185" width="50" height="145" fill={buildingA} rx="2" />
              {!isDay && (
                <g fill="#F7F5F0" opacity="0.35">
                  <rect x="104" y="148" width="8" height="10" rx="1" />
                  <rect x="122" y="148" width="8" height="10" rx="1" />
                  <rect x="140" y="172" width="8" height="10" rx="1" />
                  <rect x="256" y="166" width="9" height="10" rx="1" />
                  <rect x="278" y="166" width="9" height="10" rx="1" />
                </g>
              )}
            </g>
          ))}
        </g>

        <g style={{ animation: `scrollTreeX ${treeDuration} linear infinite`, animationPlayState: playState }}>
          {[0, 300, 600, 900].map((offset) => (
            <g key={offset} transform={`translate(${offset}, 0)`}>
              <rect x="65" y="210" width="5" height="114" fill="#617181" />
              <rect x="65" y="210" width="22" height="4" fill="#617181" />
              <circle cx="85" cy="214" r="3.5" fill={isDay ? "#F7F5F0" : "#F7F5F0"} opacity={isDay ? 0.9 : 0.7} />
              <rect x="165" y="286" width="8" height="38" fill="#617181" />
              <circle cx="169" cy="272" r="23" fill={treeLeaf} opacity={isDay ? 0.75 : 0.35} />
              <circle cx="182" cy="280" r="17" fill={treeLeafAlt} opacity={isDay ? 0.65 : 0.35} />
              <rect x="248" y="250" width="5" height="74" fill="#617181" />
              <rect x="234" y="226" width="33" height="33" rx="6" fill="#2F8F68" opacity="0.9" />
              <text x="250.5" y="251" textAnchor="middle" fill="#F7F5F0" fontSize="21" fontWeight="800">P</text>
            </g>
          ))}
        </g>

        <rect x="0" y="324" width="800" height="6" fill={roadEdge} opacity="0.5" />
        <rect x="0" y="330" width="800" height="90" fill={road} />

        <g style={{ animation: `scrollRoadX ${roadDuration} linear infinite`, animationPlayState: playState }}>
          {ROAD_MARKS.map((x) => (
            <rect key={x} x={x} y="372" width="62" height="6" rx="3" fill={mark} opacity="0.75" />
          ))}
        </g>

        <g transform="translate(115, 0)">
          <ellipse cx="230" cy="332" rx="145" ry="7" fill="#263746" opacity={isDay ? "0.18" : "0.35"} />
          <ellipse cx="145" cy="331" rx="32" ry="4" fill="#263746" opacity="0.35" />
          <ellipse cx="315" cy="331" rx="32" ry="4" fill="#263746" opacity="0.35" />

          <g style={{ animation: currentSpeed > 0 ? "chassisSuspension 0.45s ease-in-out infinite" : "none" }}>
            <polygon points="382,268 590,234 590,326 382,286" fill="#F7F5F0" opacity={isBraking ? "0.25" : isDay ? "0.08" : "0.18"} />
            <path d="M88 242 L106 239 L106 245 L88 245 Z" fill={carDark} />
            <path d="M84 282 C84 264, 90 250, 102 246 L134 240 C156 218, 186 206, 224 206 C258 206, 286 216, 308 238 L356 248 C374 252, 386 262, 388 278 L388 296 C388 302, 382 306, 374 306 L347 306 A32 32 0 0 0 283 306 L177 306 A32 32 0 0 0 113 306 L94 306 C86 306, 84 298, 84 282 Z" fill={carMain} />
            <path d="M178 298 L282 298 L282 305 L178 305 Z" fill={carDark} />
            <path d="M86 296 L112 296 L112 305 L92 305 Z" fill={carDark} />
            <path d="M148 238 C166 221, 190 213, 222 213 C250 213, 274 221, 294 238 L148 238 Z" fill={carDark} opacity="0.9" />
            <polygon points="184,216 202,216 182,238 164,238" fill="#F7F5F0" opacity="0.18" />
            <polygon points="246,216 262,216 246,238 230,238" fill="#F7F5F0" opacity="0.12" />
            <rect x="219" y="213" width="6" height="25" fill={carDark} />
            <line x1="158" y1="242" x2="158" y2="294" stroke={carDark} strokeWidth="1.4" opacity="0.35" />
            <line x1="222" y1="240" x2="222" y2="296" stroke={carDark} strokeWidth="1.6" opacity="0.45" />
            <line x1="286" y1="242" x2="286" y2="294" stroke={carDark} strokeWidth="1.4" opacity="0.35" />
            <rect x="195" y="252" width="16" height="3.2" rx="1.6" fill={carDark} opacity="0.5" />
            <rect x="259" y="252" width="16" height="3.2" rx="1.6" fill={carDark} opacity="0.5" />
            <path d="M286 239 L298 239 C302 239, 303 243, 300 246 L288 246 Z" fill={carDark} />
            <path d="M98 260 L376 262" stroke="#F7F5F0" strokeWidth="1.2" opacity="0.25" />
            <path d="M362 258 L385 262 C387 268, 386 273, 382 275 L358 268 Z" fill="#F7F5F0" opacity="0.9" />
            <path d="M84 256 L104 256 L102 266 L84 265 Z" fill={isBraking ? "#263746" : "#F7F5F0"} opacity="0.9" />
          </g>

          {WHEEL_POSITIONS.map((wheelX) => (
            <g key={wheelX} transform={`translate(${wheelX}, 302)`}>
              <circle cx="0" cy="0" r="28" fill={carDark} />
              <circle cx="0" cy="0" r="19" fill="#617181" />
              <circle cx="0" cy="0" r="16" fill={carDark} />
              <path d="M10 -8 A12 12 0 0 1 10 8 L7 6 A8 8 0 0 0 7 -6 Z" fill={carMain} />
              <g style={{ transformOrigin: "0px 0px", animation: `spinTire ${wheelDuration} linear infinite`, animationPlayState: playState }}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <line key={deg} x1="0" y1="0" x2="0" y2="-15" stroke="#F7F5F0" strokeWidth="2.8" strokeLinecap="round" transform={`rotate(${deg})`} />
                ))}
                <circle cx="0" cy="0" r="4.5" fill={carMain} />
              </g>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
