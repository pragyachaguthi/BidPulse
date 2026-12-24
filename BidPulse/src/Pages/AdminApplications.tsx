import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import type { SellerApplication } from "../types";

const TABS = ["pending", "approved", "rejected"];

export default function AdminApplications() {
  const { user, loading: authLoading } = useAuth();
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [tab, setTab] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      setApplications(
        await api<SellerApplication[]>("/admin/seller_applications"),
      );
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load applications",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") load();
  }, [user, load]);

  if (authLoading) return <p className="p-8">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;

  async function decide(id: number, action: "approve" | "reject") {
    if (action === "reject" && !window.confirm("Reject this application?"))
      return;
    setBusyId(id);
    setError("");
    try {
      await api(`/admin/seller_applications/${id}/${action}`, {
        method: "PATCH",
      });
      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Could not ${action} this application`,
      );
    } finally {
      setBusyId(null);
    }
  }

  const visible = applications.filter((a) => a.status === tab);
  const count = (s: string) =>
    applications.filter((a) => a.status === s).length;

  return (
    <div className="min-h-screen bg-page flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-brand-forest">
          Seller Applications
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Approving an application makes the user a seller.
        </p>

        <div className="mt-6 flex gap-2">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize ${
                tab === t
                  ? "bg-brand-forest text-white"
                  : "bg-white border border-gray-300 text-brand-forest hover:border-brand-moss"
              }`}
            >
              {t} ({count(t)})
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-4 text-sm text-red-800 bg-red-50 rounded-lg px-3 py-2">
            {error}
          </p>
        )}
        {loading && <p className="mt-6 text-gray-600">Loading...</p>}
        {!loading && visible.length === 0 && (
          <p className="mt-6 text-gray-600">No {tab} applications.</p>
        )}

        <ul className="mt-6 space-y-4">
          {visible.map((a) => (
            <li
              key={a.id}
              className="bg-white rounded-xl border border-gray-200 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-brand-forest">
                    {a.store_name ?? "(no store name)"}
                  </p>
                  <p className="text-sm text-gray-600">
                    {a.user.name} · {a.user.email}
                  </p>
                  {a.phone && (
                    <p className="text-sm text-gray-600">{a.phone}</p>
                  )}
                </div>
                <p className="text-xs text-gray-500">
                  {new Date(a.created_at).toLocaleDateString()}
                </p>
              </div>

              {a.store_description && (
                <p className="mt-3 text-gray-700">{a.store_description}</p>
              )}
              {a.message && (
                <p className="mt-2 text-sm text-gray-600">
                  <span className="font-semibold">Plans to sell:</span>{" "}
                  {a.message}
                </p>
              )}

              {a.status === "pending" && (
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => decide(a.id, "approve")}
                    disabled={busyId === a.id}
                    className="rounded-lg bg-brand-forest text-white text-sm font-semibold px-4 py-2 hover:bg-brand-teal disabled:opacity-60"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => decide(a.id, "reject")}
                    disabled={busyId === a.id}
                    className="rounded-lg border border-red-300 text-red-800 text-sm font-semibold px-4 py-2 hover:bg-red-50 disabled:opacity-60"
                  >
                    Reject
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </main>

      <Footer />
    </div>
  );
}
