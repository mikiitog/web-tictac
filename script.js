// Variables globales
let birthDate = null;
let sleepHours = 0;
let workHours = 0;
let targetDate = null;
let counterIntervalId = null;

// Elementos del DOM
const form = document.getElementById('form');
const birthDateInput = document.getElementById('birthDate');
const sleepHoursInput = document.getElementById('sleepHours');
const workHoursInput = document.getElementById('workHours');
const errorDiv = document.getElementById('error');
const ageOutput = document.getElementById('age');
const lifeLivedOutput = document.getElementById('lifeLived');
const lifeRemainingOutput = document.getElementById('lifeRemaining');
const sleepLivedOutput = document.getElementById('sleepLived');
const sleepRemainingOutput = document.getElementById('sleepRemaining');
const workLivedOutput = document.getElementById('workLived');
const workRemainingOutput = document.getElementById('workRemaining');
const millisCounter = document.getElementById('millisCounter');
const lifePercentLabel = document.getElementById('lifePercentLabel');
const lifeProgressBar = document.getElementById('lifeProgressBar');

const donutCanvas = document.getElementById('lifeDonutChart');
const barCanvas = document.getElementById('sleepWorkBarChart');

let donutChart = null;
let barChart = null;

const MS_PER_DAY = 1000 * 60 * 60 * 24;

// Event listeners
form.addEventListener('submit', handleFormSubmit);
form.addEventListener('reset', handleFormReset);
form.addEventListener('input', handleFormInputChange);

function handleFormSubmit(event) {
    event.preventDefault();
    clearError();

    if (!parseInputs()) {
        return;
    }

    if (!validateInputs()) {
        return;
    }

    updateDashboard();
    startCounter();
}

function handleFormReset() {
    birthDate = null;
    sleepHours = 0;
    workHours = 0;
    targetDate = null;
    clearInterval(counterIntervalId);

    ageOutput.textContent = '--';
    lifeLivedOutput.textContent = '--';
    lifeRemainingOutput.textContent = '--';
    sleepLivedOutput.textContent = '--';
    sleepRemainingOutput.textContent = '--';
    workLivedOutput.textContent = '--';
    workRemainingOutput.textContent = '--';
    millisCounter.textContent = '000000000000000';
    lifePercentLabel.textContent = '0%';
    lifeProgressBar.style.width = '0%';

    if (donutChart) {
        donutChart.data.datasets[0].data = [0, 100];
        donutChart.update();
    }

    if (barChart) {
        barChart.data.datasets[0].data = [0, 0];
        barChart.update();
    }
}

function handleFormInputChange() {
    if (!parseInputs()) {
        return;
    }

    if (!validateInputs(true)) {
        return;
    }

    if (targetDate) {
        updateDashboard();
        if (!counterIntervalId) {
            startCounter();
        }
    }
}

function parseInputs() {
    if (!birthDateInput.value || !sleepHoursInput.value || !workHoursInput.value) {
        return false;
    }

    birthDate = new Date(birthDateInput.value);
    sleepHours = parseFloat(sleepHoursInput.value);
    workHours = parseFloat(workHoursInput.value);
    targetDate = new Date(birthDate);
    targetDate.setFullYear(birthDate.getFullYear() + 80);

    return true;
}

function validateInputs(isLiveUpdate = false) {
    const now = new Date();

    if (birthDate > now) {
        if (!isLiveUpdate) showError('La fecha de nacimiento debe ser en el pasado.');
        return false;
    }

    if (sleepHours < 0 || sleepHours > 24 || workHours < 0 || workHours > 24) {
        if (!isLiveUpdate) showError('Las horas deben estar entre 0 y 24.');
        return false;
    }

    if (sleepHours + workHours > 24) {
        if (!isLiveUpdate) showError('La suma de horas de sueño y trabajo no puede exceder 24.');
        return false;
    }

    if (targetDate <= now) {
        if (!isLiveUpdate) showError('La persona ya ha cumplido 80 años.');
        return false;
    }

    clearError();
    return true;
}

function showError(message) {
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
}

function clearError() {
    errorDiv.textContent = '';
    errorDiv.classList.add('hidden');
}

