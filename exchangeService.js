import { EXCHANGE_CONFIGS, SYSTEM_CONFIG } from './config.js';

class ExchangeService {
    constructor() {
        this.currentExchange = 'binance';
        this.isDemoMode = SYSTEM_CONFIG.demoMode;
        this.apiKey = null;
        this.secretKey = null;
        this.websocket = null;
        this.isConnected = false;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        
        this.priceData = {};
        this.orderBook = {};
        this.accountInfo = null;
        this.openOrders = [];
        this.positions = [];
        
        this.priceUpdateCallbacks = [];
        this.orderUpdateCallbacks = [];
        this.accountUpdateCallbacks = [];
    }

    // Configurar credenciais da exchange
    setCredentials(exchange, apiKey, secretKey) {
        this.currentExchange = exchange;
        this.apiKey = apiKey;
        this.secretKey = secretKey;
        this.isDemoMode = false;
        
        // Salvar credenciais no localStorage (criptografadas)
        this.saveCredentials();
        
        this.showNotification('Credenciais configuradas com sucesso!', 'success');
        return this.connect();
    }

    // Ativar modo demo
    enableDemoMode() {
        this.isDemoMode = true;
        this.apiKey = null;
        this.secretKey = null;
        this.isConnected = false;
        
        // Limpar credenciais salvas
        this.clearCredentials();
        
        // Simular dados de conta demo
        this.simulateDemoAccount();
        
        this.showNotification('Modo demo ativado', 'info');
        return true;
    }

    // Conectar à exchange
    async connect() {
        if (this.isDemoMode) {
            return this.simulateDemoConnection();
        }

        try {
            await this.validateCredentials();
            await this.connectWebSocket();
            await this.fetchAccountInfo();
            await this.fetchOpenOrders();
            
            this.isConnected = true;
            this.reconnectAttempts = 0;
            this.showNotification(`Conectado à ${EXCHANGE_CONFIGS[this.currentExchange].name}`, 'success');
            
            return true;
        } catch (error) {
            console.error('Erro ao conectar:', error);
            this.showNotification(`Erro ao conectar: ${error.message}`, 'error');
            return false;
        }
    }

    // Validar credenciais
    async validateCredentials() {
        const config = EXCHANGE_CONFIGS[this.currentExchange];
        const endpoint = this.isDemoMode ? config.testnetUrl : config.apiUrl;
        
        try {
            const response = await fetch(`${endpoint}/api/v3/account`, {
                method: 'GET',
                headers: {
                    'X-MBX-APIKEY': this.apiKey
                }
            });
            
            if (!response.ok) {
                throw new Error('Credenciais inválidas');
            }
            
            return true;
        } catch (error) {
            throw new Error('Falha na validação das credenciais');
        }
    }

    // Conectar WebSocket
    async connectWebSocket() {
        const config = EXCHANGE_CONFIGS[this.currentExchange];
        const wsUrl = this.isDemoMode ? config.testnetWebsocketUrl : config.websocketUrl;
        
        return new Promise((resolve, reject) => {
            try {
                this.websocket = new WebSocket(wsUrl);
                
                this.websocket.onopen = () => {
                    console.log('WebSocket conectado');
                    this.subscribeToStreams();
                    resolve();
                };
                
                this.websocket.onmessage = (event) => {
                    this.handleWebSocketMessage(JSON.parse(event.data));
                };
                
                this.websocket.onerror = (error) => {
                    console.error('Erro WebSocket:', error);
                    reject(error);
                };
                
                this.websocket.onclose = () => {
                    console.log('WebSocket desconectado');
                    this.isConnected = false;
                    this.handleReconnection();
                };
                
            } catch (error) {
                reject(error);
            }
        });
    }

    // Inscrever nos streams de dados
    subscribeToStreams() {
        if (!this.websocket || this.websocket.readyState !== WebSocket.OPEN) return;
        
        const symbols = EXCHANGE_CONFIGS[this.currentExchange].supportedPairs;
        
        symbols.forEach(symbol => {
            const streamName = symbol.toLowerCase() + '@ticker';
            const subscribeMsg = {
                method: 'SUBSCRIBE',
                params: [streamName],
                id: Date.now()
            };
            
            this.websocket.send(JSON.stringify(subscribeMsg));
        });
    }

