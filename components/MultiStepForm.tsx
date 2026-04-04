"use client";

import { useState } from "react";
import EmailCheck from "./EmailCheck";
import LanguageRegionStep from "./LanguageRegionStep";
import MentorSelectStep from "./MentorSelectStep";
import SubmitStep from "./SubmitStep";

export default function MultiStepForm() {
  const [language, setLanguage] = useState("");
  const [region, setRegion] = useState("");
  const [selectedMentor, setSelectedMentor] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [confirmTz, setConfirmTz] = useState(false);
  const [confirmAttend, setConfirmAttend] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{ mentorName: string; schedule: string } | null>(null);

  function handleLanguageChange(v: string) {
    setLanguage(v);
    setSelectedMentor("");
  }

  function handleRegionChange(v: string) {
    setRegion(v);
    setSelectedMentor("");
  }

  async function handleSubmit() {
    setError("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!confirmTz || !confirmAttend) {
      setError("Please confirm both checkboxes before submitting.");
      return;
    }
    if (!selectedMentor) {
      setError("Please select a mentor.");
      return;
    }

    setIsSubmitting(true);

    const res = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: fullName.trim(),
        email: email.trim(),
        region,
        language,
        mentorName: selectedMentor,
      }),
    });

    const data = await res.json();
    setIsSubmitting(false);

    if (data.status === "ok") {
      setSuccess({ mentorName: selectedMentor, schedule: "" });
    } else if (data.status === "duplicate") {
      setError("This email has already been used to submit a selection.");
    } else if (data.status === "full") {
      setError(`${selectedMentor} just filled up! Please refresh the page and choose another mentor.`);
    } else {
      setError(data.message || "Submission failed. Please try again.");
    }
  }

  if (success) {
    return (
      <div className="text-center py-12">
        <div className="text-4xl mb-4">🎉</div>
        <h2 className="text-xl font-semibold text-green-700 mb-2">
          You&apos;ve been assigned to {success.mentorName}!
        </h2>
        <p className="text-gray-600">See you at your session!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <EmailCheck onClear={() => {}} />

      <hr className="border-gray-200" />

      <LanguageRegionStep
        language={language}
        region={region}
        onLanguageChange={handleLanguageChange}
        onRegionChange={handleRegionChange}
      />

      {language && region && (
        <>
          <hr className="border-gray-200" />
          <MentorSelectStep
            language={language}
            region={region}
            selectedMentor={selectedMentor}
            onSelect={setSelectedMentor}
          />
        </>
      )}

      {selectedMentor && (
        <>
          <hr className="border-gray-200" />
          <SubmitStep
            fullName={fullName}
            email={email}
            confirmTz={confirmTz}
            confirmAttend={confirmAttend}
            onFullNameChange={setFullName}
            onEmailChange={setEmail}
            onConfirmTzChange={setConfirmTz}
            onConfirmAttendChange={setConfirmAttend}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            error={error}
          />
        </>
      )}
    </div>
  );
}
