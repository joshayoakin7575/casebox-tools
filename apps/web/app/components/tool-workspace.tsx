"use client";
import { SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { useState } from "react";
import type { Converter } from "../lib/converters";

export function ToolWorkspace({ toolKey, credits, converter }: { toolKey: string; credits: number; converter?: Converter }) {
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [pageRanges, setPageRanges] = useState("");
  const [pageSize, setPageSize] = useState("A4");
  const [orientation, setOrientation] = useState("portrait");
  const [quality, setQuality] = useState(85);
  const [ocrLanguage, setOcrLanguage] = useState("eng");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const multiple = Boolean(converter);
  const accept = converter?.accept.extensions.map((extension) => `.${extension}`).join(",") ?? "";
  function selectFiles(list: FileList | null) { const next = Array.from(list ?? []); if (next.length > 5) { setMessage("Choose no more than five files at a time."); setFiles(next.slice(0, 5)); } else { setMessage(""); setFiles(next); } }
  async function submit() {
    if (converter) { setMessage("Converter interface is ready. File processing will be connected in the backend stage."); return; }
    setBusy(true); setMessage("");
    try {
      if (converter && files.length === 0) throw new Error("Choose a source file first.");
      if (converter?.slug === "merge-pdf" && files.length < 2) throw new Error("Choose at least two PDF files to merge.");
      const response = await fetch("/api/jobs", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tool_key: converter?.slug ?? toolKey, input_key: content.slice(0, 500), inputs: files.map((file) => ({ filename: file.name, content_type: file.type, size_bytes: file.size })), options: { ...(pageRanges ? { page_ranges: pageRanges } : {}), page_size: pageSize, orientation, quality, ocr_language: ocrLanguage } }) });
      const data = await response.json();
      setMessage(response.ok ? `Job queued: ${data.job.id}` : data.error ?? "Could not queue job");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not connect to the processing service"); }
    finally { setBusy(false); }
  }
  return <div className="tool-panel"><label htmlFor="content">{converter ? "Optional instructions" : "Your content"}</label><textarea id="content" value={content} onChange={(event) => setContent(event.target.value)} placeholder={converter ? "Add any conversion instructions..." : "Paste text or instructions here..."} rows={5}/><label className="upload-box" htmlFor="file">{files.length ? `${files.length} file${files.length === 1 ? "" : "s"} selected` : "Drop files here or browse"}<small>{converter ? `${converter.accept.extensions.map((ext) => ext.toUpperCase()).join(", ")} · up to 5 files · 200 MB each` : "Supported files are validated before processing."}</small></label><input id="file" type="file" accept={accept || undefined} multiple={multiple} onChange={(event) => selectFiles(event.target.files)} hidden/>{files.length > 0 && <ul className="selected-files">{files.map((file, index) => <li key={`${file.name}-${file.size}`}><span className="file-name">{index + 1}. {file.name} · {(file.size / 1024 / 1024).toFixed(1)} MB</span><span className="file-order"><button type="button" aria-label={`Move ${file.name} up`} disabled={index === 0} onClick={() => setFiles((current) => current.map((item, i) => i === index - 1 ? current[index]! : i === index ? current[index - 1]! : item))}>↑</button><button type="button" aria-label={`Move ${file.name} down`} disabled={index === files.length - 1} onClick={() => setFiles((current) => current.map((item, i) => i === index + 1 ? current[index]! : i === index ? current[index + 1]! : item))}>↓</button><button type="button" aria-label={`Remove ${file.name}`} onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}>×</button></span></li>)}</ul>}{converter?.slug === "split-pdf" && <label className="workspace-label">Pages or ranges<input value={pageRanges} onChange={(event) => setPageRanges(event.target.value)} placeholder="Example: 1-3, 5, 8-10"/></label>}{converter && ["jpg-to-pdf","png-to-pdf","heic-to-pdf","heif-to-pdf","tiff-to-pdf","avif-to-pdf","webp-to-pdf","svg-to-pdf"].includes(converter.slug) && <div className="converter-options"><label>Page size<select value={pageSize} onChange={(event)=>setPageSize(event.target.value)}><option>A4</option><option>Letter</option><option>Legal</option><option>Fit image</option></select></label><label>Orientation<select value={orientation} onChange={(event)=>setOrientation(event.target.value)}><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></label></div>}{converter && ["jpeg","jpg","png","webp","avif","heic","heif","svg"].includes(converter.accept.extensions[0] ?? "") && !converter.slug.includes("text") && <label className="workspace-label">Output quality · {quality}%<input type="range" min="30" max="100" value={quality} onChange={(event)=>setQuality(Number(event.target.value))}/></label>}{converter?.jobType === "ocr" && <label className="workspace-label">Text recognition language<select value={ocrLanguage} onChange={(event)=>setOcrLanguage(event.target.value)}><option value="eng">English</option><option value="afr">Afrikaans</option><option value="fra">French</option><option value="deu">German</option><option value="por">Portuguese</option><option value="spa">Spanish</option></select></label>}<div className="form-actions"><SignedOut><SignInButton mode="modal"><button>Sign in to continue</button></SignInButton></SignedOut><SignedIn><button disabled={busy || Boolean(converter)} onClick={submit}>{converter ? "Processing service next" : busy ? "Queueing…" : `Run tool · ${credits} credits`}</button></SignedIn><button className="secondary" onClick={() => { setContent(""); setFiles([]); setPageRanges(""); setMessage(""); }}>Clear</button></div>{message && <p className="status-message" role="status">{message}</p>}</div>;
}