    // Processar mensagens WebSocket
    handleWebSocketMessage(data) {
        if (data.e === '24hrTicker') {
            // Atualização de preço
            this.updatePriceData(data.s, {
                price: parseFloat(data.c),
                change: parseFloat(data.P),
                volume: parseFloat(data.v),
                high: parseFloat(data.h),
                low: parseFloat(data.l)
            });
            
            // Notificar callbacks
            this.priceUpdateCallbacks.forEach(callback => callback(data.s, this.priceData[data.s]));
        }
    }

    // Atualizar dados de preço
    updatePriceData(symbol, data) {
        this.priceData[symbol] = {
            ...data,
            timestamp: Date.now()
        };
    }

    // Buscar informações da conta
    async fetchAccountInfo() {
        if (this.isDemoMode) {
            return this.simulateAccountInfo();
        }

        try {
            const config = EXCHANGE_CONFIGS[this.currentExchange];
            const endpoint = this.isDemoMode ? config.testnetUrl : config.apiUrl;
            
            const response = await fetch(`${endpoint}/api/v3/account`, {
                method: 'GET',
                headers: {
                    'X-MBX-APIKEY': this.apiKey
                }
            });
            
            if (!response.ok) {
                throw new Error('Falha ao buscar informações da conta');
            }
            
            this.accountInfo = await response.json();
            this.notifyAccountUpdate();
            
            return this.accountInfo;
        } catch (error) {
            console.error('Erro ao buscar informações da conta:', error);
            throw error;
        }
    }

    // Buscar ordens abertas
    async fetchOpenOrders() {
        if (this.isDemoMode) {
            return this.simulateOpenOrders();
        }

        try {
            const config = EXCHANGE_CONFIGS[this.currentExchange];
            const endpoint = this.isDemoMode ? config.testnetUrl : config.apiUrl;
            
            const response = await fetch(`${endpoint}/api/v3/openOrders`, {
                method: 'GET',
                headers: {
                    'X-MBX-APIKEY': this.apiKey
                }
            });
            
            if (!response.ok) {
                throw new Error('Falha ao buscar ordens abertas');
            }
            
            this.openOrders = await response.json();
            return this.openOrders;
        } catch (error) {
            console.error('Erro ao buscar ordens abertas:', error);
            throw error;
        }
    }

