class TechnicalIndicators {
    constructor() {
        this.indicators = {};
        this.cache = new Map();
        this.cacheTimeout = 5 * 60 * 1000; // 5 minutos
    }

    // RSI (Relative Strength Index)
    calculateRSI(prices, period = 14) {
        const cacheKey = `rsi_${period}_${prices.join('_')}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        if (prices.length < period + 1) return null;

        let gains = 0;
        let losses = 0;

        // Calcular ganhos e perdas iniciais
        for (let i = 1; i <= period; i++) {
            const change = prices[i] - prices[i - 1];
            if (change > 0) {
                gains += change;
            } else {
                losses -= change;
            }
        }

        let avgGain = gains / period;
        let avgLoss = losses / period;

        const rsiValues = [];
        rsiValues.push(100 - (100 / (1 + avgGain / avgLoss)));

        // Calcular RSI para os preços restantes
        for (let i = period + 1; i < prices.length; i++) {
            const change = prices[i] - prices[i - 1];
            let currentGain = 0;
            let currentLoss = 0;

            if (change > 0) {
                currentGain = change;
            } else {
                currentLoss = -change;
            }

            avgGain = (avgGain * (period - 1) + currentGain) / period;
            avgLoss = (avgLoss * (period - 1) + currentLoss) / period;

            const rs = avgGain / avgLoss;
            rsiValues.push(100 - (100 / (1 + rs)));
        }

        this.setCache(cacheKey, rsiValues);
        return rsiValues;
    }

    // MACD (Moving Average Convergence Divergence)
    calculateMACD(prices, fastPeriod = 12, slowPeriod = 26, signalPeriod = 9) {
        const cacheKey = `macd_${fastPeriod}_${slowPeriod}_${signalPeriod}_${prices.join('_')}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        if (prices.length < slowPeriod) return null;

        const fastEMA = this.calculateEMA(prices, fastPeriod);
        const slowEMA = this.calculateEMA(prices, slowPeriod);

        const macdLine = [];
        for (let i = 0; i < prices.length; i++) {
            macdLine.push(fastEMA[i] - slowEMA[i]);
        }

        const signalLine = this.calculateEMA(macdLine, signalPeriod);
        const histogram = [];

        for (let i = 0; i < macdLine.length; i++) {
            histogram.push(macdLine[i] - (signalLine[i] || 0));
        }

        const result = {
            macd: macdLine,
            signal: signalLine,
            histogram: histogram
        };

        this.setCache(cacheKey, result);
        return result;
    }

    // Bollinger Bands
    calculateBollingerBands(prices, period = 20, standardDeviations = 2) {
        const cacheKey = `bb_${period}_${standardDeviations}_${prices.join('_')}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        if (prices.length < period) return null;

        const sma = this.calculateSMA(prices, period);
        const upper = [];
        const lower = [];
        const middle = [];

        for (let i = period - 1; i < prices.length; i++) {
            const slice = prices.slice(i - period + 1, i + 1);
            const mean = slice.reduce((sum, price) => sum + price, 0) / period;
            const variance = slice.reduce((sum, price) => sum + Math.pow(price - mean, 2), 0) / period;
            const stdDev = Math.sqrt(variance);

            middle.push(mean);
            upper.push(mean + (standardDeviations * stdDev));
            lower.push(mean - (standardDeviations * stdDev));
        }

        const result = { upper, middle, lower };
        this.setCache(cacheKey, result);
        return result;
    }

    // Médias Móveis
    calculateSMA(prices, period) {
        const cacheKey = `sma_${period}_${prices.join('_')}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        if (prices.length < period) return null;

        const sma = [];
        for (let i = period - 1; i < prices.length; i++) {
            const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
            sma.push(sum / period);
        }

        this.setCache(cacheKey, sma);
        return sma;
    }

