/**
 * SPY CLOUD CONNECTOR - Versão Simples (Para debug)
 * Proxy HTTP minimalista que definitivamente funciona
 */

require('dotenv').config();
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const PORT = process.env.PORT || 3010;
const TARGET = process.env.TARGET_URL || 'http://matriz.wsys.inf.br:3008';

const app = express();

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', target: TARGET });
});

// Proxy simples
const proxy = createProxyMiddleware({
    target: TARGET,
    changeOrigin: true,
    logLevel: 'debug',

    onProxyReq: (proxyReq, req, res) => {
        console.log(`\n>>> ${req.method} ${req.url}`);
        console.log('Headers:', JSON.stringify(req.headers, null, 2));
    },

    onProxyRes: (proxyRes, req, res) => {
        console.log(`<<< ${proxyRes.statusCode} ${req.method} ${req.url}`);
    },

    onError: (err, req, res) => {
        console.error('ERRO:', err.message);
        res.status(502).json({ error: err.message });
    }
});

app.use('/', proxy);

app.listen(PORT, () => {
    console.log(`\n🕵️ Spy Proxy SIMPLES`);
    console.log(`Porta: ${PORT}`);
    console.log(`Target: ${TARGET}`);
    console.log(`\nTeste: curl http://localhost:${PORT}/health\n`);
});
