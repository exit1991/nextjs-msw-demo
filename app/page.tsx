"use client";

import { useCallback, useState } from "react";

type Profile = {
  id: string;
  name: string;
  role: string;
  updatedAt: string;
};

async function waitForMockWorker() {
  if (typeof window !== "undefined" && window.__mswReady) {
    await window.__mswReady;
  }
}

export default function Home() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      await waitForMockWorker();
      const response = await fetch("http://localhost:8080/profile", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const data: Profile = await response.json();
      setProfile(data);
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "Unknown error while fetching profile.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <main className="flex flex-1 items-center justify-center bg-slate-100 px-6 py-12">
      <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Next.js + MSW Demo
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          This page fetches <code>http://localhost:8080/profile</code>. In
          development, MSW intercepts the request in the browser and returns mock
          data.
        </p>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          {!isLoading && !error && !profile && (
            <p className="text-slate-600">Click the button to fetch mocked data.</p>
          )}

          {isLoading && <p className="text-slate-600">Loading mock response...</p>}

          {!isLoading && error && (
            <p className="text-red-700">Failed to fetch profile: {error}</p>
          )}

          {!isLoading && !error && profile && (
            <div className="space-y-1 text-slate-800">
              <p>
                <span className="font-medium">id:</span> {profile.id}
              </p>
              <p>
                <span className="font-medium">name:</span> {profile.name}
              </p>
              <p>
                <span className="font-medium">role:</span> {profile.role}
              </p>
              <p>
                <span className="font-medium">updatedAt:</span> {profile.updatedAt}
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          className="mt-6 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          onClick={() => {
            void fetchProfile();
          }}
          disabled={isLoading}
        >
          Refetch Mocked Profile
        </button>
      </section>
    </main>
  );
}