    calculateEMA(prices, period) {
        const cacheKey = `ema_${period}_${prices.join('_')}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        if (prices.length < period) return null;

        const multiplier = 2 / (period + 1);
        const ema = [];

        // Primeiro valor EMA é igual ao primeiro SMA
        let currentEMA = prices.slice(0, period).reduce((sum, price) => sum + price, 0) / period;
        ema.push(currentEMA);

        // Calcular EMA para os preços restantes
        for (let i = period; i < prices.length; i++) {
            currentEMA = (prices[i] * multiplier) + (currentEMA * (1 - multiplier));
            ema.push(currentEMA);
        }

        this.setCache(cacheKey, ema);
        return ema;
    }

    calculateWMA(prices, period) {
        const cacheKey = `wma_${period}_${prices.join('_')}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        if (prices.length < period) return null;

        const wma = [];
        for (let i = period - 1; i < prices.length; i++) {
            let weightedSum = 0;
            let weightSum = 0;

            for (let j = 0; j < period; j++) {
                const weight = j + 1;
                weightedSum += prices[i - j] * weight;
                weightSum += weight;
            }

            wma.push(weightedSum / weightSum);
        }

        this.setCache(cacheKey, wma);
        return wma;
    }

    // Stochastic Oscillator
    calculateStochastic(highs, lows, closes, kPeriod = 14, dPeriod = 3) {
        const cacheKey = `stoch_${kPeriod}_${dPeriod}_${highs.join('_')}_${lows.join('_')}_${closes.join('_')}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        if (closes.length < kPeriod) return null;

        const kValues = [];
        for (let i = kPeriod - 1; i < closes.length; i++) {
            const highestHigh = Math.max(...highs.slice(i - kPeriod + 1, i + 1));
            const lowestLow = Math.min(...lows.slice(i - kPeriod + 1, i + 1));
            const currentClose = closes[i];

            const k = ((currentClose - lowestLow) / (highestHigh - lowestLow)) * 100;
            kValues.push(k);
        }

        const dValues = this.calculateSMA(kValues, dPeriod);

        const result = { k: kValues, d: dValues };
        this.setCache(cacheKey, result);
        return result;
    }

    // Williams %R
    calculateWilliamsR(highs, lows, closes, period = 14) {
        const cacheKey = `williamsr_${period}_${highs.join('_')}_${lows.join('_')}_${closes.join('_')}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        if (closes.length < period) return null;

        const williamsR = [];
        for (let i = period - 1; i < closes.length; i++) {
            const highestHigh = Math.max(...highs.slice(i - period + 1, i + 1));
            const lowestLow = Math.min(...lows.slice(i - period + 1, i + 1));
            const currentClose = closes[i];

            const r = ((highestHigh - currentClose) / (highestHigh - lowestLow)) * -100;
            williamsR.push(r);
        }

        this.setCache(cacheKey, williamsR);
        return williamsR;
    }

    // ATR (Average True Range)
    calculateATR(highs, lows, closes, period = 14) {
        const cacheKey = `atr_${period}_${highs.join('_')}_${lows.join('_')}_${closes.join('_')}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        if (closes.length < period + 1) return null;

        const trueRanges = [];
        for (let i = 1; i < closes.length; i++) {
            const high = highs[i];
            const low = lows[i];
            const prevClose = closes[i - 1];

            const tr1 = high - low;
            const tr2 = Math.abs(high - prevClose);
            const tr3 = Math.abs(low - prevClose);

            trueRanges.push(Math.max(tr1, tr2, tr3));
        }

        const atr = this.calculateEMA(trueRanges, period);

        this.setCache(cacheKey, atr);
        return atr;
    }

    // ADX (Average Directional Index)
    calculateADX(highs, lows, closes, period = 14) {
        const cacheKey = `adx_${period}_${highs.join('_')}_${lows.join('_')}_${closes.join('_')}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        if (closes.length < period + 1) return null;

        const plusDM = [];
        const minusDM = [];

        for (let i = 1; i < closes.length; i++) {
            const highDiff = highs[i] - highs[i - 1];
            const lowDiff = lows[i - 1] - lows[i];

            if (highDiff > lowDiff && highDiff > 0) {
                plusDM.push(highDiff);
            } else {
                plusDM.push(0);
            }

            if (lowDiff > highDiff && lowDiff > 0) {
                minusDM.push(lowDiff);
            } else {
                minusDM.push(0);
            }
        }

        const atr = this.calculateATR(highs, lows, closes, period);
        const plusDI = this.calculateEMA(plusDM, period).map((dm, i) => (dm / atr[i]) * 100);
        const minusDI = this.calculateEMA(minusDM, period).map((dm, i) => (dm / atr[i]) * 100);

        const dx = plusDI.map((plus, i) => {
            const minus = minusDI[i];
            return Math.abs(plus - minus) / (plus + minus) * 100;
        });

        const adx = this.calculateEMA(dx, period);

        const result = { adx, plusDI, minusDI };
        this.setCache(cacheKey, result);
        return result;
    }

