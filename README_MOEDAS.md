# Sistema de Múltiplas Moedas - Documentação

## Visão Geral

O sistema de múltiplas moedas permite que os usuários visualizem e analisem dados de trading em diferentes moedas, incluindo moedas fiduciárias (USD, EUR, BRL) e criptomoedas (BTC, ETH, USDT). O sistema oferece conversão automática de moedas, atualização de taxas de câmbio em tempo real e formatação adequada para cada tipo de moeda.

## Características Principais

### 🪙 **Moedas Suportadas**
- **USD** - Dólar Americano ($)
- **EUR** - Euro (€)
- **BRL** - Real Brasileiro (R$)
- **USDT** - Tether USD
- **BTC** - Bitcoin (₿)
- **ETH** - Ethereum (Ξ)

### 🔄 **Conversão Automática**
- Conversão em tempo real entre todas as moedas suportadas
- Taxas de câmbio atualizadas automaticamente via API
- Suporte a precisão específica para cada moeda

### 📊 **Integração com Relatórios**
- Relatórios gerados na moeda de exibição selecionada
- Formatação automática de valores monetários
- Informações de moeda incluídas nos resumos executivos

## Instalação e Configuração

### 1. **Dependências**
O sistema requer os seguintes arquivos:
- `config.js` - Configurações de moedas
- `currencyManager.js` - Gerenciador de moedas
- `reportingSystem.js` - Sistema de relatórios (com suporte a moedas)

### 2. **Configuração Inicial**
```javascript
import { ReportingSystem } from './reportingSystem.js';

// O sistema inicializa automaticamente o suporte a moedas
const reportingSystem = new ReportingSystem();

// Aguarde a inicialização
await new Promise(resolve => setTimeout(resolve, 1000));
```

### 3. **Configuração de Taxas de Câmbio**
```javascript
// Atualizar taxas manualmente
await reportingSystem.updateExchangeRates();

// Verificar estatísticas
const stats = reportingSystem.getCurrencyStats();
console.log('Taxas atualizadas em:', new Date(stats.lastUpdate));
```

## Uso Básico

### **Definir Moeda de Exibição**
```javascript
// Alterar para Euro
const currencyInfo = reportingSystem.setDisplayCurrency('EUR');
console.log(`Moeda alterada para: ${currencyInfo.name} (${currencyInfo.symbol})`);

// Alterar para Real Brasileiro
reportingSystem.setDisplayCurrency('BRL');

// Alterar para Bitcoin
reportingSystem.setDisplayCurrency('BTC');
```

### **Obter Informações de Moeda**
```javascript
// Moeda atual
const current = reportingSystem.getDisplayCurrency();
console.log(`Código: ${current.code}, Precisão: ${current.precision}`);

// Todas as moedas suportadas
const supported = reportingSystem.getSupportedCurrencies();
supported.forEach(currency => {
    console.log(`${currency.code}: ${currency.name} (${currency.symbol})`);
});
```

### **Conversão de Valores**
```javascript
// Converter USD para moeda de exibição atual
const converted = reportingSystem.convertToDisplayCurrency(1000, 'USD');

// Formatar para exibição
const formatted = reportingSystem.formatForDisplay(1000, 'USD');
console.log(formatted); // Ex: "€850.00" se EUR for a moeda atual
```

## Uso Avançado

### **Relatórios com Múltiplas Moedas**
```javascript
// Gerar relatório em EUR
reportingSystem.setDisplayCurrency('EUR');
const reportEUR = await reportingSystem.generateAIReport(dadosTrading, {
    includeAI: true,
    analysisType: 'comprehensive'
});

// Gerar relatório em BRL
reportingSystem.setDisplayCurrency('BRL');
const reportBRL = await reportingSystem.generateAIReport(dadosTrading, {
    includeAI: true,
    analysisType: 'comprehensive'
});

// Exportar com informações de moeda
const htmlContent = reportingSystem.generateHTMLContent(reportEUR);
```

### **Análise de Portfólio Multi-Moeda**
```javascript
const portfolio = {
    USD: 5000,
    BTC: 0.1,
    ETH: 2.0,
    USDT: 3000
};

// Analisar em diferentes moedas
const moedas = ['USD', 'EUR', 'BRL', 'BTC'];

for (const moeda of moedas) {
    reportingSystem.setDisplayCurrency(moeda);
    
    if (reportingSystem.currencyManager) {
        const valorTotal = reportingSystem.currencyManager.calculatePortfolioValue(portfolio, moeda);
        const valorFormatado = reportingSystem.formatCurrency(valorTotal, moeda);
        
        console.log(`Portfólio em ${moeda}: ${valorFormatado}`);
    }
}
```

### **Monitoramento de Taxas**
```javascript
// Configurar atualização automática
const currencyManager = reportingSystem.currencyManager;
if (currencyManager) {
    // Atualizar a cada 5 minutos
    currencyManager.startAutoUpdate();
    
    // Parar atualização automática
    currencyManager.stopAutoUpdate();
}

// Escutar eventos de atualização
document.addEventListener('exchangeRatesUpdated', (event) => {
    const { rates, timestamp } = event.detail;
    console.log('Taxas atualizadas:', rates);
    console.log('Timestamp:', new Date(timestamp));
});

document.addEventListener('displayCurrencyChanged', (event) => {
    const { currency, currencyInfo } = event.detail;
    console.log(`Moeda alterada para: ${currency} (${currencyInfo.name})`);
});
```

## Estrutura de Dados

### **Configuração de Moeda**
```javascript
{
    code: 'BRL',
    symbol: 'R$',
    name: 'Real Brasileiro',
    precision: 2,
    isBase: false
}
```

