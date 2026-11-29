import fs from 'fs/promises';

export interface ReadPdfResult {
  info: any;
  pages: number;
  text: string;
}

// Configuration - always enable PDF parsing by default
const ENABLE_PDF_PARSING = true;

export default async function readPdf(
  filePath: string
): Promise<ReadPdfResult> {
  // If PDF parsing is disabled, return empty result
  if (!ENABLE_PDF_PARSING) {
    console.log('PDF parsing is disabled');
    return {
      text: '',
      pages: 0,
      info: {},
    };
  }

  try {
    // Check if file exists
    await fs.access(filePath);

    // Read file buffer
    const dataBuffer = await fs.readFile(filePath);

    try {
      // Try dynamic import of pdf-parse
      const pdfParse = (await import('pdf-parse')).default;

      // Parse PDF
      const parsed = await pdfParse(dataBuffer);

      return {
        text: parsed.text || '',
        pages: parsed.numpages || 0,
        info: parsed.info || {},
      };
    } catch (pdfError) {
      console.warn('pdf-parse failed, using fallback:', pdfError);

      // Use fallback method
      return await fallbackPdfParse(filePath);
    }
  } catch (error) {
    console.error('Error reading PDF:', error);

    // Return empty result instead of throwing
    return {
      text: '',
      pages: 0,
      info: {},
    };
  }
}

// Fallback PDF parsing without external dependencies
async function fallbackPdfParse(filePath: string): Promise<ReadPdfResult> {
  try {
    const buffer = await fs.readFile(filePath);

    // Simple text extraction from PDF buffer
    // This is a basic implementation - for production, consider using a more robust library
    const text = buffer.toString('utf8', 0, Math.min(buffer.length, 10000));

    // Extract basic info
    const info = {
      title: 'Unknown',
      author: 'Unknown',
      subject: 'Unknown',
      creator: 'Unknown',
      producer: 'Unknown',
      creationDate: new Date().toISOString(),
    };

    return {
      text: text.substring(0, 1000), // Limit text length
      pages: 1, // Default to 1 page
      info,
    };
  } catch (error) {
    console.error('Fallback PDF parsing failed:', error);
    return {
      text: '',
      pages: 0,
      info: {},
    };
  }
}

// Variant 1:
// import fs from 'fs/promises';
// import pdfParse from 'pdf-parse';

// export interface ReadPdfResult {
//   text: string;
//   numPages: number;
// }

// export default async function readPdf(
//   filePath: string
// ): Promise<ReadPdfResult> {
//   // Datei einlesen
//   const dataBuffer = await fs.readFile(filePath);
//   // PDF parsen
//   const parsed = await pdfParse(dataBuffer);
//   return {
//     text: parsed.text,
//     numPages: parsed.numpages,
//   };
// }

// Variant 2:
// // Use dynamic import for pdf-parse to work with ES module syntax
// const pdfParse = (await import('pdf-parse')).default;
//
// async function readPdf(uri: string) {
//   console.log('Reading PDF from: ', uri);
//
//   try {
//     const buffer = fs.readFileSync(uri);
//     const data = await pdfParse(buffer);
//
//     // Optionally log details like number of pages or other info
//     // console.log(data.numpages);
//     // console.log(data.info);
//
//     return data;
//   } catch (error) {
//     console.error('Error reading PDF:', error);
//     throw new Error('Failed to parse PDF');
//   }
// }