    // CCI (Commodity Channel Index)
    calculateCCI(highs, lows, closes, period = 20) {
        const cacheKey = `cci_${period}_${highs.join('_')}_${lows.join('_')}_${closes.join('_')}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        if (closes.length < period) return null;

        const cci = [];
        for (let i = period - 1; i < closes.length; i++) {
            const slice = closes.slice(i - period + 1, i + 1);
            const typicalPrices = slice.map((close, j) => {
                return (close + highs[i - period + 1 + j] + lows[i - period + 1 + j]) / 3;
            });

            const sma = typicalPrices.reduce((sum, price) => sum + price, 0) / period;
            const meanDeviation = typicalPrices.reduce((sum, price) => sum + Math.abs(price - sma), 0) / period;

            const cciValue = (typicalPrices[typicalPrices.length - 1] - sma) / (0.015 * meanDeviation);
            cci.push(cciValue);
        }

        this.setCache(cacheKey, cci);
        return cci;
    }

    // Parabolic SAR
    calculateParabolicSAR(highs, lows, acceleration = 0.02, maximum = 0.2) {
        const cacheKey = `psar_${acceleration}_${maximum}_${highs.join('_')}_${lows.join('_')}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        if (highs.length < 2) return null;

        const sar = [lows[0]];
        let af = acceleration;
        let ep = lows[0];
        let isLong = true;

        for (let i = 1; i < highs.length; i++) {
            const currentHigh = highs[i];
            const currentLow = lows[i];
            const prevSar = sar[i - 1];

            if (isLong) {
                if (currentLow < prevSar) {
                    isLong = false;
                    sar.push(ep);
                    ep = currentLow;
                    af = acceleration;
                } else {
                    sar.push(prevSar);
                    if (currentHigh > ep) {
                        ep = currentHigh;
                        af = Math.min(af + acceleration, maximum);
                    }
                }
            } else {
                if (currentHigh > prevSar) {
                    isLong = true;
                    sar.push(ep);
                    ep = currentHigh;
                    af = acceleration;
                } else {
                    sar.push(prevSar);
                    if (currentLow < ep) {
                        ep = currentLow;
                        af = Math.min(af + acceleration, maximum);
                    }
                }
            }
        }

        this.setCache(cacheKey, sar);
        return sar;
    }

