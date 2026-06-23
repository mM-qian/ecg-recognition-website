/* ============================================
   ECG心电识别科普专题站 - Web Audio API心跳模拟
   成员D：心跳音效生成 + 音量可视化
   ============================================ */

(function() {
  'use strict';

  var audioCtx = null;
  var isAudioStarted = false;
  var audioType = 0; // 0=正常, 1=房颤
  var audioBPM = 72;
  var beatInterval = 60000 / audioBPM; // ms

  /* 初始化音量条 */
  function initVolumeBars() {
    var container = document.getElementById('volumeBars');
    if (!container) return;
    container.innerHTML = '';
    for (var i = 0; i < 30; i++) {
      var bar = document.createElement('div');
      bar.className = 'volume-bar';
      bar.style.height = '4px';
      container.appendChild(bar);
    }
  }
  initVolumeBars();

  /* 播放心跳音 */
  function playBeatSound() {
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch(e) {
        return;
      }
    }

    var now = audioCtx.currentTime;

    // 低频心跳声（"咚"）
    var osc1 = audioCtx.createOscillator();
    var gain1 = audioCtx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(audioType === 1 ? 55 : 80, now);
    osc1.frequency.exponentialRampToValueAtTime(audioType === 1 ? 30 : 40, now + 0.15);
    gain1.gain.setValueAtTime(0.3, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc1.connect(gain1);
    gain1.connect(audioCtx.destination);
    osc1.start(now);
    osc1.stop(now + 0.25);

    // 高频短促音（"嗒"）模拟瓣膜关闭
    var osc2 = audioCtx.createOscillator();
    var gain2 = audioCtx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(400, now + 0.05);
    osc2.frequency.exponentialRampToValueAtTime(200, now + 0.12);
    gain2.gain.setValueAtTime(0.05, now + 0.05);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc2.connect(gain2);
    gain2.connect(audioCtx.destination);
    osc2.start(now + 0.04);
    osc2.stop(now + 0.18);

    // 可视化脉冲
    animateVolumeBars();
  }

  /* 音量条动画 */
  function animateVolumeBars() {
    var bars = document.querySelectorAll('#volumeBars .volume-bar');
    if (!bars.length) return;

    // 随机高度模拟心跳脉冲
    bars.forEach(function(bar, i) {
      var height = Math.random() * 36 + 8;
      // 中心高、两侧低
      var distFactor = 1 - Math.abs(i - 14) / 15;
      height *= (0.3 + 0.7 * distFactor);
      bar.style.height = Math.max(4, height) + 'px';
    });

    // 渐消失
    setTimeout(function() {
      bars.forEach(function(bar) {
        bar.style.height = '4px';
      });
    }, 200);
  }

  /* 导出全局接口供 ecg-canvas.js 调用 */
  window.playHeartbeat = function() {
    playBeatSound();
  };

  window.startAudio = function() {
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch(e) {
        return;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    isAudioStarted = true;
  };

  window.stopAudio = function() {
    isAudioStarted = false;
  };

  window.setAudioType = function(type) {
    audioType = type;
  };

  window.setAudioBPM = function(bpm) {
    audioBPM = bpm;
    beatInterval = 60000 / bpm;
  };

})();
