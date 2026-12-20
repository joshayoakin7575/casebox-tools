create table if not exists credit_ledger (
  id uuid primary key default gen_random_uuid(), clerk_user_id text not null references users(clerk_user_id),
  allocation_id uuid references credit_allocations(id), event_type text not null,
  credits integer not null, reference text, metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(), clerk_user_id text not null references users(clerk_user_id),
  plan text not null, status text not null, payment_reference text unique, starts_at timestamptz not null,
  renews_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists tool_tariffs (
  tool_key text primary key, credits integer not null check (credits > 0), active boolean not null default true, updated_at timestamptz not null default now()
);
insert into tool_tariffs(tool_key,credits) values
 ('ocr',8),('image_document_conversion',10),('jpeg_png_conversion',1),('heic_jpg',2),('svg_png',2),
 ('jpg_pdf',1),('tiff_pdf',2),('pdf_jpg',3),('word_jpg',4),('excel_jpg',4),('word_pdf',3),
 ('pdf_excel',6),('pdf_csv',6),('pdf_text',3),('html_pdf',3),('pdf_html',4),('merge_pdf',2),
 ('split_pdf',2),('csv_json',1),('qr_generator',15),('gif_creator',30),('video_generator',15),
 ('text_to_speech',4),('note_maker',4)
on conflict (tool_key) do update set credits=excluded.credits;
create table if not exists processing_jobs (
  id uuid primary key default gen_random_uuid(), clerk_user_id text not null references users(clerk_user_id),
  tool_key text not null references tool_tariffs(tool_key), status text not null default 'queued',
  reserved_credits integer not null, input_key text, output_key text, error text, created_at timestamptz not null default now(),
  started_at timestamptz, completed_at timestamptz
);
create index if not exists processing_jobs_user_idx on processing_jobs(clerk_user_id,created_at desc);
