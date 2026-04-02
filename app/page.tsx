import { getLatestChunks } from "@/lib/parser";
import TypingSession from "@/components/TypingSession";

export default async function Home() {
  const initialChunks = getLatestChunks();

  return (
    <main className="min-h-screen bg-[#f8f9ff] py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-16">
          <h1 className="text-5xl font-black text-gray-900 mb-4 tracking-tight">
            English <span className="text-indigo-600">Typing</span>
          </h1>
          <p className="text-gray-500 text-lg font-medium">
            Master your vocabulary through interactive muscle memory practice.
          </p>
        </header>

        {initialChunks.length > 0 ? (
          <TypingSession initialChunks={initialChunks} />
        ) : (
          <div className="text-center p-20 bg-white rounded-3xl shadow-xl shadow-indigo-100/50">
            <p className="text-gray-400 text-xl font-medium">
              No phrases found in JOURNAL.md. Add some to get started!
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
