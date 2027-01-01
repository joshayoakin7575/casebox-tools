import Link from "next/link";
import { AccountActions } from "./components/account-actions";
import { converters, converterCategories } from "./lib/converters";

const imageCategoryNames = ["Image to Document", "Image Format Converters", "Image to PDF"];
const documentCategoryNames = ["Document to Image", "Document Converters", "PDF Tools", "Data Tools"];
const creative = [
  ["QR Code Generator", "qr-generator", "⌁", "Create QR codes for links, text, and contact details."],
  ["GIF Creator", "gif-creator", "◉", "Turn moments into animated GIFs."],
  ["Video Generator", "video-generator", "▶", "Combine media into polished videos."],
];
const writing = [
  ["Text to Speech", "text-to-speech", "◌", "Prepare writing for spoken audio."],
  ["Word Counter & Keyword Density", "counter", "#", "Measure six writing statistics and keyword density."],
  ["Similarity Checker", "similarity", "⇄", "Compare four texts and inspect shared phrases."],
  ["Note Maker", "note-maker", "✎", "Create structured notes for your audience."],
];

function ConverterCards({ categoryName }: { categoryName: string }) {
  const category = converterCategories.find((item) => item.title === categoryName);
  if (!category) return null;
  return <div className="home-tool-group"><h3>{category.title}</h3><p>{category.description}</p><div className="grid">{category.converterSlugs.map((slug) => {
    const converter = converters.find((item) => item.slug === slug);
    return converter ? <Link className="card" href={`/tools/${slug}`} key={slug}><span className="card-icon">▣</span><h2>{converter.title}</h2><p>{converter.description}</p><span className="tool-link">Open tool →</span></Link> : null;
  })}</div></div>;
}

export default function Home() {
  return <main>
    <nav className="nav"><Link href="/" className="brand">casebox<span>tools</span></Link><div className="navlinks"><a href="#tools">Tools</a><a href="#how">How it works</a><Link href="/tools">Full catalogue</Link></div><AccountActions /></nav>
    <section className="hero"><p className="eyebrow">YOUR DIGITAL TOOLKIT</p><h1>Make more. Move faster.</h1><p>One focused workspace for conversions, creativity and productivity—simple tools powered by one unified credit wallet.</p><div className="actions"><AccountActions /><a className="button secondary" href="#tools">Explore tools ↓</a></div></section>
    <section id="tools"><div className="section-heading"><div><p className="eyebrow">BUILT FOR YOUR WORKFLOW</p><h2>Find the right tool.</h2></div><Link href="/tools" className="button secondary">Browse full catalogue →</Link></div>
      <div className="home-category"><h2>Image tools</h2>{imageCategoryNames.map((name) => <ConverterCards categoryName={name} key={name} />)}</div>
      <div className="home-category"><h2>Document tools</h2>{documentCategoryNames.map((name) => <ConverterCards categoryName={name} key={name} />)}</div>
      <div className="home-category"><h2>Creative tools</h2><div className="grid">{creative.map(([name, slug, icon, description]) => <Link className="card" href={`/tools/${slug}`} key={slug}><span className="card-icon">{icon}</span><h2>{name}</h2><p>{description}</p><span className="tool-link">Open tool →</span></Link>)}</div></div>
      <div className="home-category"><h2>Writing and productivity</h2><div className="grid">{writing.map(([name, slug, icon, description]) => <Link className="card" href={slug === "counter" || slug === "similarity" ? `/${slug}` : `/tools/${slug}`} key={slug}><span className="card-icon">{icon}</span><h2>{name}</h2><p>{description}</p><span className="tool-link">Open tool →</span></Link>)}</div></div>
    </section><p className="footer">© Casebox Tools · One wallet. Many possibilities.</p>
  </main>;
}
