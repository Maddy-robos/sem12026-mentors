"use client";

import { useEffect, useState } from "react";
import { getAvailableMentors } from "@/lib/mentors";
import type { MentorWithSlots } from "@/lib/mentors";
import MentorCard from "./MentorCard";

interface Props {
  language: string;
  region: string;
  selectedMentor: string;
  onSelect: (name: string) => void;
}

export default function MentorSelectStep({ language, region, selectedMentor, onSelect }: Props) {
  const [mentors, setMentors] = useState<MentorWithSlots[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!language || !region) return;

    setLoading(true);
    const available = getAvailableMentors(language, region);

    fetch("/api/mentors")
      .then((r) => r.json())
      .then((counts: Record<string, number>) => {
        const withSlots: MentorWithSlots[] = available.map((m) => {
          const current = counts[m.name] || 0;
          return {
            ...m,
            current,
            remaining: m.maxCapacity - current,
          };
        });
        setMentors(withSlots);
        setLoading(false);
      });
  }, [language, region]);

  if (loading) {
    return <p className="text-sm text-gray-500">Loading mentors...</p>;
  }

  if (mentors.length === 0) {
    return (
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
        No mentors available for this language + region combination. Please contact the organizers.
      </div>
    );
  }

  const allFull = mentors.every((m) => m.remaining <= 0);

  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Step 2: Choose Your Mentor</h2>
      <div className="space-y-3">
        {mentors.map((m) => (
          <MentorCard
            key={m.name}
            name={m.name}
            schedule={m.schedule}
            tag={m.tag}
            current={m.current}
            maxCapacity={m.maxCapacity}
            remaining={m.remaining}
            selected={selectedMentor === m.name}
            disabled={m.remaining <= 0}
            onSelect={() => onSelect(m.name)}
          />
        ))}
      </div>
      {allFull && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          All mentors for your language + region are full. Please contact the organizers.
        </div>
      )}
    </div>
  );
}
