import Link from "next/link";
import { ToolWorkspace } from "../../components/tool-workspace";
import { ConverterInfo } from "../../components/converter-info";
import { converterMap } from "../../lib/converters";
const tools: Record<string, { name: string; credits: number; description: string }> = {
  "image-ocr": { name: "Image & OCR", credits: 8, description: "Extract text from images and scanned documents." },
  "document-conversion": { name: "PDF and document conversion", credits: 3, description: "Convert and prepare common document formats." },
  "qr-generator": { name: "QR Code Generator", credits: 15, description: "Create QR codes for links, text, and contact details." },
  "gif-creator": { name: "GIF Creator", credits: 30, description: "Create animated GIFs from your images and clips." },
  "video-generator": { name: "Video Generator", credits: 15, description: "Combine media into a downloadable video." },
  "text-to-speech": { name: "Text to Speech", credits: 4, description: "Turn text into natural-sounding audio." },
  "note-maker": { name: "Note Maker", credits: 4, description: "Create structured notes from your content." },
};
export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) { const slug = (await params).slug; const converter = converterMap[slug]; const tool = tools[slug] ?? (converter ? { name: converter.name, credits: 3, description: converter.description } : undefined); if (!tool) return <main><h1>Tool not found</h1><Link href="/">Back to tools</Link></main>; const toolKeys: Record<string,string> = { "image-ocr":"ocr", "document-conversion":"word_pdf", "qr-generator":"qr_generator", "gif-creator":"gif_creator", "video-generator":"video_generator", "text-to-speech":"text_to_speech", "note-maker":"note_maker" }; return <main><nav className="nav"><Link className="brand" href="/">casebox<span>tools</span></Link><Link className="button secondary" href="/dashboard">Dashboard</Link></nav><section className="tool-layout"><div><Link className="back-link" href="/">← All tools</Link><p className="eyebrow">{converter?.category ?? "CASEBOX TOOL"}</p><h1>{tool.name}</h1><p className="tool-description">{tool.description}</p><p className="cost"><strong>{tool.credits === 0 ? "Free" : `${tool.credits} credits`}</strong> per operation/session</p></div><ToolWorkspace toolKey={toolKeys[slug] ?? `converter_${slug}`} credits={tool.credits} /></section><ConverterInfo name={tool.name} input={converter?.source ?? "input"} output={converter?.target ?? "result"} /><footer className="footer">© Casebox Tools · Privacy · Terms · Contact</footer></main>; }