### **Estatísticas de Conversão**
```javascript
{
    currentDisplayCurrency: 'BRL',
    lastUpdate: 1703123456789,
    supportedCurrencies: 6,
    exchangeRates: {
        USD: 1.0,
        EUR: 0.85,
        BRL: 5.20,
        USDT: 1.0,
        BTC: 0.000023,
        ETH: 0.00037
    }
}
```

### **Informações de Moeda no Relatório**
```javascript
{
    currency: {
        displayCurrency: 'BRL',
        currencyInfo: { /* informações da moeda */ },
        exchangeRates: { /* taxas atuais */ },
        lastUpdate: 1703123456789
    }
}
```

## Tratamento de Erros

### **Moeda Não Suportada**
```javascript
try {
    reportingSystem.setDisplayCurrency('INVALID');
} catch (error) {
    console.error('Erro:', error.message); // "Moeda não suportada: INVALID"
}
```

### **Erro na Conversão**
```javascript
try {
    const converted = reportingSystem.convertToDisplayCurrency(1000, 'UNKNOWN');
} catch (error) {
    console.warn('Erro na conversão:', error.message);
    // O sistema retorna o valor original em caso de erro
}
```

### **Gerenciador Não Inicializado**
```javascript
try {
    reportingSystem.setDisplayCurrency('EUR');
} catch (error) {
    if (error.message.includes('não inicializado')) {
        // Aguardar inicialização
        await new Promise(resolve => setTimeout(resolve, 1000));
        reportingSystem.setDisplayCurrency('EUR');
    }
}
```

## Melhores Práticas

### **1. Inicialização**
- Sempre aguarde a inicialização do suporte a moedas
- Use try-catch para operações de moeda
- Verifique se o gerenciador está disponível antes de usar

### **2. Performance**
- Evite alterar moeda de exibição frequentemente
- Use atualização automática de taxas para aplicações em tempo real
- Cache valores convertidos quando apropriado

### **3. Formatação**
- Use `formatForDisplay()` para valores que serão exibidos ao usuário
- Use `convertToDisplayCurrency()` para cálculos internos
- Respeite a precisão específica de cada moeda

### **4. Tratamento de Erros**
- Sempre trate erros de conversão graciosamente
- Forneça fallbacks para valores não convertidos
- Registre erros para debugging

## Exemplos Completos

### **Sistema de Trading Multi-Moeda**
```javascript
class TradingSystem {
    constructor() {
        this.reportingSystem = new ReportingSystem();
        this.currentCurrency = 'USD';
    }

    async initialize() {
        await new Promise(resolve => setTimeout(resolve, 1000));
        this.setCurrency('USD');
    }

    setCurrency(currencyCode) {
        try {
            this.reportingSystem.setDisplayCurrency(currencyCode);
            this.currentCurrency = currencyCode;
            console.log(`Sistema configurado para ${currencyCode}`);
        } catch (error) {
            console.error('Erro ao configurar moeda:', error);
        }
    }

    async generateReport(tradingData) {
        const report = await this.reportingSystem.generateAIReport(tradingData, {
            includeAI: true,
            analysisType: 'comprehensive'
        });

        // Exportar na moeda atual
        const html = this.reportingSystem.generateHTMLContent(report);
        return { report, html, currency: this.currentCurrency };
    }

    formatValue(amount, fromCurrency) {
        return this.reportingSystem.formatForDisplay(amount, fromCurrency);
    }
}

// Uso
const tradingSystem = new TradingSystem();
await tradingSystem.initialize();

// Configurar para BRL
tradingSystem.setCurrency('BRL');

// Gerar relatório
const { report, html, currency } = await tradingSystem.generateReport(dadosTrading);
console.log(`Relatório gerado em ${currency}`);
```

## Troubleshooting

### **Problemas Comuns**

1. **"Gerenciador de moedas não inicializado"**
   - Aguarde a inicialização completa
   - Verifique se o arquivo `currencyManager.js` está disponível

2. **Taxas de câmbio desatualizadas**
   - Execute `updateExchangeRates()` manualmente
   - Verifique a conectividade com a API de taxas

3. **Erros de conversão**
   - Verifique se a moeda de origem é suportada
   - Confirme se as taxas estão atualizadas

4. **Formatação incorreta**
   - Verifique a precisão da moeda
   - Confirme se o símbolo está correto

### **Debug**
```javascript
// Habilitar logs detalhados
console.log('Configuração atual:', reportingSystem.getDisplayCurrency());
console.log('Estatísticas:', reportingSystem.getCurrencyStats());
console.log('Moedas suportadas:', reportingSystem.getSupportedCurrencies());

// Testar conversão
try {
    const test = reportingSystem.convertToDisplayCurrency(100, 'USD');
    console.log('Teste de conversão:', test);
} catch (error) {
    console.error('Erro no teste:', error);
}
```

## Roadmap

### **Versão Atual (1.0)**
- ✅ Suporte a 6 moedas principais
- ✅ Conversão automática
- ✅ Integração com relatórios
- ✅ Atualização de taxas via API

### **Próximas Versões**
- 🔄 Suporte a mais moedas (JPY, GBP, etc.)
- 🔄 Histórico de taxas de câmbio
- 🔄 Alertas de variação de moeda
- 🔄 Cache offline de taxas
- 🔄 Suporte a moedas personalizadas

## Suporte

Para dúvidas ou problemas com o sistema de moedas:

1. Verifique esta documentação
2. Execute os exemplos em `exemplo_uso_moedas.js`
3. Consulte os logs do console para erros
4. Verifique a conectividade com APIs externas

---

**Versão:** 1.0  
**Última Atualização:** Dezembro 2024  
**Compatibilidade:** ES6+, Node.js 14+, Browsers modernos
