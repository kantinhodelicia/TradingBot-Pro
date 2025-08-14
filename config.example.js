// EXEMPLO DE CONFIGURAÇÃO - NÃO USE ESTAS CREDENCIAIS REAIS!
// Copie este arquivo para config.js e preencha com suas credenciais

// Configurações das APIs de exchanges
const EXCHANGE_CONFIGS = {
    binance: {
        name: 'Binance',
        apiUrl: 'https://api.binance.com',
        testnetUrl: 'https://testnet.binance.vision',
        websocketUrl: 'wss://stream.binance.com:9443/ws/',
        testnetWebsocketUrl: 'wss://testnet.binance.vision/ws/',
        supportedPairs: ['BTCUSDT', 'ETHUSDT', 'ADAUSDT', 'DOTUSDT', 'LINKUSDT'],
        fees: {
            maker: 0.001,
            taker: 0.001
        }
    },
    coinbase: {
        name: 'Coinbase Pro',
        apiUrl: 'https://api.pro.coinbase.com',
        websocketUrl: 'wss://ws-feed.pro.coinbase.com',
        supportedPairs: ['BTC-USD', 'ETH-USD', 'ADA-USD', 'DOT-USD', 'LINK-USD'],
        fees: {
            maker: 0.005,
            taker: 0.005
        }
    },
    kraken: {
        name: 'Kraken',
        apiUrl: 'https://api.kraken.com',
        websocketUrl: 'wss://ws.kraken.com',
        supportedPairs: ['XBT/USDT', 'ETH/USDT', 'ADA/USDT', 'DOT/USDT', 'LINK/USDT'],
        fees: {
            maker: 0.0016,
            taker: 0.0026
        }
    }
};

// Configurações do sistema
const SYSTEM_CONFIG = {
    demoMode: true, // Mude para false para usar modo real
    demoBalance: 10000, // Saldo inicial demo em USDT
    maxLeverage: 10,
    minOrderSize: {
        BTCUSDT: 0.001,
        ETHUSDT: 0.01,
        default: 10
    },
    riskManagement: {
        maxDailyLoss: 0.05, // 5% do portfólio
        maxPositionSize: 0.2, // 20% do portfólio
        maxOpenPositions: 5
    },
    updateInterval: 1000, // 1 segundo para atualizações
    websocketReconnectDelay: 5000
};

// Configurações de indicadores técnicos
const INDICATOR_CONFIG = {
    rsi: {
        period: 14,
        overbought: 70,
        oversold: 30
    },
    macd: {
        fastPeriod: 12,
        slowPeriod: 26,
        signalPeriod: 9
    },
    bollingerBands: {
        period: 20,
        standardDeviations: 2
    },
    movingAverages: {
        short: 9,
        medium: 21,
        long: 50
    }
};

// Configurações de notificações
const NOTIFICATION_CONFIG = {
    tradeExecuted: true,
    tradeClosed: true,
    stopLossHit: true,
    takeProfitHit: true,
    errorAlerts: true,
    performanceUpdates: true
};

export { EXCHANGE_CONFIGS, SYSTEM_CONFIG, INDICATOR_CONFIG, NOTIFICATION_CONFIG };

/*
INSTRUÇÕES PARA CONFIGURAÇÃO:

1. COPIE ESTE ARQUIVO PARA config.js
2. NUNCA compartilhe suas credenciais reais
3. Use sempre testnet para testes iniciais
4. Configure apenas permissões de trading (NUNCA de saque)

CONFIGURAÇÃO BINANCE:
- Vá para: https://www.binance.com/en/my/settings/api-management
- Clique em "Create API"
- Configure apenas permissões de "Spot & Margin Trading"
- NUNCA ative "Enable Withdrawals" ou "Enable Futures"
- Use testnet para testes: https://testnet.binance.vision/

CONFIGURAÇÃO COINBASE PRO:
- Vá para: https://pro.coinbase.com/settings/api
- Clique em "New API Key"
- Configure apenas permissões de "View" e "Trade"
- NUNCA ative permissões de "Transfer"

CONFIGURAÇÃO KRAKEN:
- Vá para: https://www.kraken.com/settings/api
- Clique em "Add API Key"
- Configure apenas permissões de "Query Funds" e "Trade"
- NUNCA ative permissões de "Withdraw Funds"

SEGURANÇA:
- Use sempre HTTPS
- Não compartilhe suas chaves
- Use apenas em dispositivos confiáveis
- Monitore suas APIs regularmente
- Revogue chaves não utilizadas
*/

