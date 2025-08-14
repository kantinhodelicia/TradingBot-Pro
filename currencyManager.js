/**
 * Gerenciador de Moedas para o Sistema de Trading
 * Responsável por conversões, atualizações de taxas e formatação de valores
 */

import { CURRENCY_CONFIG } from './config.js';

class CurrencyManager {
    constructor() {
        this.config = CURRENCY_CONFIG;
        this.currentDisplayCurrency = this.config.default;
        this.exchangeRates = { ...this.config.exchangeRates };
        this.lastUpdate = Date.now();
        this.updateTimer = null;
        
        this.initialize();
    }

    /**
     * Inicializa o gerenciador de moedas
     */
    async initialize() {
        try {
            await this.updateExchangeRates();
            this.startAutoUpdate();
            console.log('Gerenciador de moedas inicializado com sucesso');
        } catch (error) {
            console.error('Erro ao inicializar gerenciador de moedas:', error);
        }
    }

    /**
     * Atualiza as taxas de câmbio via API
     */
    async updateExchangeRates() {
        try {
            const response = await fetch(this.config.apiEndpoint);
            if (!response.ok) {
                throw new Error(`Erro na API: ${response.status}`);
            }

            const data = await response.json();
            const rates = data.rates;

            // Atualiza as taxas para todas as moedas suportadas
            Object.keys(this.config.supported).forEach(currency => {
                if (rates[currency]) {
                    this.exchangeRates[currency] = rates[currency];
                }
            });

            this.lastUpdate = Date.now();
            console.log('Taxas de câmbio atualizadas:', this.exchangeRates);
            
            // Dispara evento de atualização
            this.dispatchEvent('exchangeRatesUpdated', {
                rates: this.exchangeRates,
                timestamp: this.lastUpdate
            });

        } catch (error) {
            console.error('Erro ao atualizar taxas de câmbio:', error);
            // Usa taxas padrão em caso de erro
            this.exchangeRates = { ...this.config.exchangeRates };
        }
    }

    /**
     * Inicia atualização automática das taxas
     */
    startAutoUpdate() {
        if (this.updateTimer) {
            clearInterval(this.updateTimer);
        }

        this.updateTimer = setInterval(() => {
            this.updateExchangeRates();
        }, this.config.updateInterval);
    }

    /**
     * Para a atualização automática
     */
    stopAutoUpdate() {
        if (this.updateTimer) {
            clearInterval(this.updateTimer);
            this.updateTimer = null;
        }
    }

    /**
     * Define a moeda de exibição atual
     */
    setDisplayCurrency(currencyCode) {
        if (!this.config.supported[currencyCode]) {
            throw new Error(`Moeda não suportada: ${currencyCode}`);
        }

        this.currentDisplayCurrency = currencyCode;
        console.log(`Moeda de exibição alterada para: ${currencyCode}`);
        
        // Dispara evento de mudança
        this.dispatchEvent('displayCurrencyChanged', {
            currency: currencyCode,
            currencyInfo: this.config.supported[currencyCode]
        });

        return this.config.supported[currencyCode];
    }

    /**
     * Obtém a moeda de exibição atual
     */
    getDisplayCurrency() {
        return {
            code: this.currentDisplayCurrency,
            info: this.config.supported[this.currentDisplayCurrency]
        };
    }

    /**
     * Obtém todas as moedas suportadas
     */
    getSupportedCurrencies() {
        return Object.keys(this.config.supported).map(code => ({
            code,
            ...this.config.supported[code]
        }));
    }

    /**
     * Converte um valor de uma moeda para outra
     */
    convertCurrency(amount, fromCurrency, toCurrency) {
        if (!this.exchangeRates[fromCurrency] || !this.exchangeRates[toCurrency]) {
            throw new Error(`Taxa de câmbio não disponível para ${fromCurrency} ou ${toCurrency}`);
        }

        // Converte para USD primeiro (moeda base)
        const usdAmount = amount / this.exchangeRates[fromCurrency];
        // Converte de USD para a moeda de destino
        const convertedAmount = usdAmount * this.exchangeRates[toCurrency];

        return this.roundToPrecision(convertedAmount, this.config.supported[toCurrency].precision);
    }

