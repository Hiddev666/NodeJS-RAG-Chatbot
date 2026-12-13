import { PDFParse } from "pdf-parse";
import { pool } from "./db.mjs";
import { v4 } from "uuid";
import { embedText } from "./embeddings.mjs";

const chunkText = (text, chunkSize = 500, overlap = 50) => {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.slice(start, end).trim());
    start += chunkSize - overlap;
  }

  return chunks.filter(chunk => chunk.length > 50);
}

const ingestDocument = async (buffer, filename) => {
  const parser = new PDFParse({ data: buffer });
  const { text } = await parser.getText();
  await parser.destroy();

  const chunks = chunkText(text);

  console.log(`Processing ${chunks.length} chunks from ${filename}`);

  for (const chunk of chunks) {
    const embedding = await embedText(chunk);

    await pool.query(
      `INSERT INTO documents (id, content, source, embedding) VALUES ($1, $2, $3, $4::vector)`,
      [v4(), chunk, filename, JSON.stringify(embedding)]
    );
  }

  return chunks.length;
}

export {ingestDocument}
