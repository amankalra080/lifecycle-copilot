"use client";

import { useState } from "react";

type FormState = {
  productName: string;
  lifecycleStage: string;
  persona: string;
  tone: string;
  additionalContext: string;
};

export default function Home() {
  const [form, setForm] = useState<FormState>({
    productName: "",
    lifecycleStage: "",
    persona: "",
    tone: "",
    additionalContext: "",
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Request failed");
      }

      const data = await res.json();
      setResult(data.result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h1 className="text-2xl font-semibold mb-2">
          Lifecycle Copilot 🔮
        </h1>
        <p className="text-sm text-slate-300 mb-6">
          PM tool to generate segmentation logic + lifecycle messaging using AI.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1" htmlFor="productName">
              Product / vertical
            </label>
            <input
              id="productName"
              name="productName"
              value={form.productName}
              onChange={handleChange}
              placeholder="e.g. Roku SVOD channel, BNPL app, food delivery"
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1" htmlFor="lifecycleStage">
              Lifecycle stage
            </label>
            <input
              id="lifecycleStage"
              name="lifecycleStage"
              value={form.lifecycleStage}
              onChange={handleChange}
              placeholder="e.g. onboarding, activation, churn winback, reactivation"
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1" htmlFor="persona">
              Persona / segment description
            </label>
            <input
              id="persona"
              name="persona"
              value={form.persona}
              onChange={handleChange}
              placeholder="e.g. high-intent new users from paid search, lapsed high-LTV subscribers"
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1" htmlFor="tone">
              Tone & constraints
            </label>
            <input
              id="tone"
              name="tone"
              value={form.tone}
              onChange={handleChange}
              placeholder="e.g. helpful, non-pushy, privacy-conscious, no discounts"
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1" htmlFor="additionalContext">
              Additional context (optional)
            </label>
            <textarea
              id="additionalContext"
              name="additionalContext"
              value={form.additionalContext}
              onChange={handleChange}
              placeholder="KPIs, channels (email/push/in-app), experiments, regional constraints, etc."
              className="w-full rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-sm min-h-[80px]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-indigo-500 hover:bg-indigo-400 disabled:opacity-60 disabled:cursor-not-allowed px-4 py-2 text-sm font-medium"
          >
            {loading ? "Generating…" : "Generate segmentation + messaging"}
          </button>
        </form>

        {error && (
          <div className="mt-4 text-sm text-red-400">
            Error: {error}
          </div>
        )}

        {result && (
          <div className="mt-6 border-t border-slate-800 pt-4">
            <h2 className="text-sm font-semibold mb-2">AI Output</h2>
            <pre className="whitespace-pre-wrap text-xs bg-slate-950 border border-slate-800 rounded-md p-3">
              {result}
            </pre>
          </div>
        )}
      </div>
    </main>
  );
}
