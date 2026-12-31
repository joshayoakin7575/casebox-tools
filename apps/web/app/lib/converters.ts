export type Converter = { slug: string; name: string; source: string; target: string; category: string; description: string };
const pairs = (category: string, items: string[]): Converter[] => items.map((item) => { const [source, target] = item.split("|"); const slug = `${source.toLowerCase()}-to-${target.toLowerCase()}`; return { slug, name: `${source} to ${target}`, source, target, category, description: `Convert ${source} files into ${target} files.` }; });
export const converters: Converter[] = [
  ...pairs("Image to Document", ["Image|TXT", "JPEG|TXT", "PNG|TXT", "HEIC|TXT", "HEIF|TXT", "AVIF|TXT", "TIFF|TXT", "SVG|TXT", "JPG|DOCX", "HEIC|DOCX", "HEIF|DOCX", "AVIF|DOCX", "PNG|DOCX", "TIFF|DOCX", "JPG|XLSX", "PNG|XLSX", "AVIF|XLSX", "HEIC|XLSX", "HEIF|XLSX", "TIFF|XLSX"]),
  ...pairs("Image Format Converters", ["JPEG|PNG", "JPEG|AVIF", "JPEG|HEIC", "JPEG|SVG", "PNG|JPG", "PNG|AVIF", "PNG|SVG", "HEIC|JPG", "HEIF|JPEG", "HEIF|PNG", "HEIC|AVIF", "HEIC|SVG", "SVG|PNG", "SVG|JPEG", "SVG|HEIC", "AVIF|JPEG", "AVIF|PNG", "AVIF|HEIC", "WebP|JPEG", "WebP|PNG", "WebP|SVG"]),
  ...pairs("Image to PDF", ["JPG|PDF", "PNG|PDF", "HEIC|PDF", "HEIF|PDF", "TIFF|PDF", "AVIF|PDF", "WebP|PDF", "SVG|PDF"]),
  ...pairs("Document to Image", ["PDF|JPG", "PDF|JPEG", "PDF|PNG", "PDF|TIFF", "PDF|HEIC", "PDF|HEIF", "PDF|AVIF", "DOCX|JPG", "XLSX|JPG"]),
  ...pairs("Document Converters", ["DOCX|PDF", "TXT|PDF", "PDF|XLSX", "PDF|DOCX", "PDF|CSV", "PDF|TXT", "HTML|PDF", "PDF|HTML"]),
  { slug: "merge-pdf", name: "Merge PDF", source: "PDF", target: "PDF", category: "PDF Tools", description: "Combine multiple PDF files into one document." },
  { slug: "split-pdf", name: "Split PDF", source: "PDF", target: "PDF", category: "PDF Tools", description: "Split a PDF into selected page ranges." },
  { slug: "csv-to-json", name: "CSV to JSON", source: "CSV", target: "JSON", category: "Data Tools", description: "Convert structured CSV data into JSON." },
];
export const converterMap = Object.fromEntries(converters.map((converter) => [converter.slug, converter]));
