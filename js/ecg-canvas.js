/* ============================================
   ECG心电识别科普专题站 - Canvas实时ECG波形绘制
   成员D：四种ECG波形生成 + Canvas滚动动画
   ============================================ */

(function() {
  'use strict';

  var canvas = document.getElementById('ecgCanvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');

  var W, H;
  var waveType = 0;        // 0=正常, 1=房颤, 2=其他异常, 3=噪声
  var isPlaying = false;
  var bpm = 72;
  var offsetX = 0;
  var animId;
  var beatPhase = 0;      // 当前节拍相位 (0-1)
  var lastBeatTime = 0;
  var beatTriggered = false;

  // 波形颜色映射
  var waveColors = ['#00e676', '#ff5252', '#ff9800', '#ce93d8'];
  var waveLabels = ['正常心律', '心房颤动 (AF)', '其他心律异常', '噪声干扰'];
  var confidences = [97.3, 88.7, 82.1, 95.5];

  /* 生成单个ECG周期波形y值 (-30 到 +30范围，R波朝上) */
  function generateECGArythm(periodLen) {
    var data = [];
    var pCenter = periodLen * 0.12;
    var qrsStart = periodLen * 0.40;
    var rCenter = periodLen * 0.46;
    var sCenter = periodLen * 0.52;
    var tCenter = periodLen * 0.68;

    for (var i = 0; i < periodLen; i++) {
      var y = 0;
      // P波
      y += 4 * Math.exp(-Math.pow((i - pCenter) / (periodLen * 0.04), 2));
      // Q波
      y -= 3 * Math.exp(-Math.pow((i - qrsStart) / (periodLen * 0.01), 2));
      // R波 (主峰)
      y += 28 * Math.exp(-Math.pow((i - rCenter) / (periodLen * 0.015), 2));
      // S波
      y -= 12 * Math.exp(-Math.pow((i - sCenter) / (periodLen * 0.012), 2));
      // T波
      y += 8 * Math.exp(-Math.pow((i - tCenter) / (periodLen * 0.06), 2));
      data.push(y);
    }
    return data;
  }

  /* 房颤波形：无P波，RR间期不规则 */
  function generateAFWave(periodLen) {
    var data = [];
    var basePeriod = periodLen * 0.8 + Math.random() * periodLen * 0.4;
    var rCenter = Math.floor(basePeriod * 0.45 + (Math.random() - 0.5) * periodLen * 0.1);
    var tCenter = Math.floor(basePeriod * 0.68 + (Math.random() - 0.5) * periodLen * 0.08);

    for (var i = 0; i < periodLen; i++) {
      var y = 0;
      // f波 (微小波动代替P波)
      y += 2 * Math.sin(i * 0.15) * Math.exp(-Math.abs(i - periodLen * 0.1) / (periodLen * 0.2));
      y += 1.5 * Math.sin(i * 0.3 + 1) * Math.exp(-Math.abs(i - periodLen * 0.18) / (periodLen * 0.15));
      // QRS
      y += 26 * Math.exp(-Math.pow((i - rCenter) / (periodLen * 0.015), 2));
      y -= 10 * Math.exp(-Math.pow((i - rCenter - periodLen * 0.06) / (periodLen * 0.012), 2));
      // T波
      y += 7 * Math.exp(-Math.pow((i - tCenter) / (periodLen * 0.06), 2));
      data.push(y);
    }
    return data;
  }

  /* 其他异常：宽大QRS */
  function generateAbnormalWave(periodLen) {
    var data = [];
    var rCenter = periodLen * 0.44;
    for (var i = 0; i < periodLen; i++) {
      var y = 0;
      y += 3 * Math.exp(-Math.pow((i - periodLen * 0.12) / (periodLen * 0.03), 2));
      var wideQRS = periodLen * 0.04; // 更宽的QRS
      y += 30 * Math.exp(-Math.pow((i - rCenter) / wideQRS, 2));
      y -= 8 * Math.exp(-Math.pow((i - rCenter - periodLen * 0.08) / (periodLen * 0.014), 2));
      y += 7 * Math.exp(-Math.pow((i - periodLen * 0.7) / (periodLen * 0.05), 2));
      data.push(y);
    }
    return data;
  }

  /* 噪声 */
  function generateNoiseWave(periodLen) {
    var data = [];
    var rCenter = periodLen * 0.44;
    for (var i = 0; i < periodLen; i++) {
      var y = 0;
      // 弱R波被噪声淹没
      y += 10 * Math.exp(-Math.pow((i - rCenter) / (periodLen * 0.02), 2));
      y += (Math.random() - 0.5) * 18; // 高噪声
      y += Math.sin(i * 0.05) * 8; // 基线漂移
      data.push(y);
    }
    return data;
  }

  /* 生成完整周期数据 */
  function generatePeriod(type) {
    var len = Math.floor(600 * 60 / bpm); // 根据BPM调整周期长度
    if (len < 120) len = 120;
    switch (type) {
      case 1: return generateAFWave(len);
      case 2: return generateAbnormalWave(len);
      case 3: return generateNoiseWave(len);
      default: return generateECGArythm(len);
    }
  }

  var periodData = generatePeriod(waveType);
  var scrollSpeed = 2;

  /* --- 主绘制函数 --- */
  function resize() {
    W = canvas.offsetWidth;
    H = canvas.offsetHeight;
    canvas.width = W;
    canvas.height = H;
  }
  resize();
  window.addEventListener('resize', function() {
    resize();
    if (!isPlaying) drawStatic();
    periodData = generatePeriod(waveType);
    offsetX = 0;
  });

  function drawStatic() {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = waveColors[waveType];
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    var perLen = periodData.length;
    var scaleX = W / (perLen * 1.5);
    var cy = H / 2;
    ctx.beginPath();
    for (var x = 0; x < W; x += 1) {
      var idx = Math.floor(x / scaleX) % perLen;
      var y = cy - periodData[idx] * (H / 80);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function drawFrame() {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = waveColors[waveType];
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    var perLen = periodData.length;
    var scaleX = 2.2; // 每个数据点占2.2px
    var cy = H / 2;
    ctx.beginPath();
    for (var px = 0; px < W; px += 1) {
      var dataIdx = Math.floor(((px + offsetX) / scaleX) % perLen);
      if (dataIdx < 0) dataIdx += perLen;
      var y = cy - periodData[dataIdx] * (H / 80);
      if (px === 0) ctx.moveTo(px, y);
      else ctx.lineTo(px, y);
    }
    ctx.stroke();

    // 检测R波峰触发节拍事件
    var centerIdx = Math.floor((W / 2 + offsetX) / scaleX) % perLen;
    if (centerIdx < 0) centerIdx += perLen;
    if (periodData[centerIdx] > 24 && !beatTriggered) {
      beatTriggered = true;
      triggerBeat();
    }
    if (periodData[centerIdx] < 10) {
      beatTriggered = false;
    }

    offsetX += scrollSpeed;
  }

  function animate() {
    if (!isPlaying) return;
    drawFrame();
    animId = requestAnimationFrame(animate);
  }

  function triggerBeat() {
    lastBeatTime = Date.now();
    document.getElementById('bpmDisplay').textContent = bpm;
    document.getElementById('monitorBPM').textContent = bpm + ' BPM';

    // 触发音频
    if (window.playHeartbeat) {
      window.playHeartbeat();
    }
  }

  /* --- 开关波形 --- */
  window.switchWave = function(type, btn) {
    waveType = type;
    periodData = generatePeriod(type);

    // 更新按钮状态
    document.querySelectorAll('.btn-round').forEach(function(b) { b.classList.remove('active'); });
    if (btn) btn.classList.add('active');

    // 更新结果显示
    var resultDiv = document.getElementById('resultDisplay');
    var colorMap = ['#2e7d32', '#c62828', '#e65100', '#6a1b9a'];
    resultDiv.querySelector('.result-value').textContent = waveLabels[type];
    resultDiv.querySelector('.result-value').style.color = colorMap[type];
    document.getElementById('confidenceDisplay').textContent = confidences[type] + '%';

    if (!isPlaying) drawStatic();
    offsetX = 0;

    // 更新音频类型
    if (window.setAudioType) window.setAudioType(type);
  };

  /* --- 播放/暂停 --- */
  window.togglePlay = function() {
    isPlaying = !isPlaying;
    var btn = document.getElementById('btnPlayPause');
    if (isPlaying) {
      btn.textContent = '\u23F8 暂停';
      btn.className = 'btn-play pause';
      periodData = generatePeriod(waveType);
      offsetX = 0;
      beatTriggered = false;
      if (window.startAudio) window.startAudio();
      animate();
    } else {
      btn.textContent = '\u25B6 开始播放';
      btn.className = 'btn-play play';
      if (window.stopAudio) window.stopAudio();
      cancelAnimationFrame(animId);
      // 保留当前画面
      ctx.clearRect(0, 0, W, H);
      drawStatic();
    }
  };

  /* --- BPM调节 --- */
  window.updateBPM = function(val) {
    bpm = parseInt(val, 10);
    document.getElementById('bpmLabel').textContent = val;
    document.getElementById('bpmDisplay').textContent = val;
    document.getElementById('monitorBPM').textContent = val + ' BPM';
    scrollSpeed = Math.max(1, Math.floor(2 * bpm / 72));
    periodData = generatePeriod(waveType);
    offsetX = 0;
    if (window.setAudioBPM) window.setAudioBPM(bpm);
  };

  /* --- 初始绘制 --- */
  drawStatic();
})();
