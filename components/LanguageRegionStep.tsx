"use client";

import { LANGUAGES, REGIONS } from "@/lib/constants";

interface Props {
  language: string;
  region: string;
  onLanguageChange: (v: string) => void;
  onRegionChange: (v: string) => void;
}

export default function LanguageRegionStep({ language, region, onLanguageChange, onRegionChange }: Props) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Step 1: Your Details</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Language</label>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">-- Select your language --</option>
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Your Region</label>
          <select
            value={region}
            onChange={(e) => onRegionChange(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">-- Select your region --</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>
      {(!language || !region) && (
        <p className="mt-3 text-sm text-blue-600 bg-blue-50 p-3 rounded-lg">
          Please select your language and region above to see available mentors.
        </p>
      )}
    </div>
  );
}
