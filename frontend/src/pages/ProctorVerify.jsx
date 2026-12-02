import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  Loader2,
  ShieldCheck,
  UserCheck,
  XCircle,
} from "lucide-react";

import api from "../services/api";

function ProctorVerify() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [student, setStudent] = useState(null);
  const [error, setError] = useState("");
  const [resultMessage, setResultMessage] = useState("");
  const [resultStatus, setResultStatus] = useState("");

  useEffect(() => {
    const fetchDetails = async () => {
      if (!token) {
        setError("Verification token is missing from the link.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await api.get(
          `/auth/proctor-verify/${encodeURIComponent(token)}`,
        );
        setStudent(response.data?.student || null);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "This proctor verification link is invalid or has expired.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [token]);

  const handleDecision = async (action) => {
    try {
      setSubmitting(true);
      setError("");

      const response = await api.post("/auth/proctor-verify", {
        token,
        action,
      });

      setResultStatus(response.data?.status || (action === "approve" ? "Verified" : "Rejected"));
      setResultMessage(
        response.data?.message || "Verification decision recorded.",
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit proctor verification.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-72px)] bg-[#f7fbff] px-4 py-12 text-slate-900 dark:bg-[#070d18] dark:text-slate-100">
      <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <UserCheck size={20} />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-950 dark:text-white">
              Proctor Verification
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Confirm student authenticity for PeerKart
            </p>
          </div>
        </div>

        {loading ? (
          <div className="mt-8 flex items-center justify-center gap-2 py-8 text-sm font-semibold text-slate-500">
            <Loader2 size={18} className="animate-spin" />
            Loading student details...
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
            {error}
          </div>
        ) : resultMessage ? (
          <div className="mt-6 space-y-4">
            <div
              className={`flex items-start gap-3 rounded-2xl border p-4 text-sm font-semibold ${
                resultStatus === "Verified"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
                  : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
              }`}
            >
              {resultStatus === "Verified" ? (
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              ) : (
                <XCircle size={18} className="mt-0.5 shrink-0" />
              )}
              <span>{resultMessage}</span>
            </div>

            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900"
            >
              Go to PeerKart Home
            </Link>
          </div>
        ) : student ? (
          <div className="mt-6 space-y-5">
            <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-700 dark:bg-slate-800/70">
              <p>
                <span className="font-bold">Student Name:</span> {student.name}
              </p>
              <p>
                <span className="font-bold">Student ID / USN:</span>{" "}
                {student.studentId}
              </p>
              <p>
                <span className="font-bold">Email:</span> {student.email}
              </p>
              <p>
                <span className="font-bold">First-Year Student:</span>{" "}
                {student.isFirstYear ? "Yes (personal email)" : "No (@dsce.edu.in)"}
              </p>
              <p>
                <span className="font-bold">College:</span> {student.college}
              </p>
              <p>
                <span className="font-bold">Proctor Email:</span>{" "}
                {student.proctorEmail}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleDecision("approve")}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <ShieldCheck size={16} />
                )}
                Confirm &amp; Verify Student
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleDecision("reject")}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-60 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
              >
                <XCircle size={16} />
                Reject Request
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}

export default ProctorVerify;
