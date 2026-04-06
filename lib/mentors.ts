import { MAX_CAPACITY, type Language, type Region } from "./constants";

export interface Mentor {
  name: string;
  languages: Language[];
  regions: Region[];
  scheduleByRegion: Record<string, string>;
  maxCapacity: number;
  tag?: string;
}

export interface MentorWithSlots extends Mentor {
  schedule: string;
  current: number;
  remaining: number;
}

export const MENTORS: Mentor[] = [
  {
    name: "Ketevan",
    languages: ["English"],
    regions: ["India", "USA/Canada"],
    scheduleByRegion: {
      India: "Fri 7:00 PM IST",
      "USA/Canada": "Fri 9:30 AM EST / 6:30 AM PST (Fri 7:00 PM IST)",
    },
    maxCapacity: MAX_CAPACITY,
  },
  {
    name: "Puja S Raj",
    languages: ["English"],
    regions: ["India"],
    scheduleByRegion: {
      India: "Wed 8:00 PM IST",
    },
    maxCapacity: MAX_CAPACITY,
  },
  {
    name: "Prabhav",
    languages: ["English"],
    regions: ["India", "UK/Europe/Africa", "Australia/NZ"],
    scheduleByRegion: {
      India: "Sat 4:00 PM IST",
      "UK/Europe/Africa": "Sat 11:30 AM BST (Sat 4:00 PM IST)",
      "Australia/NZ": "Sat 8:30 PM AEST (Sat 4:00 PM IST)",
    },
    maxCapacity: 20,
  },
  {
    name: "Prabhav (Hindi+Gujarati)",
    languages: ["Hindi+Gujarati"],
    regions: ["India"],
    scheduleByRegion: {
      India: "Thu 9:30 PM IST",
    },
    maxCapacity: 20,
  },
  {
    name: "Ishvin",
    languages: ["English"],
    regions: ["India", "UK/Europe/Africa"],
    scheduleByRegion: {
      India: "Wed 8:00 PM IST",
      "UK/Europe/Africa": "Wed 3:30 PM BST (Wed 8:00 PM IST)",
    },
    maxCapacity: MAX_CAPACITY,
  },
  {
    name: "Madhavan",
    languages: ["English"],
    regions: ["India", "USA/Canada"],
    scheduleByRegion: {
      India: "Thu 5:00 AM IST",
      "USA/Canada": "Wed 7:30 PM EST / 4:30 PM PST (Thu 5:00 AM IST)",
    },
    maxCapacity: MAX_CAPACITY,
    tag: "Brahma Muhurtha",
  },
  {
    name: "Kishore",
    languages: ["Hindi"],
    regions: ["India", "USA/Canada", "UK/Europe/Africa", "Australia/NZ"],
    scheduleByRegion: {
      India: "Thu 5:00 AM IST",
      "USA/Canada": "Wed 7:30 PM EST / 4:30 PM PST (Thu 5:00 AM IST)",
      "UK/Europe/Africa": "Thu 12:30 AM BST (Thu 5:00 AM IST)",
      "Australia/NZ": "Thu 9:30 AM AEST (Thu 5:00 AM IST)",
    },
    maxCapacity: MAX_CAPACITY,
    tag: "Brahma Muhurtha",
  },
  {
    name: "Chinmay",
    languages: ["Hindi+Marathi"],
    regions: ["India", "USA/Canada"],
    scheduleByRegion: {
      India: "Thu 8:30 PM IST",
      "USA/Canada": "Thu 11:00 AM EST / 8:00 AM PST (Thu 8:30 PM IST)",
      "UK/Europe/Africa": "Thu 4:00 PM BST (Thu 8:30 PM IST)",
      "Australia/NZ": "Fri 1:00 AM AEST (Thu 8:30 PM IST)",
    },
    maxCapacity: MAX_CAPACITY,
  },
  {
    name: "Ashish",
    languages: ["English"],
    regions: ["UK/Europe/Africa", "USA/Canada"],
    scheduleByRegion: {
      "UK/Europe/Africa": "Thu 8:00 PM BST",
      "USA/Canada": "Thu 3:00 PM EST / 12:00 PM PST (Thu 8:00 PM BST)",
    },
    maxCapacity: MAX_CAPACITY,
  },
  {
    name: "Tanaya",
    languages: ["English"],
    regions: ["India", "UK/Europe/Africa", "Australia/NZ"],
    scheduleByRegion: {
      India: "Fri 3:30 PM IST (Fri 11:00 AM BST)",
      "UK/Europe/Africa": "Fri 11:00 AM BST",
      "Australia/NZ": "Fri ~8:00 PM AEST (Fri 11:00 AM BST)",
    },
    maxCapacity: MAX_CAPACITY,
  },
  {
    name: "Ramesh",
    languages: ["English"],
    regions: ["India"],
    scheduleByRegion: {
      India: "Mon 8:30 PM IST",
    },
    maxCapacity: MAX_CAPACITY,
  },
];

// Hand-curated mapping: "language|region" -> list of mentor names (in order)
const MENTOR_MAP: Record<string, string[]> = {
  "English|India": ["Ketevan", "Puja S Raj", "Prabhav", "Ishvin", "Madhavan", "Tanaya", "Ramesh"],
  "English|USA/Canada": ["Madhavan", "Ashish", "Ketevan"],
  "English|UK/Europe/Africa": ["Ashish", "Prabhav", "Tanaya", "Ishvin"],
  "English|Australia/NZ": ["Tanaya", "Prabhav"],
  "Hindi|India": ["Kishore"],
  "Hindi|USA/Canada": ["Kishore"],
  "Hindi|UK/Europe/Africa": ["Kishore"],
  "Hindi|Australia/NZ": ["Kishore"],
  "Hindi+Gujarati|India": ["Prabhav (Hindi+Gujarati)"],
  "Hindi+Marathi|India": ["Chinmay"],
  "Hindi+Marathi|USA/Canada": ["Chinmay"],
  "Hindi+Marathi|UK/Europe/Africa": ["Chinmay"],
  "Hindi+Marathi|Australia/NZ": ["Chinmay"],
};

const MENTORS_BY_NAME: Record<string, Mentor> = Object.fromEntries(
  MENTORS.map((m) => [m.name, m])
);

export function getMentorByName(name: string): Mentor | undefined {
  return MENTORS_BY_NAME[name];
}

export function getAvailableMentors(language: string, region: string): (Mentor & { schedule: string })[] {
  const key = `${language}|${region}`;
  const names = MENTOR_MAP[key] || [];
  const results: (Mentor & { schedule: string })[] = [];

  for (const name of names) {
    const mentor = MENTORS_BY_NAME[name];
    if (!mentor) continue;
    const schedule = mentor.scheduleByRegion[region] || Object.values(mentor.scheduleByRegion)[0];
    results.push({ ...mentor, schedule });
  }

  return results;
}
