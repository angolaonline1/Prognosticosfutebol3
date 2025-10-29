let predictions = [];
let currentFilter = 'hoje';
let currentLeague = 'all';
let isLoading = true;

function formatDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
        return 'Hoje';
    } else if (date.toDateString() === tomorrow.toDateString()) {
        return 'Amanhã';
    } else {
        return date.toLocaleDateString('pt-AO', { day: '2-digit', month: '2-digit' });
    }
}

function createPredictionCard(prediction) {
    const card = document.createElement('div');
    card.className = 'prediction-card';
    card.dataset.league = prediction.league.toLowerCase().replace(/\s+/g, '-');
    card.dataset.date = prediction.date;

    const confidenceClass = `confidence-${prediction.confidence}`;
    const confidenceText = {
        'high': 'Alta Confiança',
        'medium': 'Média Confiança',
        'low': 'Baixa Confiança'
    }[prediction.confidence];

    card.innerHTML = `
        <div class="card-header">
            <span class="league-badge">${prediction.league}</span>
            <span class="match-time">${formatDate(prediction.date)} - ${prediction.time}</span>
        </div>
        
        <div class="teams-section">
            <div class="teams">
                <div class="team">
                    <div class="team-name">${prediction.homeTeam}</div>
                </div>
                <div class="vs">VS</div>
                <div class="team">
                    <div class="team-name">${prediction.awayTeam}</div>
                </div>
            </div>
            
            <div class="prediction-badge">
                <div class="prediction-type">Prognóstico Recomendado IA</div>
                <div class="prediction-value">${prediction.prediction}</div>
                <div class="prediction-type">${prediction.predictionCode}</div>
            </div>
            
            <div class="odds-section">
                <div class="odd-item">
                    <div class="odd-label">Casa (1)</div>
                    <div class="odd-value">${prediction.odds.home.toFixed(2)}</div>
                </div>
                <div class="odd-item">
                    <div class="odd-label">Empate (X)</div>
                    <div class="odd-value">${prediction.odds.draw.toFixed(2)}</div>
                </div>
                <div class="odd-item">
                    <div class="odd-label">Fora (2)</div>
                    <div class="odd-value">${prediction.odds.away.toFixed(2)}</div>
                </div>
            </div>
            
            <div style="text-align: center; margin-top: 1rem;">
                <div class="odd-label">Odd Recomendada</div>
                <div class="odd-value" style="font-size: 1.5rem;">${prediction.mainOdd.toFixed(2)}</div>
                <div class="probability">Probabilidade IA: ${prediction.probability}%</div>
                <span class="confidence-badge ${confidenceClass}">${confidenceText}</span>
            </div>
        </div>
        
        <div class="analysis-section">
            <h3 class="analysis-title">
                <i class="fas fa-robot"></i> Por que este prognóstico é perfeito?
            </h3>
            <ul class="analysis-points">
                ${prediction.analysis.map(point => `<li>${point}</li>`).join('')}
            </ul>
            
            <div class="stats-preview">
                <div class="stat-item">
                    <div class="stat-label">Forma Casa</div>
                    <div class="stat-value">${prediction.stats.homeForm}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">Forma Fora</div>
                    <div class="stat-value">${prediction.stats.awayForm}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">Confrontos</div>
                    <div class="stat-value">${prediction.stats.h2h}</div>
                </div>
                <div class="stat-item">
                    <div class="stat-label">Gols</div>
                    <div class="stat-value">${prediction.stats.goals}</div>
                </div>
            </div>
        </div>
        
        <div class="card-footer">
            <button class="bet-button" onclick="window.open('https://bantubet.co.ao/affiliates/?btag=CR7_l358996', '_blank')">
                <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 60'%3E%3Crect fill='%23FFFFFF' width='200' height='60' rx='5'/%3E%3Ctext x='100' y='35' font-family='Arial, sans-serif' font-size='20' font-weight='bold' fill='%23FF6B00' text-anchor='middle'%3EBANTUBET%3C/text%3E%3C/svg%3E" alt="Bantubet">
                APOSTAR AGORA - Bônus 50.000 Kz
            </button>
        </div>
    `;

    return card;
}

