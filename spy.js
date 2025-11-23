/**
 * SPY CLOUD CONNECTOR - HTTP/HTTPS Proxy com Inspeção de Requisições
 *
 * Este proxy transparente intercepta, inspeciona e encaminha requisições HTTP/HTTPS
 * para integração com SAP Cloud Connector como internal host.
 *
 * Funcionalidades:
 * - Intercepta e registra todas as requisições HTTP/HTTPS
 * - Encaminha requisições para o backend configurado
 * - Logging estruturado com Winston (console + arquivo)
 * - Rotação automática de logs
 * - Health check endpoint
 * - Suporte a HTTPS (opcional)
 *
 * @author Leandro
 * @version 2.0.0
 */

require('dotenv').config();
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// ============================================
// CONFIGURAÇÕES
// ============================================

const CONFIG = {
    port: process.env.PORT || 3009,
    targetUrl: process.env.TARGET_URL || 'https://api.spycloud.io',
    logLevel: process.env.LOG_LEVEL || 'info',
    logToFile: process.env.LOG_TO_FILE === 'true',
    logDir: process.env.LOG_DIR || './logs',
    logMaxSize: process.env.LOG_MAX_SIZE || '20m',
    logMaxFiles: process.env.LOG_MAX_FILES || '14d',
    proxyTimeout: parseInt(process.env.PROXY_TIMEOUT) || 30000,
    verboseLogging: process.env.VERBOSE_LOGGING !== 'false',
    maxBodyLogSize: parseInt(process.env.MAX_BODY_LOG_SIZE) || 10485760, // 10MB
    enableHttps: process.env.ENABLE_HTTPS === 'true',
    sslCertPath: process.env.SSL_CERT_PATH,
    sslKeyPath: process.env.SSL_KEY_PATH,
    allowSelfSignedCerts: process.env.ALLOW_SELF_SIGNED_CERTS === 'true',
    changeOrigin: process.env.CHANGE_ORIGIN !== 'false',
    preserveHostHdr: process.env.PRESERVE_HOST_HDR === 'true',
    customHeaders: process.env.CUSTOM_HEADERS ? JSON.parse(process.env.CUSTOM_HEADERS) : {},
    enableHealthCheck: process.env.ENABLE_HEALTH_CHECK !== 'false'
};

// ============================================
// CONFIGURAÇÃO DE LOGGING
// ============================================

// Criar diretório de logs se não existir
if (CONFIG.logToFile && !fs.existsSync(CONFIG.logDir)) {
    fs.mkdirSync(CONFIG.logDir, { recursive: true });
}

// Formato customizado para logs
const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.printf(({ timestamp, level, message, stack, ...metadata }) => {
        let msg = `${timestamp} [${level.toUpperCase()}]: ${message}`;

        // Adicionar metadata se existir
        if (Object.keys(metadata).length > 0) {
            msg += `\n${JSON.stringify(metadata, null, 2)}`;
        }

        // Adicionar stack trace se existir
        if (stack) {
            msg += `\n${stack}`;
        }

        return msg;
    })
);

// Configurar transportes do Winston
const transports = [
    new winston.transports.Console({
        format: winston.format.combine(
            winston.format.colorize(),
            logFormat
        )
    })
];

// Adicionar rotação de logs em arquivo se habilitado
if (CONFIG.logToFile) {
    transports.push(
        new DailyRotateFile({
            filename: path.join(CONFIG.logDir, 'spy-proxy-%DATE%.log'),
            datePattern: 'YYYY-MM-DD',
            maxSize: CONFIG.logMaxSize,
            maxFiles: CONFIG.logMaxFiles,
            format: logFormat
        })
    );

    transports.push(
        new DailyRotateFile({
            filename: path.join(CONFIG.logDir, 'spy-proxy-error-%DATE%.log'),
            datePattern: 'YYYY-MM-DD',
            level: 'error',
            maxSize: CONFIG.logMaxSize,
            maxFiles: CONFIG.logMaxFiles,
            format: logFormat
        })
    );
}

// Criar logger
const logger = winston.createLogger({
    level: CONFIG.logLevel,
    transports: transports,
    exitOnError: false
});

// ============================================
// STREAM PARA MORGAN (HTTP REQUEST LOGGER)
// ============================================

const morganStream = {
    write: (message) => {
        logger.info(message.trim());
    }
};

// ============================================
// FUNÇÕES AUXILIARES
// ============================================

/**
 * Trunca texto grande para logging
 */
function truncateForLog(text, maxSize = CONFIG.maxBodyLogSize) {
    if (!text) return '';
    if (text.length <= maxSize) return text;
    return text.substring(0, maxSize) + `\n... [TRUNCADO - ${text.length} bytes total]`;
}

