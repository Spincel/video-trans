import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  summarizeSessionTranscript,
  semanticSearchTranscripts,
  autoTranscribeAndIdentifySpeakers,
  scanAndCatalogNextcloudUrl
} from './src/server/geminiService.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API endpoints
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // AI Summarizer route
  app.post('/api/ai/summarize', async (req, res) => {
    try {
      const { transcriptText, title } = req.body;
      if (!transcriptText) {
        return res.status(400).json({ error: 'Falta el texto de la transcripción' });
      }
      const summary = await summarizeSessionTranscript(transcriptText, title || 'Sesión del Congreso');
      res.json({ summary });
    } catch (error: any) {
      console.error('Error in /api/ai/summarize:', error);
      res.status(500).json({ error: error?.message || 'Error al generar el resumen con IA' });
    }
  });

  // AI Semantic Search route
  app.post('/api/ai/search', async (req, res) => {
    try {
      const { query, events } = req.body;
      if (!query) {
        return res.status(400).json({ error: 'Falta la consulta de búsqueda' });
      }
      const answer = await semanticSearchTranscripts(query, events || []);
      res.json({ answer });
    } catch (error: any) {
      console.error('Error in /api/ai/search:', error);
      res.status(500).json({ error: error?.message || 'Error al ejecutar búsqueda semántica' });
    }
  });

  // AI Auto Transcribe & Speaker Identification route
  app.post('/api/ai/transcribe', async (req, res) => {
    try {
      const { textSnippet, knownDeputies } = req.body;
      if (!textSnippet) {
        return res.status(400).json({ error: 'Falta el fragmento a transcribir' });
      }
      const segments = await autoTranscribeAndIdentifySpeakers(textSnippet, knownDeputies || []);
      res.json({ segments });
    } catch (error: any) {
      console.error('Error in /api/ai/transcribe:', error);
      res.status(500).json({ error: error?.message || 'Error al transcribir e identificar hablantes' });
    }
  });

  // Nextcloud Auto-Scan & Cataloging route
  app.post('/api/nextcloud/auto-scan', async (req, res) => {
    try {
      const { nextcloudUrl, knownDeputies } = req.body;
      const targetUrl = nextcloudUrl || 'https://nube.congresonayarit.gob.mx/index.php/apps/files/?dir=/respaldo-mp4&fileid=895287';
      const scannedVideos = await scanAndCatalogNextcloudUrl(targetUrl, knownDeputies || []);
      res.json({ success: true, url: targetUrl, videos: scannedVideos });
    } catch (error: any) {
      console.error('Error in /api/nextcloud/auto-scan:', error);
      res.status(500).json({ error: error?.message || 'Error al escanear y catalogar videos de la nube' });
    }
  });

  // Vite middleware or static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor iniciado en http://0.0.0.0:${PORT}`);
  });
}

startServer();
