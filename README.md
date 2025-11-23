# 🕵️ Spy Cloud Connector

**HTTP/HTTPS Proxy transparente para inspeção de requisições - Integração SAP Cloud Connector**

[![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)](https://github.com/yourusername/spy-cloud-connector)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen.svg)](https://nodejs.org/)

---

## 📋 Índice

- [Visão Geral](#-visão-geral)
- [Funcionalidades](#-funcionalidades)
- [Arquitetura](#-arquitetura)
- [Instalação](#-instalação)
- [Configuração](#-configuração)
- [Uso](#-uso)
- [Integração com SAP Cloud Connector](#-integração-com-sap-cloud-connector)
- [Logs](#-logs)
- [Health Check](#-health-check)
- [Segurança](#-segurança)
- [Troubleshooting](#-troubleshooting)
- [Exemplos](#-exemplos)
- [Contribuindo](#-contribuindo)
- [Licença](#-licença)

---

## 🎯 Visão Geral

O **Spy Cloud Connector** é um proxy HTTP/HTTPS transparente que intercepta, inspeciona e encaminha requisições para backends configuráveis. Ele foi projetado especificamente para integração com o **SAP Cloud Connector**, permitindo a inspeção detalhada de todas as requisições que trafegam entre aplicações SAP Cloud e sistemas on-premise.

### Caso de Uso Principal

Execute este serviço na mesma máquina onde está instalado o **SAP Cloud Connector** e configure-o como **internal host**. Todas as requisições HTTP/HTTPS serão interceptadas, registradas em logs detalhados e encaminhadas para o backend real, permitindo:

- 🔍 **Debugging** de integrações SAP Cloud
- 📊 **Auditoria** de requisições e respostas
- 🐛 **Troubleshooting** de problemas de comunicação
- 📝 **Documentação** automática de APIs consumidas
- 🔐 **Análise de segurança** e conformidade

---

## ✨ Funcionalidades

### Core
- ✅ **Proxy HTTP/HTTPS transparente** - Encaminha requisições preservando métodos, headers e corpo
- ✅ **Logging estruturado** - Sistema de logs avançado com Winston
- ✅ **Rotação automática de logs** - Logs organizados por data com retenção configurável
- ✅ **Inspeção completa** - Registra requisições E respostas com todos os detalhes
- ✅ **Request correlation** - IDs únicos para rastrear requisições relacionadas
- ✅ **Suporte HTTPS** - Servidor HTTPS opcional com certificados SSL/TLS

### Logging Avançado
- 📥 **Request logging**: método, URL, headers, body, IP origem
- 📤 **Response logging**: status code, headers, body, tempo de resposta
- 💾 **Logs em arquivo**: rotação diária automática
- 🎨 **Logs coloridos no console**: melhor visualização
- 📊 **Logs estruturados em JSON**: fácil parsing e análise
- ⚡ **Modo verboso configurável**: logs detalhados ou resumidos

### Segurança e Resiliência
- 🛡️ **Helmet.js** - Headers de segurança HTTP
- 🔒 **Suporte SSL/TLS** - HTTPS opcional
- ⏱️ **Timeouts configuráveis** - Previne requisições travadas
- 🚫 **Filtro de conteúdo binário** - Evita logs enormes com imagens/vídeos
- 💪 **Error handling robusto** - Tratamento de erros do backend
- 🔄 **Graceful shutdown** - Encerramento controlado (SIGTERM/SIGINT)

### Monitoramento
- ❤️ **Health check endpoint** - `/health` com informações do serviço
- 📈 **Uptime tracking** - Tempo de atividade do serviço
- 🔍 **Debug logging** - Logs detalhados para troubleshooting

---

## 🏗️ Arquitetura

```
┌─────────────────────────┐
│  SAP Cloud Application  │
│  (Cloud)                │
└──────────┬──────────────┘
           │
           │ HTTPS
           │
           ▼
┌─────────────────────────┐
│  SAP Cloud Connector    │
│  (On-Premise)           │
└──────────┬──────────────┘
           │
           │ HTTP (configurado como internal host)
           │
           ▼
┌─────────────────────────┐
│  Spy Cloud Connector    │  ◄───── Você está aqui!
│  (Este serviço)         │
│                         │
│  • Intercepta           │
│  • Inspeciona           │
│  • Registra logs        │
│  • Encaminha            │
└──────────┬──────────────┘
           │
           │ HTTP/HTTPS
           │
           ▼
┌─────────────────────────┐
│  Backend Real           │
│  (SpyCloud API, etc)    │
└─────────────────────────┘
```

### Fluxo de Requisição

1. **Aplicação SAP Cloud** envia requisição → **SAP Cloud Connector**
2. **SAP Cloud Connector** roteia para internal host → **Spy Proxy** (porta 3009)
3. **Spy Proxy** intercepta e registra requisição completa
4. **Spy Proxy** encaminha para backend real configurado
5. **Backend** processa e retorna resposta
6. **Spy Proxy** intercepta e registra resposta completa
7. **Spy Proxy** encaminha resposta de volta → **SAP Cloud Connector**
8. **SAP Cloud Connector** retorna → **Aplicação SAP Cloud**

---

## 📦 Instalação

### Pré-requisitos

- **Node.js** >= 14.0.0
- **npm** ou **yarn**
- **SAP Cloud Connector** instalado (se for usar integração SAP)

### Passos

1. **Clone o repositório**

```bash
git clone https://github.com/yourusername/spy-cloud-connector.git
cd spy-cloud-connector
```

2. **Instale as dependências**

```bash
npm install
```

3. **Configure o ambiente**

```bash
# Copie o arquivo de exemplo
cp .env.example .env

# Edite o arquivo .env com suas configurações
nano .env  # ou use seu editor preferido
```

4. **Inicie o serviço**

```bash
npm start
```

---

## ⚙️ Configuração

### Arquivo `.env`

Copie `.env.example` para `.env` e ajuste as configurações:

```bash
# ============================================
# CONFIGURAÇÕES ESSENCIAIS
# ============================================

# Porta onde o proxy escutará (padrão: 3009)
PORT=3009

# URL do backend para onde encaminhar requisições
# Exemplos:
#   - SpyCloud API: https://api.spycloud.io
#   - Sistema interno: http://internal-api.company.local:8080
#   - Outro serviço: https://backend-service.com
TARGET_URL=https://api.spycloud.io

# ============================================
# LOGGING
# ============================================

# Nível de log: error, warn, info, debug
LOG_LEVEL=info

# Salvar logs em arquivo? (true/false)
LOG_TO_FILE=true

# Diretório dos logs
LOG_DIR=./logs

# Tamanho máximo antes da rotação (ex: 20m, 100m, 1g)
LOG_MAX_SIZE=20m

# Quantos dias manter os logs
LOG_MAX_FILES=14d

# Logs verbosos no console? (true/false)
VERBOSE_LOGGING=true

# Tamanho máximo do body para logging (bytes)
MAX_BODY_LOG_SIZE=10485760

# ============================================
# PROXY
# ============================================

# Timeout para backend (milissegundos)
PROXY_TIMEOUT=30000

# Alterar origem nas requisições (true/false)
CHANGE_ORIGIN=true

# Preservar header Host original (true/false)
PRESERVE_HOST_HDR=false

# ============================================
# SEGURANÇA (OPCIONAL)
# ============================================

# Habilitar HTTPS no proxy (true/false)
ENABLE_HTTPS=false

# Certificados SSL (apenas se ENABLE_HTTPS=true)
# SSL_CERT_PATH=./certs/server.crt
# SSL_KEY_PATH=./certs/server.key

# Aceitar certificados auto-assinados do backend
# ⚠️ APENAS PARA DESENVOLVIMENTO!
ALLOW_SELF_SIGNED_CERTS=false

# ============================================
# HEALTH CHECK
# ============================================

# Habilitar endpoint /health (true/false)
ENABLE_HEALTH_CHECK=true
```

### Configurações Importantes

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `PORT` | Porta do proxy | `3009` |
| `TARGET_URL` | Backend destino | `https://api.spycloud.io` |
| `LOG_LEVEL` | Nível de log | `info` |
| `LOG_TO_FILE` | Salvar logs em arquivo | `false` |
| `VERBOSE_LOGGING` | Logs detalhados | `true` |
| `PROXY_TIMEOUT` | Timeout (ms) | `30000` |
| `ENABLE_HTTPS` | HTTPS no proxy | `false` |

---

## 🚀 Uso

### Iniciar o Serviço

```bash
# Produção
npm start

# Desenvolvimento (com nodemon - adicione ao package.json)
npm run dev
```

### Verificar Status

```bash
# Health check
curl http://localhost:3009/health
```

**Resposta esperada:**

```json
{
  "status": "ok",
  "service": "spy-cloud-connector",
  "version": "2.0.0",
  "timestamp": "2025-01-23T10:30:00.000Z",
  "target": "https://api.spycloud.io",
  "uptime": 123.456
}
```

### Testar o Proxy

```bash
# Fazer requisição através do proxy
curl http://localhost:3009/v2/breach/catalog

# A requisição será encaminhada para:
# https://api.spycloud.io/v2/breach/catalog
```

---

## 🔗 Integração com SAP Cloud Connector

### 1. Instalar e Iniciar o Spy Proxy

Execute na mesma máquina do SAP Cloud Connector:

```bash
# Configurar .env
nano .env

# Iniciar serviço
npm start
```

### 2. Configurar Internal Host no SAP Cloud Connector

1. Acesse a interface web do SAP Cloud Connector (geralmente `https://localhost:8443`)

2. Navegue para: **Cloud To On-Premise** → **Access Control**

3. Clique em **Add** para adicionar um novo sistema

4. Preencha os dados:

```
Back-end Type: Non-SAP System
Protocol: HTTP ou HTTPS (dependendo da sua configuração)
Internal Host: localhost
Internal Port: 3009
Virtual Host: spy-connector.internal (ou nome de sua escolha)
Virtual Port: 3009
```

5. Configure **Resources Accessible On This Host**:

```
URL Path: /
Access Policy: Path and all sub-paths
```

6. Salve a configuração

### 3. Configurar Destination na SAP BTP

No SAP BTP Cockpit, crie/edite o destination:

```
Name: SpyCloudAPI (ou nome de sua escolha)
Type: HTTP
URL: http://spy-connector.internal:3009
Proxy Type: OnPremise
Authentication: (conforme necessário)
```

### 4. Testar a Integração

1. Sua aplicação SAP Cloud faz requisição para o destination
2. SAP Cloud Connector roteia para `localhost:3009` (Spy Proxy)
3. Spy Proxy registra tudo nos logs
4. Spy Proxy encaminha para o backend real
5. Resposta retorna pelo mesmo caminho

### 5. Verificar Logs

```bash
# Console
# Os logs aparecerão em tempo real

# Arquivo (se LOG_TO_FILE=true)
tail -f logs/spy-proxy-$(date +%Y-%m-%d).log
```

---

## 📝 Logs

### Formato dos Logs

#### Modo Verboso (`VERBOSE_LOGGING=true`)

```
================================================================================
📥 REQUISIÇÃO RECEBIDA [ID: 1737625800123-abc123xyz]
Timestamp: 2025-01-23T10:30:00.123Z
Método: POST
URL: /v2/breach/catalog
IP Origem: ::ffff:127.0.0.1
Headers: {
  "content-type": "application/json",
  "authorization": "Bearer eyJhbGc...",
  "user-agent": "SAP-Cloud-SDK/1.0"
}
Body da Requisição (256 bytes):
{
  "query": "example",
  "limit": 100
}
📤 RESPOSTA ENVIADA [ID: 1737625800123-abc123xyz]
Status: 200
Tempo: 145ms
Headers: {
  "content-type": "application/json",
  "x-ratelimit-remaining": "99"
}
Body da Resposta (1024 bytes):
{
  "results": [...]
}
================================================================================
POST /v2/breach/catalog → 200 (145ms) [ID: 1737625800123-abc123xyz]
```

#### Modo Resumido (`VERBOSE_LOGGING=false`)

```
2025-01-23 10:30:00 [INFO]: POST /v2/breach/catalog → 200 (145ms) [ID: 1737625800123-abc123xyz]
```

### Estrutura de Diretórios de Logs

```
logs/
├── spy-proxy-2025-01-23.log       # Logs gerais do dia
├── spy-proxy-2025-01-22.log
├── spy-proxy-error-2025-01-23.log # Apenas erros do dia
└── spy-proxy-error-2025-01-22.log
```

### Rotação de Logs

- Logs são rotacionados **diariamente**
- Arquivo separado para **erros**
- Retenção configurável (padrão: 14 dias)
- Tamanho máximo por arquivo (padrão: 20MB)

### Analisar Logs

```bash
# Ver logs do dia
tail -f logs/spy-proxy-$(date +%Y-%m-%d).log

# Buscar por ID de requisição
grep "abc123xyz" logs/spy-proxy-*.log

# Contar requisições por método
grep -E "GET|POST|PUT|DELETE" logs/spy-proxy-*.log | awk '{print $4}' | sort | uniq -c

# Ver apenas erros
tail -f logs/spy-proxy-error-$(date +%Y-%m-%d).log
```

---

## ❤️ Health Check

### Endpoint

```
GET /health
```

### Resposta

```json
{
  "status": "ok",
  "service": "spy-cloud-connector",
  "version": "2.0.0",
  "timestamp": "2025-01-23T10:30:00.000Z",
  "target": "https://api.spycloud.io",
  "uptime": 3600.5
}
```

### Uso

```bash
# cURL
curl http://localhost:3009/health

# Health check em loop (monitoramento)
watch -n 5 'curl -s http://localhost:3009/health | jq'
```

---

## 🔐 Segurança

### Boas Práticas

#### 1. **Não Expor Publicamente**
- O proxy deve rodar **apenas em rede interna**
- Use firewall para bloquear acesso externo à porta 3009
- Ideal: mesma máquina do SAP Cloud Connector

#### 2. **Proteção de Logs**
- Logs podem conter dados sensíveis (tokens, senhas, etc.)
- Configure permissões adequadas no diretório `logs/`
- Considere criptografar logs em repouso

```bash
# Restringir acesso aos logs
chmod 700 logs/
chmod 600 logs/*.log
```

#### 3. **Certificados SSL**
- Se usar HTTPS, **nunca** commite certificados no Git
- Use certificados válidos em produção
- Rotacione certificados regularmente

#### 4. **Variáveis de Ambiente**
- Nunca commite o arquivo `.env` no Git
- Use gerenciadores de segredos em produção
- Rotacione credenciais regularmente

#### 5. **Certificados Auto-Assinados**
- `ALLOW_SELF_SIGNED_CERTS=true` **APENAS** para desenvolvimento
- Em produção, use certificados válidos

### HTTPS no Proxy (Opcional)

#### Gerar Certificado Auto-Assinado (Desenvolvimento)

```bash
# Criar diretório
mkdir certs
cd certs

# Gerar chave privada
openssl genrsa -out server.key 2048

# Gerar certificado auto-assinado (válido por 365 dias)
openssl req -new -x509 -key server.key -out server.crt -days 365

# Voltar ao diretório raiz
cd ..
```

#### Configurar .env

```bash
ENABLE_HTTPS=true
SSL_CERT_PATH=./certs/server.crt
SSL_KEY_PATH=./certs/server.key
```

#### Testar

```bash
curl -k https://localhost:3009/health
```

---

## 🐛 Troubleshooting

### Problema: "ECONNREFUSED" ao encaminhar requisição

**Causa:** Backend não está acessível

**Solução:**
1. Verifique se `TARGET_URL` está correto no `.env`
2. Teste conectividade ao backend:
   ```bash
   curl -v https://api.spycloud.io
   ```
3. Verifique firewall e DNS

### Problema: "ETIMEDOUT" nas requisições

**Causa:** Timeout muito baixo ou backend lento

**Solução:**
1. Aumente `PROXY_TIMEOUT` no `.env`:
   ```bash
   PROXY_TIMEOUT=60000  # 60 segundos
   ```
2. Reinicie o serviço

### Problema: Logs não são salvos em arquivo

**Causa:** `LOG_TO_FILE` não está configurado ou diretório sem permissão

**Solução:**
1. Verifique `.env`:
   ```bash
   LOG_TO_FILE=true
   LOG_DIR=./logs
   ```
2. Verifique permissões:
   ```bash
   mkdir -p logs
   chmod 755 logs
   ```

### Problema: "Cannot find module"

**Causa:** Dependências não instaladas

**Solução:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### Problema: SAP Cloud Connector não conecta ao proxy

**Causa:** Configuração incorreta do internal host

**Solução:**
1. No SAP Cloud Connector, verifique:
   - Internal Host: `localhost` (se na mesma máquina)
   - Internal Port: `3009` (ou porta configurada)
   - Protocol: `HTTP` (ou `HTTPS` se habilitado)

2. Teste diretamente:
   ```bash
   curl http://localhost:3009/health
   ```

### Problema: Certificado SSL inválido

**Causa:** Certificado auto-assinado ou expirado

**Solução (Desenvolvimento):**
```bash
ALLOW_SELF_SIGNED_CERTS=true
```

**Solução (Produção):**
- Use certificados válidos de CA confiável

---

## 📚 Exemplos

### Exemplo 1: Proxy para SpyCloud API

**.env:**
```bash
PORT=3009
TARGET_URL=https://api.spycloud.io
LOG_TO_FILE=true
VERBOSE_LOGGING=true
```

**Uso:**
```bash
# Via proxy
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:3009/v2/breach/catalog

# Será encaminhado para:
# https://api.spycloud.io/v2/breach/catalog
```

### Exemplo 2: Proxy para API Interna

**.env:**
```bash
PORT=8080
TARGET_URL=http://internal-api.company.local:3000
LOG_LEVEL=debug
VERBOSE_LOGGING=true
```

### Exemplo 3: Proxy HTTPS com Certificado

**.env:**
```bash
PORT=443
TARGET_URL=https://backend-service.com
ENABLE_HTTPS=true
SSL_CERT_PATH=./certs/production.crt
SSL_KEY_PATH=./certs/production.key
LOG_TO_FILE=true
```

### Exemplo 4: Múltiplas Instâncias (Diferentes Backends)

```bash
# Instância 1 - SpyCloud
PORT=3009 TARGET_URL=https://api.spycloud.io npm start

# Instância 2 - API Interna
PORT=3010 TARGET_URL=http://internal-api.local npm start
```

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

### Guidelines

- Mantenha o código limpo e bem documentado
- Adicione testes para novas funcionalidades
- Atualize a documentação conforme necessário
- Siga as boas práticas de segurança

---

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

## 📞 Suporte

- **Issues:** [GitHub Issues](https://github.com/yourusername/spy-cloud-connector/issues)
- **Documentação:** Este README
- **Autor:** Leandro

---

## 🙏 Agradecimentos

- [Express.js](https://expressjs.com/) - Framework web
- [http-proxy-middleware](https://github.com/chimurai/http-proxy-middleware) - Middleware de proxy
- [Winston](https://github.com/winstonjs/winston) - Logging
- [Helmet.js](https://helmetjs.github.io/) - Segurança HTTP

---

**Desenvolvido com ❤️ para facilitar debugging e integração com SAP Cloud Connector**