/**
 * Verifica se o conteúdo é binário
 */
function isBinaryContent(headers) {
    const contentType = headers['content-type'] || '';
    const binaryTypes = ['image/', 'video/', 'audio/', 'application/octet-stream', 'application/pdf'];
    return binaryTypes.some(type => contentType.includes(type));
}

/**
 * Gera ID único para correlação de requisições
 */
function generateRequestId() {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ============================================
// CONFIGURAÇÃO DO EXPRESS
// ============================================

const app = express();

// Middleware de segurança
app.use(helmet({
    contentSecurityPolicy: false, // Desabilitar CSP para proxy
    crossOriginEmbedderPolicy: false
}));

// Compressão de respostas
app.use(compression());

// Adicionar request ID a cada requisição
app.use((req, res, next) => {
    req.id = generateRequestId();
    res.setHeader('X-Request-ID', req.id);
    next();
});

// Health check endpoint (ANTES de qualquer outro middleware)
if (CONFIG.enableHealthCheck) {
    app.get('/health', (req, res) => {
        res.status(200).json({
            status: 'ok',
            service: 'spy-cloud-connector',
            version: '2.0.0',
            timestamp: new Date().toISOString(),
            target: CONFIG.targetUrl,
            uptime: process.uptime()
        });
    });
}

// Logging HTTP com Morgan (formato básico)
if (CONFIG.verboseLogging) {
    app.use(morgan('[:date[iso]] :method :url :status :res[content-length] - :response-time ms', {
        stream: morganStream
    }));
}

// ============================================
// CONFIGURAÇÃO DO PROXY
// ============================================

// Configuração do proxy HTTP
const proxyOptions = {
    target: CONFIG.targetUrl,
    changeOrigin: CONFIG.changeOrigin,
    preserveHeaderKeyCase: true,
    timeout: CONFIG.proxyTimeout,
    proxyTimeout: CONFIG.proxyTimeout,

    // Log antes de enviar a requisição
    onProxyReq: (proxyReq, req, res) => {
        const startTime = Date.now();
        req._startTime = startTime;

        // Log da requisição
        if (CONFIG.verboseLogging) {
            logger.info('='.repeat(80));
            logger.info(`📥 REQUISIÇÃO RECEBIDA [ID: ${req.id}]`);
            logger.info(`Timestamp: ${new Date().toISOString()}`);
            logger.info(`Método: ${req.method}`);
            logger.info(`URL: ${req.url}`);
            logger.info(`IP Origem: ${req.ip}`);
            logger.info(`Headers:\n${JSON.stringify(req.headers, null, 2)}`);

            // Log do body se foi capturado
            if (req._parsedBody) {
                const bodyData = JSON.stringify(req._parsedBody);
                logger.info(`Body da Requisição (${bodyData.length} bytes):`);
                logger.info(truncateForLog(bodyData));
            }
        }

        // Adicionar headers customizados se configurados
        Object.keys(CONFIG.customHeaders).forEach(key => {
            proxyReq.setHeader(key, CONFIG.customHeaders[key]);
        });

        // Preservar ou não o header Host
        if (!CONFIG.preserveHostHdr) {
            proxyReq.setHeader('Host', new URL(CONFIG.targetUrl).host);
        }

        logger.debug(`Encaminhando requisição para: ${CONFIG.targetUrl}${req.url}`);
    },

    // Handler de resposta do backend
    onProxyRes: (proxyRes, req, res) => {
        const duration = Date.now() - (req._startTime || Date.now());

        logger.debug(`Resposta recebida do backend: ${proxyRes.statusCode}`);

        // Capturar o body da resposta
        let responseBody = [];

        proxyRes.on('data', (chunk) => {
            responseBody.push(chunk);
        });

        proxyRes.on('end', () => {
            const body = Buffer.concat(responseBody);

            if (CONFIG.verboseLogging) {
                logger.info(`📤 RESPOSTA ENVIADA [ID: ${req.id}]`);
                logger.info(`Status: ${proxyRes.statusCode}`);
                logger.info(`Tempo: ${duration}ms`);
                logger.info(`Headers:\n${JSON.stringify(proxyRes.headers, null, 2)}`);

                if (body.length > 0 && !isBinaryContent(proxyRes.headers)) {
                    const bodyStr = body.toString('utf-8');
                    logger.info(`Body da Resposta (${body.length} bytes):`);
                    logger.info(truncateForLog(bodyStr));
                } else if (body.length > 0) {
                    logger.info(`Body da Resposta: [CONTEÚDO BINÁRIO - ${body.length} bytes]`);
                }

                logger.info('='.repeat(80));
            }

            // Log resumido sempre
            logger.info(`${req.method} ${req.url} → ${proxyRes.statusCode} (${duration}ms) [ID: ${req.id}]`);
        });
    },

    // Handler de erros
    onError: (err, req, res) => {
        logger.error(`Erro no proxy [ID: ${req.id}]:`, {
            message: err.message,
            code: err.code,
            stack: err.stack,
            url: req.url,
            method: req.method
        });

        if (!res.headersSent) {
            res.status(502).json({
                error: 'Erro ao encaminhar requisição',
                message: err.message,
                requestId: req.id,
                timestamp: new Date().toISOString()
            });
        }
    }
};

// Aceitar certificados auto-assinados se configurado (apenas para desenvolvimento!)
if (CONFIG.allowSelfSignedCerts) {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    logger.warn('⚠️  ATENÇÃO: Certificados auto-assinados estão sendo aceitos! Não usar em produção!');
}

// Criar proxy middleware uma única vez
const proxy = createProxyMiddleware(proxyOptions);

// Aplicar proxy middleware para todas as rotas (exceto /health)
app.use('/', (req, res, next) => {
    if (req.path === '/health' && CONFIG.enableHealthCheck) {
        return next();
    }
    proxy(req, res, next);
});

// ============================================
// TRATAMENTO DE ERROS GLOBAL
// ============================================

app.use((err, req, res, next) => {
    logger.error('Erro não tratado:', {
        message: err.message,
        stack: err.stack,
        url: req.url,
        method: req.method,
        requestId: req.id
    });

    if (!res.headersSent) {
        res.status(500).json({
            error: 'Erro interno do servidor',
            message: err.message,
            requestId: req.id,
            timestamp: new Date().toISOString()
        });
    }
});

// ============================================
// INICIALIZAÇÃO DO SERVIDOR
// ============================================

let server;

if (CONFIG.enableHttps) {
    // Servidor HTTPS
    if (!CONFIG.sslCertPath || !CONFIG.sslKeyPath) {
        logger.error('❌ HTTPS habilitado mas certificados não configurados!');
        logger.error('Configure SSL_CERT_PATH e SSL_KEY_PATH no arquivo .env');
        process.exit(1);
    }

    try {
        const httpsOptions = {
            cert: fs.readFileSync(CONFIG.sslCertPath),
            key: fs.readFileSync(CONFIG.sslKeyPath)
        };

        server = https.createServer(httpsOptions, app);
        logger.info('🔒 Modo HTTPS habilitado');
    } catch (error) {
        logger.error('❌ Erro ao carregar certificados SSL:', error.message);
        process.exit(1);
    }
} else {
    // Servidor HTTP
    server = http.createServer(app);
}

// Iniciar servidor
server.listen(CONFIG.port, () => {
    logger.info('='.repeat(80));
    logger.info('🕵️  SPY CLOUD CONNECTOR - Proxy de Inspeção Iniciado!');
    logger.info('='.repeat(80));
    logger.info(`📡 Escutando em: ${CONFIG.enableHttps ? 'https' : 'http'}://localhost:${CONFIG.port}`);
    logger.info(`🎯 Target Backend: ${CONFIG.targetUrl}`);
    logger.info(`📝 Log Level: ${CONFIG.logLevel}`);
    logger.info(`💾 Log em arquivo: ${CONFIG.logToFile ? 'Sim → ' + CONFIG.logDir : 'Não'}`);
    logger.info(`🔍 Logging verboso: ${CONFIG.verboseLogging ? 'Sim' : 'Não'}`);
    logger.info(`⏱️  Timeout: ${CONFIG.proxyTimeout}ms`);
    if (CONFIG.enableHealthCheck) {
        logger.info(`❤️  Health check: ${CONFIG.enableHttps ? 'https' : 'http'}://localhost:${CONFIG.port}/health`);
    }
    logger.info('='.repeat(80));
    logger.info('✅ Pronto para interceptar requisições!');
    logger.info('');
});

// ============================================
// TRATAMENTO DE SINAIS DE ENCERRAMENTO
// ============================================

process.on('SIGTERM', () => {
    logger.info('📴 Sinal SIGTERM recebido. Encerrando graciosamente...');
    server.close(() => {
        logger.info('✅ Servidor encerrado com sucesso');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    logger.info('\n📴 Sinal SIGINT recebido (Ctrl+C). Encerrando...');
    server.close(() => {
        logger.info('✅ Servidor encerrado com sucesso');
        process.exit(0);
    });
});

// Tratamento de exceções não capturadas
process.on('uncaughtException', (error) => {
    logger.error('❌ Exceção não capturada:', {
        message: error.message,
        stack: error.stack
    });
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    logger.error('❌ Promise rejection não tratada:', {
        reason: reason,
        promise: promise
    });
});
