import fs from 'fs/promises';
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";
import path from "path";

// import { createRequire } from 'module';

// const require = createRequire(import.meta.url);
// const pdf = require('pdf-parse');

/**
 * Extract text from PDF file
 * @param {string} filePath - Path to the PDF file
 * @returns {Promise<{text: string, numPages: number}>}
 */

export const extractTextFromPDF = async (filePath) => {
    try {
        const dataBuffer = await fs.readFile(filePath);

        // pdf-parse expects a Uint8Array, not a Buffer
        const parser = new PDFParse(new Uint8Array(dataBuffer));
        const data = await parser.getText();

        return {
            text: data.text,
            numPages: data.numpages,
            info: data.info
        };
    } catch (error) {
        console.error('PDF parsing error:', error);
        throw new Error('Failed to extract text from PDF');
    }
};


/**
 * Extract text from DOCX file
 * @param {string} filePath - Path to the DOCX file
 * @returns {Promise<{text: string}>}
 */

export const extractTextFromDOCX = async (filePath) => {
    try {
        const result = await mammoth.extractRawText({
            path: filePath
        });

        return {
            text: result.value
        };
    } catch (error) {
        console.error('DOCX parsing error:', error);
        throw new Error('Failed to extract text from DOCX');
    }
};


/**
 * Extract text based on file extension
 * Supports both PDF and DOCX
 */

export const extractTextFromDocument = async (filePath) => {
    const extension = path.extname(filePath).toLowerCase();

    if (extension === '.pdf') {
        return await extractTextFromPDF(filePath);
    }

    if (extension === '.docx') {
        return await extractTextFromDOCX(filePath);
    }

    throw new Error('Unsupported document type');
};