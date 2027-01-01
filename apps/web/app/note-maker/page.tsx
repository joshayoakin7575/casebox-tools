"use client";

import { ChangeEvent, DragEvent, useMemo, useState } from "react";
import Link from "next/link";
import { AccountActions } from "../components/account-actions";

const groups = [
  ["General", [["smart", "Smart notes", "Flexible summary shaped around your source"]]],
  ["Academic", [["academic-thesis", "Thesis notes", "Research question, argument and evidence"], ["academic-research", "Research paper notes", "Methods, findings and limitations"], ["academic-literature", "Literature review notes", "Themes and links across sources"], ["academic-lecture", "Lecture study notes", "Concepts, examples and takeaways"]]],
  ["Medical", [["medical-clinical", "Clinical notes", "Structured clinical information"], ["medical-case", "Patient case notes", "Case facts and care considerations"], ["medical-research", "Medical research summary", "Study design and outcomes"], ["medical-drug", "Drug information notes", "Use, effects and cautions"], ["medical-study", "Medical study notes", "Learning points and terminology"]]],
  ["Legal", [["legal-case", "Case notes", "Facts, issues, rules and decision"], ["legal-contract", "Contract analysis", "Clauses, obligations and risks"], ["legal-judgment", "Judgment breakdown", "Reasoning, findings and orders"], ["legal-statute", "Statute summary", "Sections, elements and application"], ["legal-study", "Legal study notes", "Principles and exam-ready points"]]],
  ["Business", [["business-meeting", "Meeting notes", "Decisions, actions and owners"], ["business-market", "Market research notes", "Signals, evidence and opportunities"], ["business-strategy", "Strategy notes", "Priorities, risks and next moves"], ["business-financial", "Financial report notes", "Performance and material insights"]]],
  ["Engineering", [["engineering-docs", "Technical documentation notes", "System behavior and requirements"], ["engineering-design", "System design notes", "Components and design decisions"], ["engineering-api", "API documentation summary", "Endpoints and integration details"], ["engineering-architecture", "Architecture notes", "Structure, dependencies and tradeoffs"]]],
  ["Finance", [["finance-report", "Financial report summary", "Results and material movements"], ["finance-investment", "Investment research summary", "Thesis, evidence and risks"], ["finance-economic", "Economic paper summary", "Model, evidence and implications"], ["finance-portfolio", "Portfolio analysis notes", "Allocation and exposure overview"]]],
  ["Education", [["education-textbook", "Textbook chapter notes", "Key concepts and explanations"], ["education-exam", "Exam revision notes", "Recall points and likely questions"], ["education-flashcards", "Flashcard notes", "Prompt and answer pairs"], ["education-study", "Study notes", "Organized learning points"]]],
  ["Media", [["media-news", "News article summary", "Facts, context and implications"], ["media-interview", "Interview notes", "Themes, quotes and insights"], ["media-press", "Press brief summary", "Core message and supporting facts"], ["media-research", "Media research notes", "Sources, patterns and findings"]]],
] as const;
const styles = groups.flatMap(([, items]) => items);
const audiences = ["General reader", "Student", "Academic researcher", "Legal professional", "Medical professional", "Business team", "Technical team", "Executive"];

