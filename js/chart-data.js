/* ============================================
   数据页图表 — 赛博朋克主题
   成员E：Chart.js 饼图 + 柱状图
   ============================================ */

(function() {
  'use strict';

  Chart.defaults.color = '#8899b4';
  Chart.defaults.borderColor = 'rgba(0,229,255,0.08)';
  Chart.defaults.font.family = "'Courier New', monospace";

  var pieCtx = document.getElementById('pieChart');
  if (pieCtx) {
    new Chart(pieCtx, {
      type: 'doughnut',
      data: {
        labels: ['NORMAL', 'AF', 'OTHER', 'NOISE'],
        datasets: [{
          data: [8500, 2800, 3200, 1800],
          backgroundColor: [
            'rgba(0,255,65,0.6)',
            'rgba(255,64,129,0.6)',
            'rgba(255,171,0,0.6)',
            'rgba(179,136,255,0.6)'
          ],
          borderColor: ['#00ff41', '#ff4081', '#ffab00', '#b388ff'],
          borderWidth: 2,
          hoverBackgroundColor: [
            'rgba(0,255,65,0.85)',
            'rgba(255,64,129,0.85)',
            'rgba(255,171,0,0.85)',
            'rgba(179,136,255,0.85)'
          ],
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        cutout: '55%',
        plugins: {
          legend: { position: 'bottom', labels: { padding: 16, usePointStyle: true, pointStyleWidth: 10 } },
          tooltip: {
            callbacks: {
              label: function(context) {
                var total = context.dataset.data.reduce(function(a, b) { return a + b; }, 0);
                var pct = ((context.parsed / total) * 100).toFixed(1);
                return context.label + ': ' + context.parsed + ' (' + pct + '%)';
              }
            }
          }
        }
      }
    });
  }

  var barCtx = document.getElementById('barChartH');
  if (barCtx) {
    new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: ['NORMAL', 'AF', 'OTHER', 'NOISE'],
        datasets: [{
          label: '样本数量',
          data: [8500, 2800, 3200, 1800],
          backgroundColor: [
            'rgba(0,255,65,0.5)',
            'rgba(255,64,129,0.5)',
            'rgba(255,171,0,0.5)',
            'rgba(179,136,255,0.5)'
          ],
          borderColor: ['#00ff41', '#ff4081', '#ffab00', '#b388ff'],
          borderWidth: 2,
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        scales: {
          x: { title: { display: true, text: 'SAMPLE_COUNT', color: '#556680' }, grid: { color: 'rgba(0,229,255,0.05)' } },
          y: { grid: { display: false } }
        },
        plugins: { legend: { display: false } }
      }
    });
  }
})();
