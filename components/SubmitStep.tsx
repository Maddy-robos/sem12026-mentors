"use client";

interface Props {
  fullName: string;
  email: string;
  confirmTz: boolean;
  confirmAttend: boolean;
  onFullNameChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onConfirmTzChange: (v: boolean) => void;
  onConfirmAttendChange: (v: boolean) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  error: string;
}

export default function SubmitStep({
  fullName,
  email,
  confirmTz,
  confirmAttend,
  onFullNameChange,
  onEmailChange,
  onConfirmTzChange,
  onConfirmAttendChange,
  onSubmit,
  isSubmitting,
  error,
}: Props) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Step 3: Submit</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => onFullNameChange(e.target.value)}
            placeholder="Your full name"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="your.email@example.com"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div className="space-y-2">
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmTz}
              onChange={(e) => onConfirmTzChange(e.target.checked)}
              className="mt-0.5 accent-green-600"
            />
            <span className="text-sm text-gray-700">I have selected a mentor suitable for my time zone</span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmAttend}
              onChange={(e) => onConfirmAttendChange(e.target.checked)}
              className="mt-0.5 accent-green-600"
            />
            <span className="text-sm text-gray-700">I will attend sessions consistently</span>
          </label>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
        )}

        <button
          onClick={onSubmit}
          disabled={isSubmitting}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors disabled:opacity-50"
        >
          {isSubmitting ? "Submitting..." : "Submit Selection"}
        </button>
      </div>
    </div>
  );
}
