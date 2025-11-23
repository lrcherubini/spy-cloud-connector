# 🚀 Guia Rápido de Início

## ✅ O Projeto Foi Revisado com Sucesso!

### 📋 O Que Mudou?

#### Antes (v1.0.0)
- ❌ Apenas registrava requisições (não encaminhava)
- ❌ Logs básicos no console
- ❌ Sem configuração
- ❌ Sem rotação de logs
- ❌ Resposta fixa: `{"status": "Recebido pelo Espião"}`

#### Agora (v2.0.0)
- ✅ **Proxy transparente** - Intercepta E encaminha requisições
- ✅ **Logging avançado** - Winston com rotação diária
- ✅ **Configuração via .env** - Totalmente configurável
- ✅ **Health check** - Endpoint `/health` para monitoramento
- ✅ **Logs em arquivo** - Persistência com rotação automática
- ✅ **Suporte HTTPS** - Opcional
- ✅ **Error handling** - Tratamento robusto de erros
- ✅ **Request correlation** - IDs únicos para rastrear requisições
- ✅ **Resposta real do backend** - Retorna o que o backend responder

---

## 🎯 Como Testar AGORA

### 1. Iniciar o Servidor

```bash
# Modo produção (node)
npm start

# OU modo desenvolvimento (nodemon - reinicia automaticamente ao salvar)
npm run dev
```

**Saída esperada:**
```
================================================================================
🕵️  SPY CLOUD CONNECTOR - Proxy de Inspeção Iniciado!
================================================================================
📡 Escutando em: http://localhost:3009
🎯 Target Backend: http://matriz.wsys.inf.br:3008
📝 Log Level: info
💾 Log em arquivo: Sim → ./logs
🔍 Logging verboso: Sim
⏱️  Timeout: 30000ms
❤️  Health check: http://localhost:3009/health
================================================================================
✅ Pronto para interceptar requisições!
```

### 2. Testar com cURL (Terminal)

```bash
# Teste 1: Health Check
curl http://localhost:3009/health

# Teste 2: Sua requisição de teste (POST com JSON nulo)
curl http://localhost:3009/clientefornecedor \
  --request POST \
  --header 'Content-Type: application/json' \
  --data '{
  "clienteFornecedor": {
    "cd_clifor": null,
    "nm_clifor": null,
    "tp_pessoa": null,
    "cd_condfiscal_clifor": null,
    "st_transportadora": null,
    "st_fornecedor": null,
    "st_registro": null,
    "pessoafisica": {
      "nr_cpf": null,
      "email": null,
      "nr_rg": null,
      "orgaoesp": null,
      "dt_nascimento": null,
      "nm_conjuge": null,
      "cpf_conjuge": null,
      "rg_conjuge": null,
      "dt_nascconjuge": null,
      "orgaoespconj": null
    },
    "pessoajuridica": {
      "dt_aberturafirma": null,
      "nr_cnpj": null,
      "nm_razaosocial": null,
      "email": null,
      "nm_contato": null,
      "nm_fantasia": null
    },
    "enderecos": [
      {
        "cd_endereco": null,
        "ds_endereco": null,
        "cd_cidade": null,
        "cd_pais": null,
        "numero": null,
        "bairro": null,
        "cep": null,
        "insc_estadual": null,
        "indiedest": null,
        "st_registro": null
      }
    ]
  }
}'
```

### 3. Testar com VS Code REST Client (Recomendado)

1. **Instale a extensão REST Client** no VS Code:
   - Pressione `Ctrl+P`
   - Digite: `ext install humao.rest-client`
   - Pressione Enter

2. **Abra o arquivo `request.http`** que foi criado no projeto

3. **Clique em "Send Request"** acima de qualquer requisição

4. **Veja os logs em tempo real** no terminal onde o servidor está rodando

---

## 📝 O Que Observar nos Logs

### No Console (Terminal onde rodou npm start):

```
================================================================================
📥 REQUISIÇÃO RECEBIDA [ID: 1737625800123-abc123xyz]
Timestamp: 2025-11-23T14:30:00.123Z
Método: POST
URL: /clientefornecedor
IP Origem: ::1
Headers: {
  "content-type": "application/json",
  "user-agent": "curl/8.0.0",
  "accept": "*/*",
  "host": "localhost:3009"
}
Body da Requisição (1234 bytes):
{
  "clienteFornecedor": {
    "cd_clifor": null,
    ...
  }
}
📤 RESPOSTA ENVIADA [ID: 1737625800123-abc123xyz]
Status: 400
Tempo: 145ms
Headers: {
  "content-type": "application/json",
  "connection": "keep-alive"
}
Body da Resposta (85 bytes):
{
  "error": "Bad Request",
  "message": "Validation failed"
}
================================================================================
POST /clientefornecedor → 400 (145ms) [ID: 1737625800123-abc123xyz]
```

