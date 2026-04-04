"use client";

interface Props {
  name: string;
  schedule: string;
  tag?: string;
  current: number;
  maxCapacity: number;
  remaining: number;
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
}

export default function MentorCard({
  name,
  schedule,
  tag,
  current,
  maxCapacity,
  remaining,
  selected,
  disabled,
  onSelect,
}: Props) {
  let slotClass: string;
  let slotText: string;

  if (remaining > 10) {
    slotClass = "text-green-700 bg-green-50";
    slotText = `${remaining} slots available`;
  } else if (remaining > 0) {
    slotClass = "text-yellow-700 bg-yellow-50";
    slotText = `Only ${remaining} slots left!`;
  } else {
    slotClass = "text-red-700 bg-red-50";
    slotText = "FULL";
  }

  return (
    <label
      className={`block border rounded-lg p-4 cursor-pointer transition-all ${
        disabled ? "opacity-50 cursor-not-allowed" : "hover:border-green-400"
      } ${selected ? "border-green-500 ring-2 ring-green-200 bg-green-50/30" : "border-gray-200"}`}
    >
      <div className="flex items-start gap-3">
        <input
          type="radio"
          checked={selected}
          onChange={onSelect}
          disabled={disabled}
          className="mt-1 accent-green-600"
        />
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-800">{name}</span>
            {tag && (
              <span className="text-xs bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full">
                {tag}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">Schedule: {schedule}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${slotClass}`}>
              {slotText}
            </span>
            <span className="text-xs text-gray-400">
              ({current}/{maxCapacity})
            </span>
          </div>
        </div>
      </div>
    </label>
  );
}
