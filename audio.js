/* 《404 旅馆：最后一次请求》— 声音 */
/* 全部 WebAudio 程序化合成，无音频文件。深夜的音量：环境音贴着可闻的下限。 */

const AUDIO = (() => {
  let ac = null, master, duck, ambGain, sfxGain;
  let layers = [];          // 当前场景的环境音层
  let curScene = null;      // 游戏想要的场景（可能早于 AudioContext 建立）
  let builtScene = null;    // 实际已搭好的场景
  let muted = false;
  try { muted = localStorage.getItem('hotel404_mute') === '1'; } catch (e) {}

  function ensure() {
    if (ac) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ac = new AC();
    master = ac.createGain();
    duck = ac.createGain();
    ambGain = ac.createGain();
    sfxGain = ac.createGain();
    ambGain.connect(duck);
    sfxGain.connect(duck);
    duck.connect(master);
    master.connect(ac.destination);
    master.gain.value = muted ? 0 : 1;
    return true;
  }

  /* 共享的 2 秒褐噪声缓冲 */
  let noiseBuf = null;
  function noiseSrc(loop) {
    if (!noiseBuf) {
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < d.length; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        d[i] = last * 3.5;
      }
    }
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = !!loop;
    return src;
  }

  /* ---- 环境音层 ---- */
  function mkFan(cutoff, target) {
    const src = noiseSrc(true);
    const f = ac.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = 0.6;
    const g = ac.createGain(); g.gain.value = 0.0001;
    src.connect(f); f.connect(g); g.connect(ambGain);
    src.start();
    return { g, target, stop: () => src.stop() };
  }
  function mkHum(freq, target, unstable) {
    const o = ac.createOscillator();
    o.type = 'triangle'; o.frequency.value = freq;
    const g = ac.createGain(); g.gain.value = 0.0001;
    o.connect(g); g.connect(ambGain); o.start();
    let lfo = null;
    if (unstable) {
      lfo = ac.createOscillator();
      lfo.type = 'square'; lfo.frequency.value = 6.3;
      const lg = ac.createGain(); lg.gain.value = target * 0.45;
      lfo.connect(lg); lg.connect(g.gain); lfo.start();
    }
    return { g, target, stop: () => { o.stop(); if (lfo) lfo.stop(); } };
  }
  function mkPad(target) {
    const g = ac.createGain(); g.gain.value = 0.0001; g.connect(ambGain);
    const os = [174.6, 220, 261.6].map(fr => {
      const o = ac.createOscillator();
      o.type = 'sine'; o.frequency.value = fr;
      const og = ac.createGain(); og.gain.value = fr > 200 ? 0.45 : 0.8;
      o.connect(og); og.connect(g); o.start();
      return o;
    });
    return { g, target, stop: () => os.forEach(o => o.stop()) };
  }

  /* 每个场景的配方：[类型, 参数…] */
  const AMB = {
    boot:     [['hum', 120, 0.010], ['fan', 480, 0.010]],
    lobby:    [['fan', 380, 0.020], ['hum', 100, 0.009]],
    corridor: [['fan', 330, 0.014], ['hum', 120, 0.018, 1]],  // 灯管接触不良
    room301:  [['fan', 300, 0.014], ['hum', 100, 0.007]],
    room403:  [['fan', 240, 0.011]],
    room500:  [['fan', 900, 0.048], ['fan', 210, 0.034], ['hum', 60, 0.018]],
    room404:  [['fan', 190, 0.007], ['hum', 240, 0.0035]],
    ending:   [['fan', 320, 0.012], ['pad', 0.007]]
  };
  const MK = { fan: mkFan, hum: mkHum, pad: mkPad };

  function build(sc) {
    if (builtScene === sc) return;
    builtScene = sc;
    const t = ac.currentTime;
    layers.forEach(L => {
      L.g.gain.setTargetAtTime(0.0001, t, 0.25);
      setTimeout(() => { try { L.stop(); } catch (e) {} }, 1400);
    });
    layers = (AMB[sc] || []).map(s => MK[s[0]](s[1], s[2], s[3]));
    layers.forEach(L => L.g.gain.setTargetAtTime(L.target, t + 0.1, 0.6));
  }

  /* ---- 单发音效 ---- */
  function blip(type, f0, f1, dur, gain, when) {
    const t = ac.currentTime + (when || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(sfxGain);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(dur, freq, gain, type, when) {
    const t = ac.currentTime + (when || 0);
    const src = noiseSrc(false);
    const f = ac.createBiquadFilter();
    f.type = type || 'lowpass'; f.frequency.value = freq; f.Q.value = 1;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(sfxGain);
    src.start(t); src.stop(t + dur + 0.05);
  }

  const SFX = {
    click()  { blip('sine', 950, 700, 0.045, 0.026); },
    panel()  { burst(0.09, 1100, 0.032, 'bandpass'); },
    error()  { blip('square', 130, 92, 0.16, 0.042); },
    bell()   { blip('sine', 1318, 1318, 1.3, 0.08); blip('sine', 2093, 2093, 0.8, 0.024); },
    card()   { blip('square', 880, 880, 0.07, 0.03); blip('square', 1245, 1245, 0.09, 0.03, 0.11); },
    slot()   { burst(0.05, 420, 0.05); blip('sine', 170, 110, 0.07, 0.04); },
    unlock() { blip('sine', 160, 95, 0.1, 0.065); blip('sine', 200, 120, 0.12, 0.065, 0.15); burst(0.04, 800, 0.028, 'bandpass', 0.15); },
    tape()   { burst(0.07, 480, 0.055); blip('sine', 85, 60, 0.12, 0.05, 0.06); },
    tick()   { blip('square', 520, 520, 0.03, 0.014); },
    glitch() {
      burst(0.05, 1400, 0.045, 'highpass');
      burst(0.05, 900, 0.045, 'highpass', 0.09);
      burst(0.07, 2200, 0.04, 'highpass', 0.19);
    },
    reboot() {
      const t = ac.currentTime;
      const o = ac.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(40, t);
      o.frequency.exponentialRampToValueAtTime(110, t + 1.3);
      const f = ac.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 300;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.5);
      g.gain.setValueAtTime(0.05, t + 1.2);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(f); f.connect(g); g.connect(sfxGain);
      o.start(t); o.stop(t + 1.7);
      blip('sine', 660, 660, 0.12, 0.035, 1.35);
    },
    dial() {
      blip('sine', 350, 350, 0.45, 0.018);
      blip('sine', 440, 440, 0.45, 0.018);
      blip('sine', 1209, 1209, 0.07, 0.02, 0.6);
      blip('sine', 852, 852, 0.07, 0.02, 0.74);
      blip('sine', 1336, 1336, 0.07, 0.02, 0.88);
      blip('sine', 2100, 2100, 0.35, 0.014, 1.1);
      blip('sine', 1650, 980, 0.3, 0.014, 1.45);
    }
  };

  /* ---- 对外接口 ---- */
  return {
    /* 首次用户点击后调用：建立 AudioContext 并搭当前场景 */
    boot() {
      if (!ensure()) return;
      if (ac.state === 'suspended') ac.resume();
      build(curScene || 'boot');
    },
    scene(sc) {
      curScene = sc;
      if (!ac) return;
      // 场景切换同时解除金句静音
      duck.gain.cancelScheduledValues(ac.currentTime);
      duck.gain.setTargetAtTime(1, ac.currentTime, 0.5);
      build(sc);
    },
    sfx(name) {
      if (!ac || muted || !SFX[name]) return;
      try { SFX[name](); } catch (e) {}
    },
    /* 金句黑幕：全场收声一拍 */
    hush() {
      if (!ac) return;
      duck.gain.cancelScheduledValues(ac.currentTime);
      duck.gain.setTargetAtTime(0.0001, ac.currentTime, 0.12);
    },
    toggle() {
      muted = !muted;
      try { localStorage.setItem('hotel404_mute', muted ? '1' : '0'); } catch (e) {}
      if (!ac && !muted) { this.boot(); }
      if (ac) master.gain.setTargetAtTime(muted ? 0 : 1, ac.currentTime, 0.05);
      return muted;
    },
    isMuted: () => muted,
    info: () => ({ state: ac ? ac.state : 'none', scene: builtScene, layers: layers.length })
  };
})();
