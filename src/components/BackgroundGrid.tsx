import React from 'react';
import { GENERATED_ASSETS } from '../data/mockData';

interface BackgroundGridProps {
  showHeroMosaic?: boolean;
}

const PERSPECTIVE_DISCOVER_CARDS = [
  { title: 'Blox Fruits', thumb: GENERATED_ASSETS.bloxFruits, players: '412K Playing' },
  { title: '+1 Bow Forge', thumb: GENERATED_ASSETS.bowForge, players: '48K Playing' },
  { title: 'Expedition Antarctica', thumb: GENERATED_ASSETS.antarctica, players: '29K Playing' },
  { title: 'Throw Food For Animals', thumb: GENERATED_ASSETS.throwFood, players: '19K Playing' },
  { title: 'Ant Evolution', thumb: GENERATED_ASSETS.antEvolution, players: '34K Playing' },
  { title: 'Expedition Antarctica', thumb: GENERATED_ASSETS.antarctica, players: '29K Playing' },
  { title: 'Ant Evolution', thumb: GENERATED_ASSETS.antEvolution, players: '34K Playing' },
  { title: '+1 Bow Forge', thumb: GENERATED_ASSETS.bowForge, players: '48K Playing' },
  { title: 'Blox Fruits', thumb: GENERATED_ASSETS.bloxFruits, players: '412K Playing' },
  { title: 'Throw Food For Animals', thumb: GENERATED_ASSETS.throwFood, players: '19K Playing' },
  { title: 'Throw Food For Animals', thumb: GENERATED_ASSETS.throwFood, players: '19K Playing' },
  { title: 'Blox Fruits', thumb: GENERATED_ASSETS.bloxFruits, players: '412K Playing' },
  { title: '+1 Bow Forge', thumb: GENERATED_ASSETS.bowForge, players: '48K Playing' },
  { title: 'Ant Evolution', thumb: GENERATED_ASSETS.antEvolution, players: '34K Playing' },
  { title: 'Expedition Antarctica', thumb: GENERATED_ASSETS.antarctica, players: '29K Playing' },
];

export function BackgroundGrid({ showHeroMosaic = false }: BackgroundGridProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#090C14]" aria-hidden="true">
      {/* Crisp top radial royal blue glow */}
      <div
        className="absolute -top-40 left-1/2 h-[500px] w-[1100px] -translate-x-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(67, 97, 238, 0.25) 0%, rgba(59, 130, 246, 0.08) 45%, rgba(9, 12, 20, 0) 75%)',
        }}
      />

      {/* Tilted/angled perspective wall of Roblox game-discover cards behind hero */}
      {showHeroMosaic ? (
        <div className="absolute top-0 left-0 right-0 h-[540px] overflow-hidden">
          <div
            className="mx-auto grid max-w-[1600px] grid-cols-3 gap-3.5 px-4 pt-2 opacity-[0.26] sm:grid-cols-5"
            style={{
              transform: 'perspective(960px) rotateX(20deg) rotateZ(-5deg) scale(1.16) translateY(-28px)',
              transformOrigin: 'center top',
            }}
          >
            {PERSPECTIVE_DISCOVER_CARDS.map((card, idx) => (
              <div
                key={`${card.title}-${idx}`}
                className="overflow-hidden rounded-xl border border-[#2A3759] bg-[#131826] shadow-lg"
              >
                <div className="aspect-video w-full overflow-hidden bg-[#0B101D]">
                  <img
                    src={card.thumb}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="px-2.5 py-1.5">
                  <div className="truncate text-[11px] font-bold text-[#E2E8F0]">
                    {card.title}
                  </div>
                  <div className="text-[9px] font-medium text-[#60A5FA]">
                    {card.players}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Crisp solid #090C14 radial dark fade so hero headline stays 100% readable */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 68% 62% at 50% 38%, rgba(9, 12, 20, 0.72) 0%, rgba(9, 12, 20, 0.92) 60%, #090C14 92%)',
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-32"
            style={{
              background: 'linear-gradient(to top, #090C14 15%, transparent 100%)',
            }}
          />
        </div>
      ) : (
        <>
          {/* Subtle hairline coordinate grid on secondary pages */}
          <div
            className="absolute inset-0 opacity-[0.18]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #1B2338 1px, transparent 1px), linear-gradient(to bottom, #1B2338 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />
          {/* Faint vector code-symbol pattern */}
          <svg
            className="absolute inset-0 h-full w-full opacity-[0.06]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="hax-code-symbols"
                width="320"
                height="320"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M36 44 L22 56 L36 68 M66 44 L80 56 L66 68 M55 39 L47 73"
                  stroke="#60A5FA"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <path
                  d="M210 38 C202 38 202 48 196 52 C202 56 202 66 210 66 M236 38 C244 38 244 48 250 52 C244 56 244 66 236 66"
                  stroke="#60A5FA"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <rect
                  x="120"
                  y="148"
                  width="44"
                  height="34"
                  rx="6"
                  stroke="#60A5FA"
                  strokeWidth="2"
                  fill="none"
                />
                <path
                  d="M132 160 L140 166 L132 172 M145 172 L154 172"
                  stroke="#60A5FA"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <path
                  d="M266 198 L286 187 L306 198 L306 220 L286 231 L266 220 Z M266 198 L286 209 L306 198 M286 209 L286 231"
                  stroke="#60A5FA"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  fill="none"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hax-code-symbols)" />
          </svg>
        </>
      )}

      {/* Bottom fade so footer remains grounded */}
      <div
        className="absolute inset-x-0 bottom-0 h-40"
        style={{
          background: 'linear-gradient(to top, #090C14 25%, transparent 100%)',
        }}
      />
    </div>
  );
}