function filterPredictions() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return predictions.filter(pred => {
        const predDate = new Date(pred.date);
        predDate.setHours(0, 0, 0, 0);
        
        const dayDiff = Math.floor((predDate - today) / (1000 * 60 * 60 * 24));
        
        let dateMatch = false;
        switch(currentFilter) {
            case 'hoje':
                dateMatch = dayDiff === 0;
                break;
            case 'amanha':
                dateMatch = dayDiff === 1;
                break;
            case 'proximo':
                dateMatch = dayDiff >= 0 && dayDiff <= 3;
                break;
            case 'passado':
                dateMatch = dayDiff < 0;
                break;
            default:
                dateMatch = true;
        }
        
        const leagueMatch = currentLeague === 'all' || 
                          pred.league.toLowerCase().replace(/\s+/g, '-') === currentLeague;
        
        return dateMatch && leagueMatch;
    });
}

function showLoading(container) {
    container.innerHTML = `
        <div class="loading">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Gerando prognósticos com IA...</p>
        </div>
    `;
}

function renderPredictions() {
    const highlightsContainer = document.getElementById('highlights-container');
    const leaguesContainer = document.getElementById('leagues-container');
    const allContainer = document.getElementById('all-predictions-container');
    
    if (isLoading) {
        showLoading(highlightsContainer);
        leaguesContainer.innerHTML = '';
        allContainer.innerHTML = '';
        return;
    }
    
    const filtered = filterPredictions();
    const highlights = filtered.filter(p => p.highlight);
    const leagues = filtered.filter(p => !p.highlight && currentLeague === 'all');
    const all = filtered.filter(p => !p.highlight && currentLeague !== 'all');
    
    highlightsContainer.innerHTML = '';
    leaguesContainer.innerHTML = '';
    allContainer.innerHTML = '';
    
    if (highlights.length === 0 && filtered.length === 0) {
        highlightsContainer.innerHTML = `
            <div class="no-predictions">
                <i class="fas fa-calendar-times"></i>
                <h3>Nenhum prognóstico disponível</h3>
                <p>Não há prognósticos para o filtro selecionado.</p>
            </div>
        `;
        return;
    }
    
    highlights.forEach(pred => {
        highlightsContainer.appendChild(createPredictionCard(pred));
    });
    
    if (currentLeague === 'all') {
        leagues.forEach(pred => {
            leaguesContainer.appendChild(createPredictionCard(pred));
        });
    } else {
        all.forEach(pred => {
            allContainer.appendChild(createPredictionCard(pred));
        });
    }
}

async function loadPredictions() {
    try {
        console.log('Iniciando carregamento de prognósticos...');
        isLoading = true;
        renderPredictions();
        
        const response = await fetch('/api/predictions');
        console.log('Response status:', response.status);
        
        if (!response.ok) {
            throw new Error('Erro ao carregar prognósticos');
        }
        
        const data = await response.json();
        console.log('Prognósticos recebidos:', data.length);
        predictions = data;
        isLoading = false;
        renderPredictions();
        console.log('Renderização concluída!');
    } catch (error) {
        console.error('Erro:', error);
        isLoading = false;
        const highlightsContainer = document.getElementById('highlights-container');
        if (highlightsContainer) {
            highlightsContainer.innerHTML = `
                <div class="no-predictions">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Erro ao carregar prognósticos</h3>
                    <p>Tente novamente mais tarde.</p>
                    <p style="font-size: 0.9rem; color: #888;">${error.message}</p>
                </div>
            `;
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    loadPredictions();
    
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            renderPredictions();
        });
    });
    
    document.querySelectorAll('.league-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.league-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentLeague = this.dataset.league;
            renderPredictions();
        });
    });
    
    document.getElementById('custom-date').addEventListener('change', function(e) {
        const selectedDate = new Date(e.target.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate < today) {
            currentFilter = 'passado';
        } else if (selectedDate.toDateString() === today.toDateString()) {
            currentFilter = 'hoje';
        } else {
            currentFilter = 'proximo';
        }
        
        document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        renderPredictions();
    });
    
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', function(e) {
            document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });
});
