import { useMemo, useState, useEffect } from "react";
// import { Plus, MessageCircle } from "react-feather"
import Button from "../../components/ui/Button";

// Example to preload the drawer; users can paste any JSON to render.
const exampleJson = {
  Name: "Belissimo",
  Description: "Name of the fragrance product (e.g., “Eau de Parfum 50 ml”)",
  "Olfactive Profile": "Eau de Parfum 50 ml",
  Family: ["Fruity Floral", "Apple"],
  Notes: {
    Top: ["Mango", "Apple"],
    Middle: ["Raspberry", "Rose"],
    Base: ["White Musk", "Sandalwood", "Coconut"],
  },
};

export default function Factsheet() {
  const [notes, setNotes] = useState(
    "Based on fragrance wheel and common classification systems ([en.wikipedia.org](https://en.wikipedia.org/wiki/Fragrance_wheel?utm_source=openai))"
  );
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  // Data source state (paste JSON with the + Add New drawer)
  const [data, setData] = useState(exampleJson);

  // Drawer for JSON input
  const [openDrawer, setOpenDrawer] = useState(false);
  const [jsonText, setJsonText] = useState(
    JSON.stringify(exampleJson, null, 2)
  );
  const [jsonError, setJsonError] = useState("");

  useEffect(() => {
    setJsonText(JSON.stringify(data, null, 2));
  }, [data]);

  const applyJson = () => {
    try {
      const parsed = JSON.parse(jsonText);
      setData(parsed);
      setJsonError("");
      setOpenDrawer(false);
    } catch (error) {
      console.error("Error parsing JSON:", error);
      setJsonError("Invalid JSON. Please check the syntax.");
    }
  };

  // Helpers
  const isPrimitive = (v) =>
    v === null ||
    typeof v === "string" ||
    typeof v === "number" ||
    typeof v === "boolean";

  // Render a primitive nicely
  const renderPrimitive = (value) => {
    if (value === null || value === undefined)
      return <span className="text-gray-400">—</span>;
    if (typeof value === "boolean")
      return <span>{value ? "true" : "false"}</span>;
    return <span>{String(value)}</span>;
  };

  // Render an array: if primitives -> inline with curly quotes; else render each element on its own line
  const renderArray = (arr, level) => {
    const allPrimitive = arr.every((x) => isPrimitive(x));
    if (allPrimitive) {
      const parts = arr.map((item, idx) => {
        const s = typeof item === "string" ? `“${item}”` : String(item);
        return (
          <span key={idx}>
            {s}
            {idx < arr.length - 1 ? ", " : ""}
          </span>
        );
      });
      return <span>{parts}</span>;
    }
    // Array with objects/arrays inside
    return (
      <div style={{ paddingLeft: (level + 1) * 24 }} className="space-y-1">
        {arr.map((item, idx) => (
          <div key={idx}>{renderAny(item, level + 1)}</div>
        ))}
      </div>
    );
  };

  // Render any value type
  const renderAny = (value, level) => {
    if (isPrimitive(value)) return renderPrimitive(value);
    if (Array.isArray(value)) return renderArray(value, level);
    // object
    return (
      <div className="space-y-1" style={{ paddingLeft: (level + 1) * 24 }}>
        {Object.entries(value || {}).map(([k, v]) =>
          renderEntry(k, v, level + 1)
        )}
      </div>
    );
  };

  // Render "key : value" lines with indentation and screenshot-like styles
  const renderEntry = (key, value, level = 0) => {
    const labelClass =
      level === 0 ? "text-gray-500 font-semibold" : "text-gray-500"; // sub-keys lighter like “Top, middle, base”
    const line = (
      <div className="flex flex-wrap items-start">
        <span className={labelClass}>{key}</span>
        <span className="text-gray-500">{" : "}</span>
        {/* If value is object (not array), break to next lines under this label for a nested block */}
        {isPrimitive(value) || Array.isArray(value) ? (
          <span className="ml-1">{renderAny(value, level)}</span>
        ) : null}
      </div>
    );

    if (!isPrimitive(value) && !Array.isArray(value)) {
      return (
        <div
          key={key}
          className="space-y-1"
          style={{ paddingLeft: level * 24 }}
        >
          {line}
          {/* Nested */}
          <div>{renderAny(value, level)}</div>
        </div>
      );
    }

    return (
      <div key={key} className="space-y-1" style={{ paddingLeft: level * 24 }}>
        {line}
      </div>
    );
  };

  // Heading selection: prefer "Name" or "name"; else first string field; else default
  const { headingKey, headingValue } = useMemo(() => {
    if (!data || typeof data !== "object")
      return { headingKey: null, headingValue: "Factsheet" };
    const keys = Object.keys(data);
    const nameKey = keys.find((k) => /^name$/i.test(k));
    if (nameKey && typeof data[nameKey] === "string")
      return { headingKey: nameKey, headingValue: data[nameKey] };
    const firstStringKey = keys.find((k) => typeof data[k] === "string");
    if (firstStringKey)
      return { headingKey: null, headingValue: data[firstStringKey] };
    return { headingKey: null, headingValue: "Factsheet" };
  }, [data]);

  const detailEntries = useMemo(() => {
    if (!data || typeof data !== "object") return [];
    const keys = Object.keys(data);
    return keys
      .filter((k) => k !== headingKey) // omit "Name" if used for heading
      .map((k) => [k, data[k]]);
  }, [data, headingKey]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-800">Factsheet</h1>
        <Button
          onClick={() => {
            setJsonError("");
            setOpenDrawer(true);
          }}
          className="rounded-full bg-cyan-600 hover:bg-cyan-700 text-white"
        >
          + Add New
        </Button>
      </div>

      {/* Notes Card */}
      <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="text-gray-800 font-semibold">Notes</div>
          <button
            onClick={() => setIsEditingNotes((v) => !v)}
            className="px-4 py-1.5 rounded-xl bg-gray-900 text-white text-sm font-medium hover:opacity-90"
          >
            {isEditingNotes ? "Save" : "Edit"}
          </button>
        </div>
        <textarea
          disabled={!isEditingNotes}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={`w-full min-h-[96px] rounded-2xl border px-4 py-3 outline-none ${
            isEditingNotes
              ? "border-cyan-600 focus:ring-2 focus:ring-cyan-500"
              : "border-cyan-400 text-gray-500"
          }`}
          placeholder="Add notes about this factsheet..."
        />
      </div>

      {/* Dynamic Factsheet Card */}
      <div className="relative bg-white rounded-3xl border border-gray-200 shadow-sm p-6">
        {/* Small chat-bubble icon */}
        <div className="absolute right-4 top-4 h-8 w-8 rounded-lg bg-cyan-100 text-cyan-600 flex items-center justify-center">
          {/* <MessageCircle className="h-4 w-4" /> */}
        </div>

        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          {headingValue}
        </h2>

        <div className="space-y-2 text-gray-700">
          {detailEntries.length === 0 ? (
            <div className="text-gray-400">No details to display.</div>
          ) : (
            detailEntries.map(([k, v]) => renderEntry(k, v, 0))
          )}
        </div>
      </div>

      {/* Right Drawer for JSON input */}
      <div
        className={`fixed inset-0 z-50 ${
          openDrawer ? "" : "pointer-events-none"
        }`}
        aria-hidden={!openDrawer}
      >
        {/* Backdrop */}
        <div
          className={`absolute inset-0 bg-black/30 transition-opacity ${
            openDrawer ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setOpenDrawer(false)}
        />
        {/* Panel */}
        <aside
          className={`absolute right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl rounded-l-2xl transform transition-transform ${
            openDrawer ? "translate-x-0" : "translate-x-full"
          }`}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h3 className="text-xl font-semibold text-gray-800">
              Add New Factsheet
            </h3>
            <button
              onClick={() => setOpenDrawer(false)}
              className="h-9 w-9 inline-flex items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"
              aria-label="Close"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="h-[calc(100%-96px)] overflow-auto px-6 py-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Factsheet JSON
            </label>
            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className={`w-full min-h-[360px] rounded-2xl border px-4 py-3 font-mono text-sm outline-none ${
                jsonError
                  ? "border-rose-400 focus:ring-2 focus:ring-rose-400"
                  : "border-gray-300 focus:ring-2 focus:ring-cyan-500"
              }`}
              placeholder='Paste your JSON here... e.g. { "Name": "Belissimo", "Family": ["Fruity Floral"] }'
            />
            {jsonError && (
              <p className="mt-2 text-sm text-rose-600">{jsonError}</p>
            )}

            <div className="mt-3 flex items-center gap-4">
              <button
                onClick={() =>
                  setJsonText(JSON.stringify(exampleJson, null, 2))
                }
                className="text-cyan-600 hover:text-cyan-700 text-sm underline"
              >
                Load example JSON
              </button>
              <span className="text-xs text-gray-500">
                Any keys and nesting are supported: strings, numbers, booleans,
                arrays, and objects.
              </span>
            </div>
          </div>

          <div className="sticky bottom-0 w-full px-6 py-4 bg-white border-t border-gray-200">
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setOpenDrawer(false)}
                className="h-11 px-8 rounded-2xl bg-gray-900 text-white font-medium hover:opacity-90"
              >
                Cancel
              </button>
              <button
                onClick={applyJson}
                className="h-11 px-8 rounded-2xl bg-cyan-600 text-white font-medium hover:bg-cyan-700"
              >
                Apply
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
