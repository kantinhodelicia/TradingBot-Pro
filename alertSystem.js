class AlertSystem {
    constructor() {
        this.alerts = [];
        this.activeAlerts = new Map();
        this.alertTypes = {
            price: 'Preço',
            indicator: 'Indicador Técnico',
            volume: 'Volume',
            pattern: 'Padrão de Candlestick',
            news: 'Notícias',
            custom: 'Personalizado'
        };
        this.conditions = {
            above: 'Acima de',
            below: 'Abaixo de',
            crosses: 'Cruza',
            changes: 'Muda por',
            equals: 'Igual a'
        };
        this.notificationMethods = {
            popup: 'Pop-up',
            sound: 'Som',
            email: 'Email',
            telegram: 'Telegram',
            webhook: 'Webhook'
        };
        
        this.loadAlerts();
        this.setupNotificationSupport();
    }

    // Criar novo alerta
    createAlert(alertData) {
        const alert = {
            id: Date.now() + Math.random(),
            name: alertData.name || 'Alerta',
            type: alertData.type || 'price',
            symbol: alertData.symbol || 'BTCUSDT',
            condition: alertData.condition || 'above',
            value: alertData.value || 0,
            timeframe: alertData.timeframe || '1h',
            enabled: alertData.enabled !== false,
            repeat: alertData.repeat || false,
            cooldown: alertData.cooldown || 300000, // 5 minutos
            notifications: alertData.notifications || ['popup'],
            message: alertData.message || '',
            created: Date.now(),
            lastTriggered: null,
            triggerCount: 0,
            metadata: alertData.metadata || {}
        };

        this.alerts.push(alert);
        this.saveAlerts();
        
        if (alert.enabled) {
            this.activateAlert(alert);
        }

        return alert;
    }

    // Ativar alerta
    activateAlert(alert) {
        if (this.activeAlerts.has(alert.id)) return;

        const alertHandler = {
            alert,
            lastCheck: 0,
            checkInterval: this.getCheckInterval(alert.timeframe),
            isActive: true
        };

        this.activeAlerts.set(alert.id, alertHandler);
        
        // Iniciar verificação periódica
        this.startAlertChecking(alertHandler);
    }

    // Desativar alerta
    deactivateAlert(alertId) {
        const handler = this.activeAlerts.get(alertId);
        if (handler) {
            handler.isActive = false;
            this.activeAlerts.delete(alertId);
        }
    }

    // Iniciar verificação de alerta
    startAlertChecking(handler) {
        const checkAlert = () => {
            if (!handler.isActive) return;

            const now = Date.now();
            if (now - handler.lastCheck < handler.checkInterval) {
                setTimeout(checkAlert, 1000);
                return;
            }

            handler.lastCheck = now;
            this.checkAlert(handler.alert);
            
            setTimeout(checkAlert, handler.checkInterval);
        };

        checkAlert();
    }

    // Verificar se alerta foi acionado
    async checkAlert(alert) {
        try {
            let shouldTrigger = false;
            let currentValue = null;

            switch (alert.type) {
                case 'price':
                    shouldTrigger = await this.checkPriceAlert(alert);
                    break;
                case 'indicator':
                    shouldTrigger = await this.checkIndicatorAlert(alert);
                    break;
                case 'volume':
                    shouldTrigger = await this.checkVolumeAlert(alert);
                    break;
                case 'pattern':
                    shouldTrigger = await this.checkPatternAlert(alert);
                    break;
                case 'news':
                    shouldTrigger = await this.checkNewsAlert(alert);
                    break;
                case 'custom':
                    shouldTrigger = await this.checkCustomAlert(alert);
                    break;
            }

            if (shouldTrigger) {
                this.triggerAlert(alert, currentValue);
            }
        } catch (error) {
            console.error('Erro ao verificar alerta:', error);
        }
    }

    // Verificar alerta de preço
    async checkPriceAlert(alert) {
        try {
            // Em produção, você buscaria o preço atual da API
            const currentPrice = await this.getCurrentPrice(alert.symbol);
            if (!currentPrice) return false;

            switch (alert.condition) {
                case 'above':
                    return currentPrice > alert.value;
                case 'below':
                    return currentPrice < alert.value;
                case 'crosses':
                    // Verificar se cruzou o valor
                    return this.checkPriceCross(alert.symbol, alert.value);
                case 'changes':
                    // Verificar mudança percentual
                    return this.checkPriceChange(alert.symbol, alert.value);
                case 'equals':
                    return Math.abs(currentPrice - alert.value) < (alert.value * 0.001); // 0.1% de tolerância
                default:
                    return false;
            }
        } catch (error) {
            console.error('Erro ao verificar alerta de preço:', error);
            return false;
        }
    }

    // Verificar alerta de indicador
    async checkIndicatorAlert(alert) {
        try {
            const indicatorData = await this.getIndicatorData(alert.symbol, alert.metadata.indicator);
            if (!indicatorData) return false;

            const currentValue = indicatorData.value;
            const threshold = alert.value;

            switch (alert.condition) {
                case 'above':
                    return currentValue > threshold;
                case 'below':
                    return currentValue < threshold;
                case 'crosses':
                    return this.checkIndicatorCross(alert.symbol, alert.metadata.indicator, threshold);
                case 'changes':
                    return this.checkIndicatorChange(alert.symbol, alert.metadata.indicator, threshold);
                default:
                    return false;
            }
        } catch (error) {
            console.error('Erro ao verificar alerta de indicador:', error);
            return false;
        }
    }

    // Verificar alerta de volume
    async checkVolumeAlert(alert) {
        try {
            const volumeData = await this.getVolumeData(alert.symbol);
            if (!volumeData) return false;

            const currentVolume = volumeData.volume;
            const threshold = alert.value;

            switch (alert.condition) {
                case 'above':
                    return currentVolume > threshold;
                case 'below':
                    return currentVolume < threshold;
                case 'changes':
                    return this.checkVolumeChange(alert.symbol, threshold);
                default:
                    return false;
            }
        } catch (error) {
            console.error('Erro ao verificar alerta de volume:', error);
            return false;
        }
    }

    // Verificar alerta de padrão
    async checkPatternAlert(alert) {
        try {
            const patternData = await this.getPatternData(alert.symbol);
            if (!patternData) return false;

            const pattern = alert.metadata.pattern;
            return patternData.patterns.includes(pattern);
        } catch (error) {
            console.error('Erro ao verificar alerta de padrão:', error);
            return false;
        }
    }

    // Verificar alerta de notícias
    async checkNewsAlert(alert) {
        try {
            // Em produção, você conectaria a uma API de notícias
            const newsData = await this.getNewsData(alert.symbol);
            if (!newsData) return false;

            const keywords = alert.metadata.keywords || [];
            const sentiment = alert.metadata.sentiment;

            // Verificar se há notícias relevantes
            const relevantNews = newsData.filter(news => {
                const hasKeywords = keywords.length === 0 || 
                    keywords.some(keyword => 
                        news.title.toLowerCase().includes(keyword.toLowerCase()) ||
                        news.content.toLowerCase().includes(keyword.toLowerCase())
                    );

                const hasSentiment = !sentiment || news.sentiment === sentiment;

                return hasKeywords && hasSentiment;
            });

            return relevantNews.length > 0;
        } catch (error) {
            console.error('Erro ao verificar alerta de notícias:', error);
            return false;
        }
    }

    // Verificar alerta personalizado
    async checkCustomAlert(alert) {
        try {
            // Executar função personalizada se fornecida
            if (alert.metadata.customFunction) {
                return await this.executeCustomFunction(alert.metadata.customFunction, alert);
            }

            // Verificar múltiplas condições
            if (alert.metadata.conditions) {
                return await this.checkMultipleConditions(alert.metadata.conditions);
            }

            return false;
        } catch (error) {
            console.error('Erro ao verificar alerta personalizado:', error);
            return false;
        }
    }

    // Acionar alerta
    triggerAlert(alert, currentValue) {
        const now = Date.now();
        
        // Verificar cooldown
        if (alert.lastTriggered && (now - alert.lastTriggered) < alert.cooldown) {
            return;
        }

        // Atualizar estatísticas do alerta
        alert.lastTriggered = now;
        alert.triggerCount++;

        // Salvar alertas
        this.saveAlerts();

        // Enviar notificações
        this.sendNotifications(alert, currentValue);

        // Log do alerta
        console.log(`🚨 Alerta acionado: ${alert.name} - ${alert.symbol} - ${alert.type}`);

        // Desativar alerta se não for repetir
        if (!alert.repeat) {
            this.deactivateAlert(alert.id);
            alert.enabled = false;
            this.saveAlerts();
        }
    }

    // Enviar notificações
    sendNotifications(alert, currentValue) {
        alert.notifications.forEach(method => {
            switch (method) {
                case 'popup':
                    this.showPopupNotification(alert, currentValue);
                    break;
                case 'sound':
                    this.playSoundNotification(alert);
                    break;
                case 'email':
                    this.sendEmailNotification(alert, currentValue);
                    break;
                case 'telegram':
                    this.sendTelegramNotification(alert, currentValue);
                    break;
                case 'webhook':
                    this.sendWebhookNotification(alert, currentValue);
                    break;
            }
        });
    }

    // Mostrar notificação popup
    showPopupNotification(alert, currentValue) {
        if (!('Notification' in window)) return;

        if (Notification.permission === 'granted') {
            const notification = new Notification('TradingBot Alert', {
                body: `${alert.name}: ${alert.symbol} - ${this.getAlertMessage(alert, currentValue)}`,
                icon: '/favicon.ico',
                tag: `alert_${alert.id}`,
                requireInteraction: true
            });

            notification.onclick = () => {
                window.focus();
                notification.close();
            };
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    this.showPopupNotification(alert, currentValue);
                }
            });
        }
    }

    // Tocar som de notificação
    playSoundNotification(alert) {
        try {
            const audio = new Audio('/sounds/alert.mp3');
            audio.volume = 0.5;
            audio.play().catch(error => {
                console.log('Som de notificação não disponível:', error);
            });
        } catch (error) {
            console.log('Erro ao tocar som de notificação:', error);
        }
    }

    // Enviar notificação por email
    async sendEmailNotification(alert, currentValue) {
        try {
            if (!alert.metadata.email) return;

            const emailData = {
                to: alert.metadata.email,
                subject: `TradingBot Alert: ${alert.name}`,
                body: this.getAlertMessage(alert, currentValue),
                timestamp: new Date().toISOString()
            };

            // Em produção, você enviaria para um serviço de email
            console.log('Email enviado:', emailData);
        } catch (error) {
            console.error('Erro ao enviar email:', error);
        }
    }

    // Enviar notificação para Telegram
    async sendTelegramNotification(alert, currentValue) {
        try {
            if (!alert.metadata.telegramBotToken || !alert.metadata.telegramChatId) return;

            const message = this.getAlertMessage(alert, currentValue);
            const url = `https://api.telegram.org/bot${alert.metadata.telegramBotToken}/sendMessage`;
            
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    chat_id: alert.metadata.telegramChatId,
                    text: `🚨 ${message}`,
                    parse_mode: 'HTML'
                })
            });

            if (!response.ok) {
                throw new Error(`Telegram API error: ${response.status}`);
            }
        } catch (error) {
            console.error('Erro ao enviar notificação Telegram:', error);
        }
    }

    // Enviar notificação para webhook
    async sendWebhookNotification(alert, currentValue) {
        try {
            if (!alert.metadata.webhookUrl) return;

            const webhookData = {
                alert: alert.name,
                symbol: alert.symbol,
                type: alert.type,
                message: this.getAlertMessage(alert, currentValue),
                timestamp: new Date().toISOString(),
                metadata: alert.metadata
            };

            const response = await fetch(alert.metadata.webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(webhookData)
            });

            if (!response.ok) {
                throw new Error(`Webhook error: ${response.status}`);
            }
        } catch (error) {
            console.error('Erro ao enviar webhook:', error);
        }
    }

    // Obter mensagem do alerta
    getAlertMessage(alert, currentValue) {
        let message = `${alert.symbol}: `;
        
        switch (alert.type) {
            case 'price':
                message += `Preço ${alert.condition} ${alert.value}`;
                if (currentValue) message += ` (Atual: ${currentValue})`;
                break;
            case 'indicator':
                message += `${alert.metadata.indicator} ${alert.condition} ${alert.value}`;
                if (currentValue) message += ` (Atual: ${currentValue})`;
                break;
            case 'volume':
                message += `Volume ${alert.condition} ${alert.value}`;
                break;
            case 'pattern':
                message += `Padrão ${alert.metadata.pattern} detectado`;
                break;
            case 'news':
                message += `Notícias relevantes encontradas`;
                break;
            case 'custom':
                message += alert.message || 'Condição personalizada atendida';
                break;
        }

        return message;
    }

    // Gerenciar alertas
    updateAlert(alertId, updates) {
        const alertIndex = this.alerts.findIndex(a => a.id === alertId);
        if (alertIndex === -1) return false;

        const alert = this.alerts[alertIndex];
        const updatedAlert = { ...alert, ...updates };

        // Atualizar alerta ativo se necessário
        if (alert.enabled !== updatedAlert.enabled) {
            if (updatedAlert.enabled) {
                this.activateAlert(updatedAlert);
            } else {
                this.deactivateAlert(alertId);
            }
        }

        this.alerts[alertIndex] = updatedAlert;
        this.saveAlerts();
        return true;
    }

    // Remover alerta
    removeAlert(alertId) {
        const alertIndex = this.alerts.findIndex(a => a.id === alertId);
        if (alertIndex === -1) return false;

        this.deactivateAlert(alertId);
        this.alerts.splice(alertIndex, 1);
        this.saveAlerts();
        return true;
    }

    // Duplicar alerta
    duplicateAlert(alertId) {
        const alert = this.alerts.find(a => a.id === alertId);
        if (!alert) return null;

        const duplicatedAlert = {
            ...alert,
            id: Date.now() + Math.random(),
            name: `${alert.name} (Cópia)`,
            enabled: false,
            created: Date.now(),
            lastTriggered: null,
            triggerCount: 0
        };

        this.alerts.push(duplicatedAlert);
        this.saveAlerts();
        return duplicatedAlert;
    }

    // Habilitar/desabilitar todos os alertas
    toggleAllAlerts(enabled) {
        this.alerts.forEach(alert => {
            alert.enabled = enabled;
            if (enabled) {
                this.activateAlert(alert);
            } else {
                this.deactivateAlert(alert.id);
            }
        });

        this.saveAlerts();
    }

    // Obter alertas por tipo
    getAlertsByType(type) {
        return this.alerts.filter(alert => alert.type === type);
    }

    // Obter alertas por símbolo
    getAlertsBySymbol(symbol) {
        return this.alerts.filter(alert => alert.symbol === symbol);
    }

    // Obter alertas ativos
    getActiveAlerts() {
        return this.alerts.filter(alert => alert.enabled);
    }

    // Obter estatísticas dos alertas
    getAlertStats() {
        const total = this.alerts.length;
        const active = this.alerts.filter(a => a.enabled).length;
        const triggered = this.alerts.filter(a => a.triggerCount > 0).length;
        const totalTriggers = this.alerts.reduce((sum, a) => sum + a.triggerCount, 0);

        return {
            total,
            active,
            triggered,
            totalTriggers,
            types: this.getAlertTypeStats(),
            symbols: this.getAlertSymbolStats()
        };
    }

    // Obter estatísticas por tipo
    getAlertTypeStats() {
        const stats = {};
        this.alerts.forEach(alert => {
            if (!stats[alert.type]) {
                stats[alert.type] = { count: 0, triggers: 0 };
            }
            stats[alert.type].count++;
            stats[alert.type].triggers += alert.triggerCount;
        });
        return stats;
    }

    // Obter estatísticas por símbolo
    getAlertSymbolStats() {
        const stats = {};
        this.alerts.forEach(alert => {
            if (!stats[alert.symbol]) {
                stats[alert.symbol] = { count: 0, triggers: 0 };
            }
            stats[alert.symbol].count++;
            stats[alert.symbol].triggers += alert.triggerCount;
        });
        return stats;
    }

    // Exportar alertas
    exportAlerts() {
        const exportData = {
            version: '1.0',
            timestamp: Date.now(),
            alerts: this.alerts
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json'
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tradingBot_alerts_${new Date().toISOString().split('T')[0]}.json`;
        a.click();

        URL.revokeObjectURL(url);
    }

    // Importar alertas
    importAlerts(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    
                    if (!data.alerts || !Array.isArray(data.alerts)) {
                        throw new Error('Formato de arquivo inválido');
                    }

                    // Desativar alertas existentes
                    this.alerts.forEach(alert => {
                        if (alert.enabled) {
                            this.deactivateAlert(alert.id);
                        }
                    });

                    // Importar novos alertas
                    this.alerts = data.alerts.map(alert => ({
                        ...alert,
                        id: Date.now() + Math.random(), // Novo ID
                        enabled: false, // Desabilitar por padrão
                        created: Date.now(),
                        lastTriggered: null,
                        triggerCount: 0
                    }));

                    this.saveAlerts();
                    resolve(this.alerts.length);
                } catch (error) {
                    reject(new Error('Arquivo de importação inválido'));
                }
            };
            
            reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
            reader.readAsText(file);
        });
    }

    // Salvar alertas
    saveAlerts() {
        try {
            localStorage.setItem('tradingBot_alerts', JSON.stringify(this.alerts));
        } catch (error) {
            console.error('Erro ao salvar alertas:', error);
        }
    }

    // Carregar alertas
    loadAlerts() {
        try {
            const saved = localStorage.getItem('tradingBot_alerts');
            if (saved) {
                this.alerts = JSON.parse(saved);
                
                // Reativar alertas habilitados
                this.alerts.forEach(alert => {
                    if (alert.enabled) {
                        this.activateAlert(alert);
                    }
                });
            }
        } catch (error) {
            console.error('Erro ao carregar alertas:', error);
            this.alerts = [];
        }
    }

    // Configurar suporte a notificações
    setupNotificationSupport() {
        if ('Notification' in window) {
            if (Notification.permission === 'default') {
                Notification.requestPermission();
            }
        }
    }

    // Utilitários
    getCheckInterval(timeframe) {
        const intervals = {
            '1m': 60000,
            '5m': 300000,
            '15m': 900000,
            '1h': 3600000,
            '4h': 14400000,
            '1d': 86400000
        };
        return intervals[timeframe] || 60000;
    }

    // Métodos simulados para demonstração
    async getCurrentPrice(symbol) {
        // Em produção, você buscaria da API da exchange
        return 45000 + (Math.random() - 0.5) * 1000;
    }

    async getIndicatorData(symbol, indicator) {
        // Em produção, você buscaria da API de indicadores
        return { value: Math.random() * 100 };
    }

    async getVolumeData(symbol) {
        // Em produção, você buscaria da API
        return { volume: Math.random() * 1000000 };
    }

    async getPatternData(symbol) {
        // Em produção, você analisaria padrões de candlestick
        return { patterns: ['doji', 'hammer'] };
    }

    async getNewsData(symbol) {
        // Em produção, você conectaria a uma API de notícias
        return [
            { title: 'Bitcoin sobe 5%', content: 'Notícia sobre Bitcoin', sentiment: 'positive' }
        ];
    }

    checkPriceCross(symbol, value) {
        // Implementar verificação de cruzamento de preço
        return Math.random() > 0.95;
    }

    checkPriceChange(symbol, threshold) {
        // Implementar verificação de mudança de preço
        return Math.random() > 0.95;
    }

    checkIndicatorCross(symbol, indicator, threshold) {
        // Implementar verificação de cruzamento de indicador
        return Math.random() > 0.95;
    }

    checkIndicatorChange(symbol, indicator, threshold) {
        // Implementar verificação de mudança de indicador
        return Math.random() > 0.95;
    }

    checkVolumeChange(symbol, threshold) {
        // Implementar verificação de mudança de volume
        return Math.random() > 0.95;
    }

    async executeCustomFunction(functionCode, alert) {
        // Implementar execução de função personalizada
        try {
            const func = new Function('alert', 'data', functionCode);
            return await func(alert, {});
        } catch (error) {
            console.error('Erro na função personalizada:', error);
            return false;
        }
    }

    async checkMultipleConditions(conditions) {
        // Implementar verificação de múltiplas condições
        return conditions.every(condition => Math.random() > 0.5);
    }
}

export default AlertSystem;