    /**
     * Converte um valor para a moeda de exibição atual
     */
    convertToDisplayCurrency(amount, fromCurrency) {
        return this.convertCurrency(amount, fromCurrency, this.currentDisplayCurrency);
    }

    /**
     * Formata um valor monetário para exibição
     */
    formatCurrency(amount, currencyCode = null) {
        const currency = currencyCode || this.currentDisplayCurrency;
        const currencyInfo = this.config.supported[currency];
        
        if (!currencyInfo) {
            throw new Error(`Moeda não suportada: ${currency}`);
        }

        const precision = currencyInfo.precision;
        const symbol = currencyInfo.symbol;
        const formattedAmount = this.roundToPrecision(amount, precision);

        // Formatação especial para criptomoedas
        if (currency === 'BTC' || currency === 'ETH') {
            return `${formattedAmount} ${symbol}`;
        }

        // Formatação para moedas fiduciárias
        if (currency === 'USD' || currency === 'EUR') {
            return `${symbol}${formattedAmount.toFixed(precision)}`;
        }

        if (currency === 'BRL') {
            return `${symbol} ${formattedAmount.toFixed(precision)}`;
        }

        // Formatação padrão para outras moedas
        return `${formattedAmount.toFixed(precision)} ${symbol}`;
    }

    /**
     * Formata um valor para a moeda de exibição atual
     */
    formatForDisplay(amount, fromCurrency) {
        const convertedAmount = this.convertToDisplayCurrency(amount, fromCurrency);
        return this.formatCurrency(convertedAmount);
    }

    /**
     * Arredonda um valor para a precisão especificada
     */
    roundToPrecision(value, precision) {
        const factor = Math.pow(10, precision);
        return Math.round(value * factor) / factor;
    }

    /**
     * Obtém estatísticas de conversão
     */
    getConversionStats() {
        return {
            currentDisplayCurrency: this.currentDisplayCurrency,
            lastUpdate: this.lastUpdate,
            supportedCurrencies: Object.keys(this.config.supported).length,
            exchangeRates: this.exchangeRates
        };
    }

    /**
     * Valida se uma moeda é suportada
     */
    isCurrencySupported(currencyCode) {
        return !!this.config.supported[currencyCode];
    }

    /**
     * Obtém informações de uma moeda específica
     */
    getCurrencyInfo(currencyCode) {
        return this.config.supported[currencyCode] || null;
    }

    /**
     * Calcula o valor total de um portfólio em uma moeda específica
     */
    calculatePortfolioValue(portfolio, targetCurrency = null) {
        const currency = targetCurrency || this.currentDisplayCurrency;
        let totalValue = 0;

        Object.keys(portfolio).forEach(asset => {
            if (asset !== currency && portfolio[asset] > 0) {
                try {
                    const convertedValue = this.convertCurrency(portfolio[asset], asset, currency);
                    totalValue += convertedValue;
                } catch (error) {
                    console.warn(`Erro ao converter ${asset} para ${currency}:`, error);
                }
            } else if (asset === currency) {
                totalValue += portfolio[asset];
            }
        });

        return this.roundToPrecision(totalValue, this.config.supported[currency].precision);
    }

    /**
     * Dispara eventos customizados
     */
    dispatchEvent(eventName, data) {
        const event = new CustomEvent(eventName, {
            detail: data,
            bubbles: true
        });
        document.dispatchEvent(event);
    }

    /**
     * Limpa recursos e para timers
     */
    destroy() {
        this.stopAutoUpdate();
        this.updateTimer = null;
    }
}

// Exporta a classe e uma instância singleton
export { CurrencyManager };

// Instância global para uso em todo o sistema
export const currencyManager = new CurrencyManager();
