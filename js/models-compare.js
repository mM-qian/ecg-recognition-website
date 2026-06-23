/* ============================================
   模型对比图表 — 赛博朋克主题
   成员C：Chart.js雷达图 + 柱状图
   ============================================ */

(function() {
  'use strict';

  Chart.defaults.color = '#8899b4';
  Chart.defaults.borderColor = 'rgba(0,229,255,0.08)';
  Chart.defaults.font.family = "'Courier New', monospace";

  window.toggleCard = function(card) {
    card.classList.toggle('expanded');
  };

  var radarCtx = document.getElementById('radarChart');
  if (radarCtx) {
    new Chart(radarCtx, {
      type: 'radar',
      data: {
        labels: ['准确率', '训练速度', '复杂度(低)', '长程依赖', '可部署性'],
        datasets: [
          {
            label: '1D-CNN',
            data: [88, 95, 85, 40, 95],
            borderColor: '#00e5ff',
            backgroundColor: 'rgba(0, 229, 255, 0.06)',
            borderWidth: 2,
            pointBackgroundColor: '#00e5ff',
            pointBorderColor: '#00e5ff',
            pointHoverRadius: 6
          },
          {
            label: 'BiLSTM',
            data: [90, 55, 60, 92, 65],
            borderColor: '#b388ff',
            backgroundColor: 'rgba(179, 136, 255, 0.06)',
            borderWidth: 2,
            pointBackgroundColor: '#b388ff',
            pointBorderColor: '#b388ff',
            pointHoverRadius: 6
          },
          {
            label: 'ResNet-1D',
            data: [93, 70, 50, 75, 75],
            borderColor: '#ff4081',
            backgroundColor: 'rgba(255, 64, 129, 0.06)',
            borderWidth: 2,
            pointBackgroundColor: '#ff4081',
            pointBorderColor: '#ff4081',
            pointHoverRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        scales: {
          r: {
            beginAtZero: true, max: 100,
            ticks: { stepSize: 20, backdropColor: 'transparent', color: '#556680' },
            grid: { color: 'rgba(0,229,255,0.08)' },
            angleLines: { color: 'rgba(0,229,255,0.08)' },
            pointLabels: { color: '#8899b4', font: { size: 11 } }
          }
        },
        plugins: { legend: { position: 'bottom', labels: { usePointStyle: true } } }
      }
    });
  }

  var barCtx = document.getElementById('barChart');
  if (barCtx) {
    new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: ['1D-CNN', 'BiLSTM', 'ResNet-1D'],
        datasets: [{
          label: '预估准确率 (%)',
          data: [88, 90, 93],
          backgroundColor: [
            'rgba(0,229,255,0.5)',
            'rgba(179,136,255,0.5)',
            'rgba(255,64,129,0.5)'
          ],
          borderColor: ['#00e5ff', '#b388ff', '#ff4081'],
          borderWidth: 2,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        scales: {
          y: {
            beginAtZero: true, max: 100,
            ticks: { callback: function(v) { return v + '%'; }, color: '#556680' },
            grid: { color: 'rgba(0,229,255,0.05)' }
          },
          x: { grid: { display: false } }
        },
        plugins: { legend: { display: false } }
      }
    });
  }
})();
