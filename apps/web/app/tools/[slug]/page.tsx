import Link from "next/link";
const tools: Record<string, { name: string; credits: number; description: string }> = {
  "image-ocr": { name: "Image & OCR", credits: 8, description: "Extract text from images and scanned documents." },
  "document-conversion": { name: "PDF and document conversion", credits: 3, description: "Convert and prepare common document formats." },
  "qr-generator": { name: "QR Code Generator", credits: 15, description: "Create QR codes for links, text, and contact details." },
  "gif-creator": { name: "GIF Creator", credits: 30, description: "Create animated GIFs from your images and clips." },
  "video-generator": { name: "Video Generator", credits: 15, description: "Combine media into a downloadable video." },
  "text-to-speech": { name: "Text to Speech", credits: 4, description: "Turn text into natural-sounding audio." },
  "note-maker": { name: "Note Maker", credits: 4, description: "Create structured notes from your content." },
};
export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) { const tool = tools[(await params).slug]; if (!tool) return <main><h1>Tool not found</h1><Link href="/">Back to tools</Link></main>; return <main><Link href="/">← All tools</Link><section className="hero"><p>CASEBOX UTILITY TOOLS</p><h1>{tool.name}</h1><p>{tool.description}</p><p><strong>{tool.credits} credits</strong> per operation/session</p><button>Sign in to use this tool</button></section></main>; }