### Nos Arquivos de Log (./logs/):

```bash
# Ver logs em tempo real
tail -f logs/spy-proxy-2025-11-23.log

# Ver apenas erros
tail -f logs/spy-proxy-error-2025-11-23.log
```

---

## ✅ Checklist de Validação

Após executar a requisição de teste, você deve observar:

- ✅ **Requisição interceptada** - Você vê os detalhes no console
- ✅ **Requisição encaminhada** - Para `http://matriz.wsys.inf.br:3008/clientefornecedor`
- ✅ **Resposta capturada** - Status 400 Bad Request (esperado)
- ✅ **Logs completos** - Request + Response com todos os detalhes
- ✅ **Tempo de resposta** - Medido e exibido
- ✅ **Request ID** - Mesmo ID para request e response
- ✅ **Log em arquivo** - Salvo em `./logs/spy-proxy-YYYY-MM-DD.log`

---

## 🔍 Estrutura do Projeto Revisado

```
spy-cloud-connector/
├── spy.js                  # ✅ Proxy transparente completo (REESCRITO)
├── package.json            # ✅ Dependências atualizadas
├── package-lock.json       # ✅ Gerado pelo npm install
├── .env                    # ✅ Configurações (TARGET_URL configurado)
├── .env.example            # ✅ Template de configurações
├── .gitignore              # ✅ Atualizado com SSL certs
├── request.http            # ✅ Arquivo de testes HTTP
├── README.md               # ✅ Documentação completa
├── QUICKSTART.md           # ✅ Este guia rápido
├── logs/                   # ✅ Criado automaticamente ao iniciar
│   ├── spy-proxy-2025-11-23.log
│   └── spy-proxy-error-2025-11-23.log
└── node_modules/           # ✅ Dependências instaladas
```

---

## 🎯 Próximos Passos

### 1. Testar Localmente (Agora)
```bash
npm start
# Em outro terminal:
curl http://localhost:3009/health
```

### 2. Integrar com SAP Cloud Connector

Quando estiver pronto para integrar:

1. Execute o proxy na máquina do SAP Cloud Connector
2. Configure internal host no Cloud Connector:
   - Internal Host: `localhost`
   - Internal Port: `3009`
   - Virtual Host: `spy-connector.internal`
3. Configure destination no SAP BTP apontando para o virtual host
4. Todas as requisições serão interceptadas e registradas!

### 3. Personalizar Configurações

Edite o arquivo `.env` conforme necessário:
```bash
# Exemplo: Mudar porta
PORT=8080

# Exemplo: Desabilitar logging verboso
VERBOSE_LOGGING=false

# Exemplo: Mudar target
TARGET_URL=https://api.example.com
```

---

## 🐛 Troubleshooting Rápido

### Erro: "Cannot find module"
```bash
npm install
```

### Erro: "Port 3009 already in use"
```bash
# Mude a porta no .env
PORT=3010
```

### Erro: "ECONNREFUSED" ao acessar backend
```bash
# Verifique se TARGET_URL está correto
# Teste conectividade:
curl http://matriz.wsys.inf.br:3008
```

### Logs não aparecem em arquivo
```bash
# Verifique .env
LOG_TO_FILE=true
LOG_DIR=./logs

# Verifique permissões
ls -la logs/
```

---

## 📚 Documentação Completa

Para informações detalhadas, consulte:
- **README.md** - Documentação completa do projeto
- **.env.example** - Todas as opções de configuração
- **request.http** - Exemplos de requisições HTTP

---

## ✨ Resumo

**Antes:** Spy simples que só registrava requisições
**Agora:** Proxy profissional com logging avançado e integração SAP Cloud Connector

**Configurado para:**
- 📍 Porta: `3009`
- 🎯 Target: `http://matriz.wsys.inf.br:3008`
- 📝 Logs: Console + Arquivo (`./logs/`)
- 🔍 Modo: Verboso (logs detalhados)

**Pronto para usar!** 🚀

Execute `npm start` e comece a testar!
