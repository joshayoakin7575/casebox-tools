"use client";

import { ChangeEvent, useMemo, useState } from "react";

const styles = [
  ["general", "General notes", "Clear notes from any source"],
  ["academic", "Academic notes", "Structured study-ready notes"],
  ["lecture", "Lecture study notes", "Key ideas, examples and takeaways"],
  ["textbook", "Textbook chapter notes", "Chapter summaries and concepts"],
  ["exam", "Exam revision notes", "Fast revision points and questions"],
  ["news", "News article summary", "Facts, context and implications"],
  ["meeting", "Meeting notes", "Decisions, actions and owners"],
  ["market", "Market research notes", "Signals, evidence and opportunities"],
  ["strategy", "Strategy notes", "Priorities, risks and next moves"],
  ["finance", "Financial report notes", "Performance and material insights"],
  ["legal", "Legal research notes", "Issues, rules and authorities"],
  ["custom", "Custom format", "Use your own instructions"],
] as const;

export default function NoteMakerPage() {
  const [selected, setSelected] = useState("general");
  const [files, setFiles] = useState<File[]>([]);
  const [source, setSource] = useState("");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [result, setResult] = useState<string | null>(null);

  const fileSummary = useMemo(() => files.length ? `${files.length} file${files.length === 1 ? "" : "s"} ready` : "No files selected", [files]);
  const chosenLabel = styles.find(([id]) => id === selected)?.[1] ?? "General notes";

  function chooseFiles(event: ChangeEvent<HTMLInputElement>) {
    setFiles(Array.from(event.target.files ?? []).slice(0, 5));
  }

  function generateNotes() {
    const clean = source.trim();
    const paragraphs = clean ? clean.split(/\n+/).map((part) => part.trim()).filter(Boolean) : [];
    const heading = title.trim() || "Untitled note";
    const body = paragraphs.length ? paragraphs.map((part) => `• ${part}`).join("\n") : "Add pasted text or upload a source file to generate your notes.";
    setResult(`${heading}\n\n${chosenLabel}\n\n${body}${instructions.trim() ? `\n\nInstructions applied\n${instructions.trim()}` : ""}`);
  }

  function copyResult() { if (result) navigator.clipboard?.writeText(result); }

  function downloadResult() {
    if (!result) return;
    const blob = new Blob([result], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = `${title.trim() || "casebox-notes"}.txt`; link.click(); URL.revokeObjectURL(url);
  }

  return <main className="notemaker-page">
    <section className="hero-panel notemaker-hero">
      <div><span className="eyebrow">CASEBOX TOOLS · HARTSC-GPT WORKSPACE</span><h1>Build focused notes from your own source bundle.</h1><p>Turn documents, pasted text and research into clean, useful notes with a workspace designed for focus.</p></div>
      <div className="notemaker-stats"><span><strong>21</strong> note styles</span><span><strong>5</strong> uploads per note</span><span><strong>25 MB</strong> max upload</span></div>
    </section>

    <section className="builder-card notemaker-builder">
      <div className="section-heading"><div><span className="eyebrow">01 · SOURCE BUNDLE</span><h2>Bring your material together</h2></div><span className="credit-badge">4 credits</span></div>
      <label className="upload-zone"><input type="file" accept=".pdf,.docx,.txt" multiple onChange={chooseFiles} /><span className="upload-icon">↑</span><strong>Drop files here or browse</strong><small>PDF, DOCX or TXT · up to 5 files · {fileSummary}</small></label>
      {files.length > 0 && <div className="file-list">{files.map((file) => <span key={file.name}>{file.name}</span>)}</div>}
      <label className="field-label">Or paste source text<textarea rows={8} value={source} onChange={(e) => setSource(e.target.value)} placeholder="Paste the text you want to turn into focused notes..." /></label>
    </section>

    <section className="builder-card">
      <div className="section-heading"><div><span className="eyebrow">02 · NOTE FORMAT</span><h2>Choose a note style</h2></div></div>
      <div className="prompt-grid">{styles.map(([id, label, description]) => <button type="button" className={`prompt-card ${selected === id ? "selected" : ""}`} key={id} onClick={() => setSelected(id)}><span className="prompt-dot">✦</span><strong>{label}</strong><small>{description}</small></button>)}</div>
      <div className="form-grid"><label className="field-label">Note title<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Give your notes a useful title" /></label><label className="field-label">Custom instructions<textarea rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Optional: focus on definitions, actions, cases..." /></label></div>
      <div className="builder-actions"><span>Local preview keeps the output concise and source-focused.</span><button className="primary-button" type="button" onClick={generateNotes}>Create notes <span>· 4 credits</span></button></div>
    </section>

    {result && <section className="result-shell"><div className="result-toolbar"><div><span className="eyebrow">03 · YOUR NOTES</span><h2>{title.trim() || "Untitled note"}</h2></div><div><button className="secondary-button" onClick={copyResult}>Copy</button><button className="secondary-button" onClick={downloadResult}>Download</button></div></div><div className="result-layout"><aside className="result-sources"><strong>Sources</strong>{files.length ? files.map((file) => <span key={file.name}>{file.name}</span>) : <span>Pasted text</span>}</aside><article className="result-card"><pre>{result}</pre></article></div></section>}
  </main>;
}