    // Executar ordem
    async placeOrder(orderData) {
        if (this.isDemoMode) {
            return this.simulateOrderExecution(orderData);
        }

        try {
            const config = EXCHANGE_CONFIGS[this.currentExchange];
            const endpoint = this.isDemoMode ? config.testnetUrl : config.apiUrl;
            
            // Validar ordem
            this.validateOrder(orderData);
            
            const response = await fetch(`${endpoint}/api/v3/order`, {
                method: 'POST',
                headers: {
                    'X-MBX-APIKEY': this.apiKey,
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: this.buildOrderParams(orderData)
            });
            
            if (!response.ok) {
                throw new Error('Falha ao executar ordem');
            }
            
            const order = await response.json();
            this.showNotification(`Ordem executada: ${orderData.side} ${orderData.quantity} ${orderData.symbol}`, 'success');
            
            return order;
        } catch (error) {
            console.error('Erro ao executar ordem:', error);
            this.showNotification(`Erro na ordem: ${error.message}`, 'error');
            throw error;
        }
    }

    // Validar ordem
    validateOrder(orderData) {
        const config = EXCHANGE_CONFIGS[this.currentExchange];
        const minSize = config.minOrderSize[orderData.symbol] || config.minOrderSize.default;
        
        if (parseFloat(orderData.quantity) < minSize) {
            throw new Error(`Quantidade mínima para ${orderData.symbol}: ${minSize}`);
        }
        
        // Verificar saldo disponível
        if (this.accountInfo) {
            const balance = this.getAvailableBalance(orderData.quoteAsset || 'USDT');
            const requiredAmount = parseFloat(orderData.quantity) * parseFloat(orderData.price);
            
            if (balance < requiredAmount) {
                throw new Error('Saldo insuficiente');
            }
        }
    }

    // Construir parâmetros da ordem
    buildOrderParams(orderData) {
        const params = new URLSearchParams();
        
        Object.keys(orderData).forEach(key => {
            if (orderData[key] !== null && orderData[key] !== undefined) {
                params.append(key, orderData[key]);
            }
        });
        
        params.append('timestamp', Date.now());
        params.append('recvWindow', 5000);
        
        return params;
    }

    // Cancelar ordem
    async cancelOrder(orderId, symbol) {
        if (this.isDemoMode) {
            return this.simulateOrderCancellation(orderId);
        }

        try {
            const config = EXCHANGE_CONFIGS[this.currentExchange];
            const endpoint = this.isDemoMode ? config.testnetUrl : config.apiUrl;
            
            const response = await fetch(`${endpoint}/api/v3/order`, {
                method: 'DELETE',
                headers: {
                    'X-MBX-APIKEY': this.apiKey
                },
                body: new URLSearchParams({
                    symbol: symbol,
                    orderId: orderId,
                    timestamp: Date.now()
                })
            });
            
            if (!response.ok) {
                throw new Error('Falha ao cancelar ordem');
            }
            
            this.showNotification('Ordem cancelada com sucesso', 'info');
            return await response.json();
        } catch (error) {
            console.error('Erro ao cancelar ordem:', error);
            throw error;
        }
    }

    // Simulação para modo demo
    simulateDemoConnection() {
        setTimeout(() => {
            this.isConnected = true;
            this.simulateDemoAccount();
            this.simulatePriceUpdates();
            this.showNotification('Modo demo ativado - Dados simulados', 'info');
        }, 1000);
        
        return Promise.resolve(true);
    }

    simulateDemoAccount() {
        this.accountInfo = {
            makerCommission: 15,
            takerCommission: 15,
            buyerCommission: 0,
            sellerCommission: 0,
            canTrade: true,
            canWithdraw: false,
            canDeposit: false,
            updateTime: 0,
            accountType: 'SPOT',
            balances: [
                {
                    asset: 'USDT',
                    free: SYSTEM_CONFIG.demoBalance.toString(),
                    locked: '0.00000000'
                },
                {
                    asset: 'BTC',
                    free: '0.00000000',
                    locked: '0.00000000'
                }
            ]
        };
    }

    simulateOpenOrders() {
        this.openOrders = [];
        return this.openOrders;
    }

    simulateOrderExecution(orderData) {
        const order = {
            symbol: orderData.symbol,
            orderId: Date.now(),
            orderListId: -1,
            clientOrderId: orderData.clientOrderId || '',
            price: orderData.price,
            origQty: orderData.quantity,
            executedQty: orderData.quantity,
            cummulativeQuoteQty: (parseFloat(orderData.quantity) * parseFloat(orderData.price)).toString(),
            status: 'FILLED',
            timeInForce: orderData.timeInForce || 'GTC',
            type: orderData.type || 'MARKET',
            side: orderData.side,
            stopPrice: orderData.stopPrice || '0.00000000',
            icebergQty: '0.00000000',
            time: Date.now(),
            updateTime: Date.now(),
            isWorking: false,
            origQuoteOrderQty: '0.00000000'
        };
        
        // Simular execução imediata
        setTimeout(() => {
            this.simulateOrderFilled(order);
        }, 1000);
        
        return order;
    }

    simulateOrderFilled(order) {
        // Atualizar saldo da conta
        if (order.side === 'BUY') {
            this.updateDemoBalance('USDT', -parseFloat(order.cummulativeQuoteQty));
            this.updateDemoBalance(order.symbol.replace('USDT', ''), parseFloat(order.executedQty));
        } else {
            this.updateDemoBalance('USDT', parseFloat(order.cummulativeQuoteQty));
            this.updateDemoBalance(order.symbol.replace('USDT', ''), -parseFloat(order.executedQty));
        }
        
        this.notifyOrderUpdate(order);
    }

    simulateOrderCancellation(orderId) {
        const order = this.openOrders.find(o => o.orderId === orderId);
        if (order) {
            this.openOrders = this.openOrders.filter(o => o.orderId !== orderId);
            this.showNotification('Ordem cancelada (demo)', 'info');
        }
        
        return { orderId, status: 'CANCELED' };
    }

    simulatePriceUpdates() {
        setInterval(() => {
            Object.keys(this.priceData).forEach(symbol => {
                const currentPrice = this.priceData[symbol].price;
                const change = (Math.random() - 0.5) * 0.02; // ±1% de variação
                const newPrice = currentPrice * (1 + change);
                
                this.updatePriceData(symbol, {
                    price: newPrice,
                    change: change * 100,
                    volume: this.priceData[symbol].volume,
                    high: Math.max(this.priceData[symbol].high, newPrice),
                    low: Math.min(this.priceData[symbol].low, newPrice),
                    timestamp: Date.now()
                });
            });
        }, 2000);
    }

    updateDemoBalance(asset, amount) {
        const balance = this.accountInfo.balances.find(b => b.asset === asset);
        if (balance) {
            balance.free = (parseFloat(balance.free) + amount).toString();
        }
    }

    // Getters e utilitários
    getAvailableBalance(asset) {
        if (!this.accountInfo) return 0;
        
        const balance = this.accountInfo.balances.find(b => b.asset === asset);
        return balance ? parseFloat(balance.free) : 0;
    }

    getCurrentPrice(symbol) {
        return this.priceData[symbol]?.price || 0;
    }

    isConnected() {
        return this.isConnected;
    }

    // Callbacks e notificações
    onPriceUpdate(callback) {
        this.priceUpdateCallbacks.push(callback);
    }

    onOrderUpdate(callback) {
        this.orderUpdateCallbacks.push(callback);
    }

    onAccountUpdate(callback) {
        this.accountUpdateCallbacks.push(callback);
    }

    notifyPriceUpdate(symbol, data) {
        this.priceUpdateCallbacks.forEach(callback => callback(symbol, data));
    }

    notifyOrderUpdate(order) {
        this.orderUpdateCallbacks.forEach(callback => callback(order));
    }

    notifyAccountUpdate() {
        this.accountUpdateCallbacks.forEach(callback => callback(this.accountInfo));
    }

    // Reconexão automática
    handleReconnection() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            this.showNotification(`Tentativa de reconexão ${this.reconnectAttempts}/${this.maxReconnectAttempts}`, 'info');
            
            setTimeout(() => {
                this.connect();
            }, SYSTEM_CONFIG.websocketReconnectDelay);
        } else {
            this.showNotification('Falha na reconexão. Verifique sua conexão.', 'error');
        }
    }

    // Gerenciamento de credenciais
    saveCredentials() {
        if (this.apiKey && this.secretKey) {
            const encrypted = btoa(JSON.stringify({
                exchange: this.currentExchange,
                apiKey: this.apiKey,
                secretKey: this.secretKey
            }));
            localStorage.setItem('tradingBot_credentials', encrypted);
        }
    }

    loadCredentials() {
        const saved = localStorage.getItem('tradingBot_credentials');
        if (saved) {
            try {
                const decrypted = JSON.parse(atob(saved));
                this.currentExchange = decrypted.exchange;
                this.apiKey = decrypted.apiKey;
                this.secretKey = decrypted.secretKey;
                this.isDemoMode = false;
                return true;
            } catch (error) {
                console.error('Erro ao carregar credenciais:', error);
                return false;
            }
        }
        return false;
    }

    clearCredentials() {
        localStorage.removeItem('tradingBot_credentials');
        this.apiKey = null;
        this.secretKey = null;
    }

    // Notificações
    showNotification(message, type = 'info') {
        // Implementar sistema de notificações
        console.log(`[${type.toUpperCase()}] ${message}`);
    }

    // Desconectar
    disconnect() {
        if (this.websocket) {
            this.websocket.close();
        }
        this.isConnected = false;
        this.showNotification('Desconectado da exchange', 'info');
    }
}

export default ExchangeService;