export default function NoteMakerPage() {
  const [selected, setSelected] = useState("general");
  const [files, setFiles] = useState<File[]>([]);
  const [source, setSource] = useState("");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [audience, setAudience] = useState(audiences[0]);
  const [detail, setDetail] = useState("balanced");
  const [result, setResult] = useState<string | null>(null);
  const [fileError, setFileError] = useState("");
  const [exportFormat, setExportFormat] = useState("txt");

  const fileSummary = useMemo(() => files.length ? `${files.length} file${files.length === 1 ? "" : "s"} ready` : "No files selected", [files]);
  const chosenLabel = styles.find(([id]) => id === selected)?.[1] ?? "Smart notes";

  function chooseFiles(event: ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(event.target.files ?? []));
    event.target.value = "";
  }

  function addFiles(incoming: File[]) {
    const allowed = incoming.filter((file) => /\.(pdf|docx|txt)$/i.test(file.name));
    if (allowed.length !== incoming.length) setFileError("Only PDF, DOCX and TXT files are supported.");
    else if (allowed.some((file) => file.size > 20 * 1024 * 1024)) setFileError("Each file must be 20 MB or smaller.");
    else if (files.length + allowed.length > 5) setFileError("Choose no more than five files.");
    else { setFileError(""); setFiles((current) => [...current, ...allowed]); }
  }

  function dropFiles(event: DragEvent<HTMLElement>) { event.preventDefault(); addFiles(Array.from(event.dataTransfer.files)); }

  function generateNotes() {
    const clean = source.trim();
    const paragraphs = clean ? clean.split(/\n+/).map((part) => part.trim()).filter(Boolean) : [];
    const heading = title.trim() || "Untitled note";
    const body = paragraphs.length ? paragraphs.map((part) => `• ${part}`).join("\n") : files.length ? `Source bundle selected: ${files.map((file) => file.name).join(", ")}. The note-generation service will create the finished content when connected.` : "Add pasted text or upload a source file to prepare a note.";
    setResult(`${heading}\n${chosenLabel} · Audience: ${audience} · Detail: ${detail}\n\n${body}${instructions.trim() ? `\n\nCustom instructions\n${instructions.trim()}` : ""}`);
  }

  function copyResult() { if (result) navigator.clipboard?.writeText(result); }

  function downloadResult() {
    if (!result) return;
    const blob = new Blob([result], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = `${(title.trim() || "casebox-notes").replace(/[^a-z0-9-_]+/gi,"-")}.${exportFormat}`; link.click(); URL.revokeObjectURL(url);
  }

  return <main className="notemaker-page">
    <nav className="nav"><Link className="brand" href="/">casebox<span>tools</span></Link><div className="navlinks"><Link href="/tools">All tools</Link><Link href="/dashboard">Dashboard</Link></div><AccountActions /></nav>
    <section className="hero-panel notemaker-hero">
      <div><span className="eyebrow">CASEBOX TOOLS · HARTSC-GPT WORKSPACE</span><h1>Build focused notes from your own source bundle.</h1><p>Choose a specialist format, audience and level of detail for your source material.</p></div>
      <div className="notemaker-stats"><span><strong>35</strong> note styles</span><span><strong>5</strong> uploads per note</span><span><strong>20 MB</strong> max per file</span></div>
    </section>

    <section className="builder-card notemaker-builder">
      <div className="section-heading"><div><span className="eyebrow">01 · SOURCE BUNDLE</span><h2>Bring your material together</h2></div><span className="credit-badge">4 credits</span></div>
      <label className="upload-zone" onDragOver={(event)=>event.preventDefault()} onDrop={dropFiles}><input type="file" accept=".pdf,.docx,.txt" multiple onChange={chooseFiles} /><span className="upload-icon">↑</span><strong>Drop files here or browse</strong><small>PDF, DOCX or TXT · up to 5 files · maximum 20 MB each · {fileSummary}</small></label>
      {fileError && <p className="status-message" role="alert">{fileError}</p>}
      {files.length > 0 && <ul className="selected-files">{files.map((file,index) => <li key={`${file.name}-${file.size}`}><span className="file-name">{file.name} · {(file.size/1024/1024).toFixed(1)} MB</span><button type="button" className="remove-file" onClick={()=>setFiles((current)=>current.filter((_,i)=>i!==index))} aria-label={`Remove ${file.name}`}>Remove</button></li>)}</ul>}
      <label className="field-label">Or paste source text<textarea rows={8} value={source} onChange={(e) => setSource(e.target.value)} placeholder="Paste the text you want to turn into focused notes..." /></label>
    </section>

    <section className="builder-card">
      <div className="section-heading"><div><span className="eyebrow">02 · NOTE FORMAT</span><h2>Choose a note style</h2></div></div>
      {groups.map(([group, items]) => <div className="note-style-group" key={group}><h3>{group}</h3><div className="prompt-grid">{items.map(([id, label, description]) => <button type="button" className={`prompt-card ${selected === id ? "selected" : ""}`} key={id} onClick={() => setSelected(id)}><span className="prompt-dot">✦</span><strong>{label}</strong><small>{description}</small></button>)}</div></div>)}
      <div className="form-grid"><label className="field-label">Audience<select value={audience} onChange={(e) => setAudience(e.target.value)}>{audiences.map((item) => <option key={item}>{item}</option>)}</select></label><label className="field-label">Output detail<select value={detail} onChange={(e) => setDetail(e.target.value)}><option value="concise">Concise</option><option value="balanced">Balanced</option><option value="detailed">Detailed</option></select></label><label className="field-label">Download format<select value={exportFormat} onChange={(e)=>setExportFormat(e.target.value)}><option value="txt">Plain text (.txt)</option><option value="md">Markdown (.md)</option></select></label><label className="field-label">Note title<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Give your notes a useful title" /></label><label className="field-label">Custom instructions<textarea rows={3} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Optional: focus on definitions, actions, cases..." /></label></div>
      <div className="builder-actions"><span>Output preview follows your selected template and audience.</span><button className="primary-button" type="button" onClick={generateNotes}>Preview note format <span>· 4 credits</span></button></div>
    </section>

    {result && <section className="result-shell"><div className="result-toolbar"><div><span className="eyebrow">03 · YOUR NOTES</span><h2>{title.trim() || "Untitled note"}</h2></div><div><button className="secondary-button" onClick={copyResult}>Copy</button><button className="secondary-button" onClick={downloadResult}>Download</button></div></div><div className="result-layout"><aside className="result-sources"><strong>Sources</strong>{files.length ? files.map((file) => <span key={file.name}>{file.name}</span>) : <span>Pasted text</span>}</aside><article className="result-card"><pre>{result}</pre></article></div></section>}
  </main>;
}
