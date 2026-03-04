/* ============================================================
   GRAM TO TOLA — PREMIUM INTERACTIVE ENGINE
   Calculator, Chart.js charts, FAQ, history, scroll reveals.
   ============================================================ */

(() => {
    'use strict';

    // ====== CONSTANTS ======
    const GRAMS_PER_TOLA = 11.6638;
    const MAX_HISTORY = 8;

    // ====== DOM REFS ======
    const gramsInput = document.getElementById('grams-input');
    const tolaInput = document.getElementById('tola-input');
    const resultDisplay = document.getElementById('result-display');
    const swapBtn = document.getElementById('swap-btn');
    const historySection = document.getElementById('history-section');
    const historyList = document.getElementById('history-list');
    const clearHistoryBtn = document.getElementById('clear-history');
    const presetBtns = document.querySelectorAll('.preset-btn');
    const mobileToggle = document.getElementById('mobile-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileClose = document.getElementById('mobile-close');
    const mobileLinks = document.querySelectorAll('.mobile-link');
    const yearEl = document.getElementById('year');

    // ====== INIT ======
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // ====== MOBILE MENU ======
    function openMobileMenu() {
        mobileMenu.classList.add('open');
        mobileMenu.setAttribute('aria-hidden', 'false');
        mobileToggle.setAttribute('aria-expanded', 'true');
        document.body.classList.add('menu-open');
    }

    function closeMobileMenu() {
        mobileMenu.classList.remove('open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        mobileToggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('menu-open');
    }

    mobileToggle?.addEventListener('click', openMobileMenu);
    mobileClose?.addEventListener('click', closeMobileMenu);
    mobileLinks.forEach(link => link.addEventListener('click', closeMobileMenu));

    // ====== CALCULATOR ======
    let conversionHistory = JSON.parse(localStorage.getItem('gtConvHistory') || '[]');

    function formatNumber(num, decimals = 4) {
        return parseFloat(num.toFixed(decimals)).toLocaleString('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: decimals
        });
    }

    function updateResult(grams, tola) {
        resultDisplay.innerHTML = `
            <span class="result-text">
                <span class="result-highlight">${formatNumber(grams)} g</span>
                &nbsp;=&nbsp;
                <span class="result-highlight">${formatNumber(tola)} tola</span>
            </span>
        `;
    }

    function addToHistory(grams, tola) {
        const entry = {
            grams: parseFloat(grams.toFixed(4)),
            tola: parseFloat(tola.toFixed(4)),
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        };
        conversionHistory.unshift(entry);
        if (conversionHistory.length > MAX_HISTORY) conversionHistory.pop();
        localStorage.setItem('gtConvHistory', JSON.stringify(conversionHistory));
        renderHistory();
    }

    function renderHistory() {
        if (conversionHistory.length === 0) {
            historySection.style.display = 'none';
            return;
        }
        historySection.style.display = 'block';
        historyList.innerHTML = conversionHistory.map(h => `
            <div class="history-item">
                <span class="hist-values">${formatNumber(h.grams)} g = ${formatNumber(h.tola)} tola</span>
                <span class="hist-time">${h.time}</span>
            </div>
        `).join('');
    }

    gramsInput?.addEventListener('input', () => {
        const val = parseFloat(gramsInput.value);
        if (isNaN(val) || val < 0) {
            tolaInput.value = '';
            resultDisplay.innerHTML = '<span class="result-text">Enter a value to see the conversion</span>';
            return;
        }
        const tola = val / GRAMS_PER_TOLA;
        tolaInput.value = parseFloat(tola.toFixed(6));
        updateResult(val, tola);
        clearPresetActive();
    });

    tolaInput?.addEventListener('input', () => {
        const val = parseFloat(tolaInput.value);
        if (isNaN(val) || val < 0) {
            gramsInput.value = '';
            resultDisplay.innerHTML = '<span class="result-text">Enter a value to see the conversion</span>';
            return;
        }
        const grams = val * GRAMS_PER_TOLA;
        gramsInput.value = parseFloat(grams.toFixed(6));
        updateResult(grams, val);
    });

    // Log to history on blur
    gramsInput?.addEventListener('change', () => {
        const g = parseFloat(gramsInput.value);
        if (!isNaN(g) && g > 0) addToHistory(g, g / GRAMS_PER_TOLA);
    });
    tolaInput?.addEventListener('change', () => {
        const t = parseFloat(tolaInput.value);
        if (!isNaN(t) && t > 0) addToHistory(t * GRAMS_PER_TOLA, t);
    });

    // Swap button animation trigger
    swapBtn?.addEventListener('click', () => {
        const gVal = gramsInput.value;
        const tVal = tolaInput.value;
        gramsInput.value = tVal;
        tolaInput.value = gVal;
        // Trigger calculation
        if (gramsInput.value) {
            gramsInput.dispatchEvent(new Event('input'));
        }
    });
    swapBtn?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            swapBtn.click();
        }
    });

    // Preset buttons
    function clearPresetActive() {
        presetBtns.forEach(b => b.classList.remove('active'));
    }

    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const grams = parseFloat(btn.dataset.grams);
            gramsInput.value = grams;
            gramsInput.dispatchEvent(new Event('input'));
            clearPresetActive();
            btn.classList.add('active');
            addToHistory(grams, grams / GRAMS_PER_TOLA);
        });
    });

    // Clear history
    clearHistoryBtn?.addEventListener('click', () => {
        conversionHistory = [];
        localStorage.removeItem('gtConvHistory');
        renderHistory();
    });

    // Render initial history
    renderHistory();

    // ====== REFERENCE TABLE ======
    const tableBody = document.querySelector('#ref-table tbody');
    if (tableBody) {
        const leftVals = [1, 2, 5, 8, 10, 15, 20, 25, 30, 50];
        const rightVals = [75, 100, 150, 200, 250, 500, 750, 1000, 2000, 5000];

        let rows = '';
        for (let i = 0; i < leftVals.length; i++) {
            const lGram = leftVals[i];
            const lTola = (lGram / GRAMS_PER_TOLA);
            const rGram = rightVals[i];
            const rTola = (rGram / GRAMS_PER_TOLA);
            rows += `
                <tr>
                    <td class="gram-val">${lGram.toLocaleString()} g</td>
                    <td class="tola-val">${formatNumber(lTola)}</td>
                    <td class="gram-val">${rGram.toLocaleString()} g</td>
                    <td class="tola-val">${formatNumber(rTola)}</td>
                </tr>
            `;
        }
        tableBody.innerHTML = rows;
    }

    // ====== CHARTS ======
    function generateGoldPriceData(basePrice, days = 30) {
        const data = [];
        const labels = [];
        let price = basePrice;
        const today = new Date();

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));

            // Realistic-ish random walk with mean reversion
            const change = (Math.random() - 0.48) * basePrice * 0.012;
            const meanReversion = (basePrice - price) * 0.05;
            price += change + meanReversion;
            price = Math.max(price * 0.92, Math.min(price * 1.08, price));
            data.push(Math.round(price));
        }

        return { labels, data };
    }

    function createChartGradient(ctx, colorStart, colorEnd) {
        const gradient = ctx.createLinearGradient(0, 0, 0, 260);
        gradient.addColorStop(0, colorStart);
        gradient.addColorStop(1, colorEnd);
        return gradient;
    }

    function buildChart(canvasId, title, basePrice) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return null;

        const ctx = canvas.getContext('2d');
        const { labels, data } = generateGoldPriceData(basePrice);

        const fillGradient = createChartGradient(ctx, 'rgba(246, 211, 101, 0.2)', 'rgba(246, 211, 101, 0.01)');
        const lineGradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
        lineGradient.addColorStop(0, '#f6d365');
        lineGradient.addColorStop(1, '#d4a017');

        const chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: title,
                    data,
                    borderColor: lineGradient,
                    backgroundColor: fillGradient,
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointHoverBackgroundColor: '#f6d365',
                    pointHoverBorderColor: '#0a0a0f',
                    pointHoverBorderWidth: 2,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(17, 17, 24, 0.95)',
                        titleColor: '#f6d365',
                        bodyColor: '#f0eee6',
                        borderColor: 'rgba(246, 211, 101, 0.2)',
                        borderWidth: 1,
                        padding: 12,
                        displayColors: false,
                        titleFont: { family: 'Outfit', size: 13, weight: '600' },
                        bodyFont: { family: 'Inter', size: 12 },
                        callbacks: {
                            label: (context) => `PKR ${context.parsed.y.toLocaleString()}`
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.04)',
                            drawBorder: false,
                        },
                        ticks: {
                            color: 'rgba(240, 238, 230, 0.35)',
                            font: { size: 11, family: 'Inter' },
                            maxTicksLimit: 8,
                        },
                        border: { display: false }
                    },
                    y: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.04)',
                            drawBorder: false,
                        },
                        ticks: {
                            color: 'rgba(240, 238, 230, 0.35)',
                            font: { size: 11, family: 'Inter' },
                            callback: (value) => 'PKR ' + (value / 1000).toFixed(0) + 'K'
                        },
                        border: { display: false }
                    }
                }
            }
        });

        return { chart, data };
    }

    // ====== REAL-TIME GOLD PRICE API ======
    const GOLD_API_KEY = "goldapi-excsmmc9fjiy-io";
    const CACHE_KEY = "gtRealtimePrice";
    const CACHE_DURATION_MS = 12 * 60 * 60 * 1000; // 12 hours

    async function getRealTimeGoldPricePKR() {
        try {
            const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
            if (cached && Date.now() - cached.timestamp < CACHE_DURATION_MS) {
                return cached.data;
            }

            const goldRes = await fetch("https://www.goldapi.io/api/XAU/USD", {
                headers: { "x-access-token": GOLD_API_KEY, "Content-Type": "application/json" }
            });
            const goldData = await goldRes.json();
            if (!goldData || !goldData.price_gram_24k) throw new Error("Invalid GoldAPI data");

            const currRes = await fetch("https://open.er-api.com/v6/latest/USD");
            const currData = await currRes.json();
            if (!currData || !currData.rates || !currData.rates.PKR) throw new Error("Invalid Currency API data");

            const priceGramPKR = goldData.price_gram_24k * currData.rates.PKR;
            const priceTolaPKR = priceGramPKR * GRAMS_PER_TOLA;

            const result = { gramPrice: priceGramPKR, tolaPrice: priceTolaPKR };
            localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data: result }));
            return result;
        } catch (error) {
            console.error("Failed to fetch real-time gold price:", error);
            return { gramPrice: 24171, tolaPrice: 282000 };
        }
    }

    let tolaChart, gramChart;

    // Update Stats
    function updateStats() {
        if (!tolaChart || !tolaChart.data.length || !gramChart || !gramChart.data.length) return;

        // Tola stats
        const tData = tolaChart.data;
        const highest = Math.max(...tData);
        const lowest = Math.min(...tData);
        const average = Math.round(tData.reduce((a, b) => a + b, 0) / tData.length);
        const volatility = ((highest - lowest) / average * 100).toFixed(1);
        const tChange = ((tData[tData.length - 1] - tData[0]) / tData[0] * 100).toFixed(1);

        document.getElementById('highest-price').textContent = 'PKR ' + highest.toLocaleString();
        document.getElementById('lowest-price').textContent = 'PKR ' + lowest.toLocaleString();
        document.getElementById('avg-price').textContent = 'PKR ' + average.toLocaleString();
        document.getElementById('volatility').textContent = volatility + '%';

        // Update change badges
        const tolaChangeEl = document.getElementById('tola-change');
        if (tolaChangeEl) {
            tolaChangeEl.textContent = (tChange >= 0 ? '+' : '') + tChange + '%';
            tolaChangeEl.className = 'chart-change ' + (tChange >= 0 ? 'positive' : 'negative');
        }

        const gramChangeEl = document.getElementById('gram-change');
        const gData = gramChart.data;
        if (gramChangeEl && gData) {
            const gChange = ((gData[gData.length - 1] - gData[0]) / gData[0] * 100).toFixed(1);
            gramChangeEl.textContent = (gChange >= 0 ? '+' : '') + gChange + '%';
            gramChangeEl.className = 'chart-change ' + (gChange >= 0 ? 'positive' : 'negative');
        }
    }

    async function initData() {
        const livePrices = await getRealTimeGoldPricePKR();

        tolaChart = buildChart('tola-chart', 'Gold / Tola (PKR)', livePrices.tolaPrice);
        gramChart = buildChart('gram-chart', 'Gold / Gram (PKR)', livePrices.gramPrice);

        updateStats();
    }

    // ====== SCROLL REVEAL ======
    function initScrollReveal() {
        const revealItems = document.querySelectorAll(
            '.section-header, .calculator-card, .table-wrapper, .chart-card, .stat-card, .step-card, .faq-item, .history-section'
        );

        revealItems.forEach(el => el.classList.add('reveal'));

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        revealItems.forEach(el => observer.observe(el));
    }

    // ====== SMOOTH SCROLL FOR NAV ======
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const id = anchor.getAttribute('href');
            if (id === '#') return;
            const target = document.querySelector(id);
            if (target) {
                e.preventDefault();
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
            }
        });
    });

    // ====== HEADER SCROLL EFFECT ======
    let lastScroll = 0;
    const header = document.getElementById('site-header');

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        if (currentScroll > 50) {
            header.style.background = 'rgba(10, 10, 15, 0.95)';
            header.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.3)';
        } else {
            header.style.background = 'rgba(10, 10, 15, 0.8)';
            header.style.boxShadow = 'none';
        }
        lastScroll = currentScroll;
    }, { passive: true });

    // ====== INIT ON DOM READY ======
    initScrollReveal();
    initData();

})();
