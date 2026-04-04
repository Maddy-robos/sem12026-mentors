import MultiStepForm from "@/components/MultiStepForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center justify-center gap-2">
            <span>🎓</span> Mentor Selection Form
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Select your mentor based on your <strong>language</strong>, <strong>region</strong>, and{" "}
            <strong>availability</strong>. Slots are first-come, first-served.
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
          <MultiStepForm />
        </div>
      </div>
    </main>
  );
}
