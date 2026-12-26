"use client";

import { createClient, type User } from "@supabase/supabase-js";
import { useEffect, useMemo, useRef, useState } from "react";

type Props = { amount: string; currency: string };
const africanPhone = /^\+(?:20|211|212|213|216|218|22[0-9]|23[0-9]|24[0-5]|248|249|25[0-8]|26[0-9]|27|290|291)\d{6,12}$/;

export function AccountPanel({ amount, currency }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("Use an African phone number in international format, for example +234…");
  const [user, setUser] = useState<User | null>(null);
  const [tokenText, setTokenText] = useState("Loading resource tokens…");
  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    return url && key ? createClient(url, key) : null;
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const syncSession = async (accessToken?: string) => {
      await fetch("/api/account/session", accessToken ? { method: "POST", headers: { Authorization: `Bearer ${accessToken}` } } : { method: "DELETE" });
    };
    void supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user ?? null); return syncSession(data.session?.access_token); });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => { setUser(session?.user ?? null); void syncSession(session?.access_token); });
    const payment = new URLSearchParams(location.search).get("payment");
    if (payment) { dialog.current?.showModal(); setMessage(payment === "successful" ? "Payment verified successfully." : `Payment ${payment}.`); }
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    let remaining = 0;
    let limit = 100;
    let reloadAt = 0;
    let noteRemaining = 100;
    let noteLimit = 100;
    const render = () => {
      if (!reloadAt) {
        setTokenText(`${remaining}/${limit} converter · ${noteRemaining}/${noteLimit} NoteMaker tokens · four-hour timer starts after first use`);
        return;
      }
      const seconds = Math.max(Math.ceil((reloadAt - Date.now()) / 1000), 0);
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = seconds % 60;
      setTokenText(`${remaining}/${limit} converter · ${noteRemaining}/${noteLimit} NoteMaker tokens · reload in ${hours}h ${minutes}m ${secs}s`);
    };
    const load = async () => {
      const [response, noteResponse] = await Promise.all([
        fetch("/api/usage/converter", { cache: "no-store" }),
        fetch("/api/usage/ai-notemaker", { cache: "no-store" }),
      ]);
      if (!response.ok || !noteResponse.ok) return;
      const [value, noteValue] = await Promise.all([response.json(), noteResponse.json()]);
      remaining = value.count.remaining;
      limit = value.count.limit;
      noteRemaining = noteValue.count.remaining;
      noteLimit = noteValue.count.limit;
      reloadAt = value.count.retryAfterSeconds > 0
        ? Date.now() + value.count.retryAfterSeconds * 1000
        : noteValue.count.retryAfterSeconds > 0
          ? Date.now() + noteValue.count.retryAfterSeconds * 1000
          : 0;
      render();
    };
    void load();
    const clock = window.setInterval(render, 1000);
    const poll = window.setInterval(load, 30000);
    return () => { window.clearInterval(clock); window.clearInterval(poll); };
  }, []);

  async function sendCode() { if (!supabase) return setMessage("Authentication is not configured."); if (!africanPhone.test(phone)) return setMessage("Enter a valid African phone number in international format."); const { error } = await supabase.auth.signInWithOtp({ phone }); setMessage(error?.message ?? "Verification code sent."); }
  async function verifyCode() { if (!supabase) return; const { error } = await supabase.auth.verifyOtp({ phone, token: otp, type: "sms" }); setMessage(error?.message ?? "Phone verified. You are signed in."); }
  async function social(provider: "google" | "azure") { if (!supabase) return setMessage("Authentication is not configured."); await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname, scopes: provider === "azure" ? "email" : undefined } }); }
  async function pay() {
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    if (!data.session) return setMessage("Sign in before paying.");
    const response = await fetch("/api/payments", {
      method: "POST",
      headers: { Authorization: `Bearer ${data.session.access_token}` },
    });
    const result = await response.json();
    if (result.link) location.assign(result.link);
    else setMessage(result.error ?? "Payment could not start.");
  }

  return <>
    <button type="button" onClick={() => dialog.current?.showModal()} className="fixed bottom-4 right-4 z-[120] rounded-full bg-[#0000ff] px-4 py-3 text-sm font-bold text-white shadow-lg">Account</button>
    <dialog ref={dialog} className="w-[calc(100%_-_2rem)] max-w-md rounded-2xl p-6 backdrop:bg-black/60">
      <form method="dialog"><button aria-label="Close" className="float-right text-2xl">×</button></form>
      <h2 className="mb-2 text-xl font-bold">Sign in or pay</h2><strong className="mb-2 block text-sm">{tokenText}</strong><p className="mb-4 text-sm">{user ? `Signed in as ${user.email ?? user.phone}` : message}</p>
      <input className="mb-2 w-full rounded-lg border p-3" value={phone} onChange={e => setPhone(e.target.value)} type="tel" placeholder="+2348012345678" />
      <div className="mb-3 flex gap-2"><button className="rounded-lg border p-2" onClick={sendCode}>Send code</button><input className="min-w-0 flex-1 rounded-lg border p-2" value={otp} onChange={e => setOtp(e.target.value)} placeholder="6-digit code"/><button className="rounded-lg border p-2" onClick={verifyCode}>Verify</button></div>
      <div className="mb-3 flex gap-2"><button className="flex-1 rounded-lg border p-2" onClick={() => social("google")}>Google</button><button className="flex-1 rounded-lg border p-2" onClick={() => social("azure")}>Microsoft</button></div>
      <button className="w-full rounded-lg bg-[#0000ff] p-3 font-bold text-white" onClick={pay}>Pay {currency} {amount} (test)</button>
      {user ? <button className="mt-2 w-full p-2" onClick={() => supabase?.auth.signOut()}>Sign out</button> : null}
    </dialog>
  </>;
}