function updateDashboard() {
    const now = new Date();
    const lifeElapsedMs = now - birthDate;
    const totalLifeMs = targetDate - birthDate;
    const remainingMs = targetDate - now;
    const lifeLivedDays = lifeElapsedMs / MS_PER_DAY;
    const lifeRemainingDays = remainingMs / MS_PER_DAY;

    const ageYears = Math.floor(lifeElapsedMs / (MS_PER_DAY * 365.25));
    const ageRemainingDays = Math.floor((lifeElapsedMs % (MS_PER_DAY * 365.25)) / MS_PER_DAY);
    const percentConsumed = Math.min(100, Math.max(0, Math.round((lifeElapsedMs / totalLifeMs) * 100)));

    const sleepLivedHours = lifeLivedDays * sleepHours;
    const sleepRemainingHours = lifeRemainingDays * sleepHours;
    const sleepTotalHours = sleepLivedHours + sleepRemainingHours;

    const workLivedHours = lifeLivedDays * workHours;
    const workRemainingHours = lifeRemainingDays * workHours;
    const workTotalHours = workLivedHours + workRemainingHours;

    ageOutput.textContent = `${ageYears} años, ${ageRemainingDays} días`;
    lifeLivedOutput.textContent = formatTime(lifeLivedDays);
    lifeRemainingOutput.textContent = formatTime(lifeRemainingDays);
    sleepLivedOutput.textContent = formatHours(sleepLivedHours);
    sleepRemainingOutput.textContent = formatHours(sleepRemainingHours);
    workLivedOutput.textContent = formatHours(workLivedHours);
    workRemainingOutput.textContent = formatHours(workRemainingHours);

    lifePercentLabel.textContent = `${percentConsumed}%`;
    lifeProgressBar.style.width = `${percentConsumed}%`;

    updateCharts(lifeLivedDays, lifeRemainingDays, sleepTotalHours, workTotalHours);
}

function startCounter() {
    if (counterIntervalId) {
        clearInterval(counterIntervalId);
    }

    counterIntervalId = setInterval(() => {
        const now = new Date();
        const msRemaining = targetDate - now;

        if (msRemaining <= 0) {
            millisCounter.textContent = '000000000000000';
            clearInterval(counterIntervalId);
            return;
        }

        const formatted = String(msRemaining).padStart(15, '0');
        millisCounter.textContent = formatted;
    }, 25);
}

function updateCharts(lifeLivedDays, lifeRemainingDays, sleepTotalHours, workTotalHours) {
    if (donutChart) {
        donutChart.data.datasets[0].data = [lifeLivedDays, Math.max(0, lifeRemainingDays)];
        donutChart.update();
    }

    if (barChart) {
        barChart.data.datasets[0].data = [sleepTotalHours, workTotalHours];
        barChart.update();
    }
}

function formatTime(days) {
    const years = Math.floor(days / 365.25);
    const months = Math.floor((days % 365.25) / 30.44);
    const remainingDays = Math.floor(days - years * 365.25 - months * 30.44);
    return `${years}a ${months}m ${remainingDays}d`;
}

function formatHours(hours) {
    const totalHours = Math.round(hours);
    const years = Math.floor(totalHours / (365.25 * 24));
    const days = Math.floor((totalHours % (365.25 * 24)) / 24);
    const remainingHours = totalHours % 24;
    return `${years}a ${days}d ${remainingHours}h`;
}

function initCharts() {
    donutChart = new Chart(donutCanvas, {
        type: 'doughnut',
        data: {
            labels: ['Vida vivida', 'Vida restante'],
            datasets: [{
                data: [0, 100],
                backgroundColor: ['#38bdf8', '#475569'],
                borderColor: ['#0f172a', '#0f172a'],
                borderWidth: 2,
                hoverOffset: 12,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '68%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#cbd5e1',
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: (context) => `${context.label}: ${Math.round(context.parsed)} días`
                    }
                }
            }
        }
    });

    barChart = new Chart(barCanvas, {
        type: 'bar',
        data: {
            labels: ['Sueño total', 'Trabajo total'],
            datasets: [{
                label: 'Horas hasta los 80',
                data: [0, 0],
                backgroundColor: ['#38bdf8', '#818cf8'],
                borderRadius: 18,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    ticks: { color: '#cbd5e1' },
                    grid: { display: false }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#cbd5e1',
                        callback: (value) => `${value}`
                    },
                    grid: { color: 'rgba(148, 163, 184, 0.16)' }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (context) => `${context.dataset.label}: ${Math.round(context.parsed.y)}h`
                    }
                }
            }
        }
    });
}

function setMaxDate() {
    const today = new Date().toISOString().split('T')[0];
    birthDateInput.setAttribute('max', today);
}

initCharts();
setMaxDate();