    // Fibonacci Retracements
    calculateFibonacciRetracements(high, low) {
        const cacheKey = `fib_${high}_${low}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        const diff = high - low;
        const levels = {
            0: low,
            0.236: low + 0.236 * diff,
            0.382: low + 0.382 * diff,
            0.5: low + 0.5 * diff,
            0.618: low + 0.618 * diff,
            0.786: low + 0.786 * diff,
            1: high
        };

        this.setCache(cacheKey, levels);
        return levels;
    }

    // Suporte e Resistência
    calculateSupportResistance(prices, period = 20, threshold = 0.02) {
        const cacheKey = `sr_${period}_${threshold}_${prices.join('_')}`;
        if (this.isCacheValid(cacheKey)) {
            return this.cache.get(cacheKey).value;
        }

        const highs = [];
        const lows = [];

        for (let i = period; i < prices.length - period; i++) {
            const leftSlice = prices.slice(i - period, i);
            const rightSlice = prices.slice(i + 1, i + period + 1);
            const current = prices[i];

            const leftMax = Math.max(...leftSlice);
            const leftMin = Math.min(...leftSlice);
            const rightMax = Math.max(...rightSlice);
            const rightMin = Math.min(...rightSlice);

            // Resistência
            if (current >= leftMax && current >= rightMax) {
                highs.push({ price: current, index: i });
            }

            // Suporte
            if (current <= leftMin && current <= rightMin) {
                lows.push({ price: current, index: i });
            }
        }

        // Agrupar níveis próximos
        const resistance = this.groupLevels(highs, threshold);
        const support = this.groupLevels(lows, threshold);

        const result = { resistance, support };
        this.setCache(cacheKey, result);
        return result;
    }

    // Agrupar níveis de preço próximos
    groupLevels(levels, threshold) {
        if (levels.length === 0) return [];

        const grouped = [];
        const sorted = levels.sort((a, b) => a.price - b.price);

        let currentGroup = [sorted[0]];

        for (let i = 1; i < sorted.length; i++) {
            const current = sorted[i];
            const lastInGroup = currentGroup[currentGroup.length - 1];

            if (Math.abs(current.price - lastInGroup.price) / lastInGroup.price <= threshold) {
                currentGroup.push(current);
            } else {
                // Calcular preço médio do grupo
                const avgPrice = currentGroup.reduce((sum, level) => sum + level.price, 0) / currentGroup.length;
                const strength = currentGroup.length;
                grouped.push({ price: avgPrice, strength, levels: currentGroup });

                currentGroup = [current];
            }
        }

        // Adicionar último grupo
        if (currentGroup.length > 0) {
            const avgPrice = currentGroup.reduce((sum, level) => sum + level.price, 0) / currentGroup.length;
            const strength = currentGroup.length;
            grouped.push({ price: avgPrice, strength, levels: currentGroup });
        }

        return grouped.sort((a, b) => b.strength - a.strength);
    }

    // Sistema de Cache
    setCache(key, value) {
        this.cache.set(key, {
            value,
            timestamp: Date.now()
        });
    }

    isCacheValid(key) {
        const cached = this.cache.get(key);
        if (!cached) return false;

        return (Date.now() - cached.timestamp) < this.cacheTimeout;
    }

    clearCache() {
        this.cache.clear();
    }

    // Obter todos os indicadores para um conjunto de dados
    getAllIndicators(ohlcData) {
        const { opens, highs, lows, closes } = ohlcData;
        const prices = closes;

        return {
            rsi: this.calculateRSI(prices),
            macd: this.calculateMACD(prices),
            bb: this.calculateBollingerBands(prices),
            sma: {
                short: this.calculateSMA(prices, 9),
                medium: this.calculateSMA(prices, 21),
                long: this.calculateSMA(prices, 50)
            },
            ema: {
                short: this.calculateEMA(prices, 9),
                medium: this.calculateEMA(prices, 21),
                long: this.calculateEMA(prices, 50)
            },
            stochastic: this.calculateStochastic(highs, lows, closes),
            williamsR: this.calculateWilliamsR(highs, lows, closes),
            atr: this.calculateATR(highs, lows, closes),
            adx: this.calculateADX(highs, lows, closes),
            cci: this.calculateCCI(highs, lows, closes),
            psar: this.calculateParabolicSAR(highs, lows),
            supportResistance: this.calculateSupportResistance(prices)
        };
    }
}

export default TechnicalIndicators;

