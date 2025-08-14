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

// Configurações de moedas suportadas
const CURRENCY_CONFIG = {
    // Moeda padrão do sistema
    default: 'USD',
    
    // Moedas suportadas com símbolos e informações
    supported: {
        USD: {
            symbol: '$',
            name: 'Dólar Americano',
            code: 'USD',
            precision: 2,
            isBase: true
        },
        EUR: {
            symbol: '€',
            name: 'Euro',
            code: 'EUR',
            precision: 2,
            isBase: false
        },
        BRL: {
            symbol: 'R$',
            name: 'Real Brasileiro',
            code: 'BRL',
            precision: 2,
            isBase: false
        },
        USDT: {
            symbol: 'USDT',
            name: 'Tether USD',
            code: 'USDT',
            precision: 2,
            isBase: false
        },
        BTC: {
            symbol: '₿',
            name: 'Bitcoin',
            code: 'BTC',
            precision: 8,
            isBase: false
        },
        ETH: {
            symbol: 'Ξ',
            name: 'Ethereum',
            code: 'ETH',
            precision: 8,
            isBase: false
        }
    },
    
    // Taxas de câmbio de referência (atualizadas via API)
    exchangeRates: {
        USD: 1.0,
        EUR: 0.85,
        BRL: 5.20,
        USDT: 1.0,
        BTC: 0.000023,
        ETH: 0.00037
    },
    
    // Configurações de atualização de taxas
    updateInterval: 300000, // 5 minutos
    apiEndpoint: 'https://api.exchangerate-api.com/v4/latest/USD'
};

// Configurações do sistema
const SYSTEM_CONFIG = {
    demoMode: true, // Padrão em modo demo
    demoBalance: 10000, // Saldo inicial demo em USDT
    displayCurrency: 'USD', // Moeda padrão para exibição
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

export { EXCHANGE_CONFIGS, CURRENCY_CONFIG, SYSTEM_CONFIG, INDICATOR_CONFIG, NOTIFICATION_CONFIG };

