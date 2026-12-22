/* WINemulator — system sound engine
   Plays the official sound scheme for the current OS from assets/sounds,
   with a tiny WebAudio synthesiser as a graceful fallback when a file is
   missing, blocked, or the page is opened without the asset folder. */
(function () {
  'use strict';

  const ROOT = 'assets/sounds/';

  /* Per-OS event -> asset map. Events without an official sound in that
     release fall back to the synth presets below. */
  const SCHEMES = {
    '98': {
      startup: '98/startup.wav',
      logon: '98/startup.wav',
      shutdown: '98/logoff.wav',
      logoff: '98/logoff.wav',
      ding: '98/ding.wav',
      default: '98/ding.wav',
      notify: '98/notify.wav',
      error: '98/chord.wav',
      critical: '98/chord.wav',
      exclamation: '98/chimes.wav',
      recycle: '98/recycle.wav',
      win: '98/tada.wav'
    },
    '2k': {
      startup: '2k/startup.wav',
      logon: '2k/logon.wav',
      shutdown: '2k/logoff.wav',
      logoff: '2k/logoff.wav',
      ding: '2k/ding.wav',
      default: '2k/ding.wav',
      notify: '2k/notify.wav',
      error: '2k/chord.wav',
      critical: '2k/chord.wav',
      exclamation: '2k/chimes.wav',
      recycle: '2k/recycle.wav',
      win: '2k/tada.wav'
    },
    'xp': {
      startup: 'xp/startup.wav',
      logon: 'xp/logon.wav',
      shutdown: 'xp/shutdown.wav',
      logoff: 'xp/logoff.wav',
      ding: 'xp/ding.wav',
      default: 'xp/default.wav',
      notify: 'xp/notify.wav',
      error: 'xp/error.wav',
      critical: 'xp/critical.wav',
      exclamation: 'xp/exclamation.wav',
      menu: 'xp/menu.wav',
      open: 'xp/open.wav',
      minimize: 'xp/minimize.wav',
      restore: 'xp/restore.wav',
      recycle: 'xp/recycle.wav',
      win: 'xp/tada.wav',
      balloon: 'xp/balloon.wav',
      'hardware-insert': 'xp/hardware-insert.wav',
      'hardware-remove': 'xp/hardware-remove.wav'
    },
    '7': {
      startup: '7/startup.wav',
      logon: '7/logon.wav',
      shutdown: '7/shutdown.wav',
      logoff: '7/logoff.wav',
      ding: '7/ding.wav',
      default: '7/default.wav',
      notify: '7/notify.wav',
      error: '7/error.wav',
      critical: '7/critical.wav',
      exclamation: '7/exclamation.wav',
      menu: '7/menu.wav',
      open: '7/open.wav',
      minimize: '7/minimize.wav',
      restore: '7/restore.wav',
      recycle: '7/recycle.wav',
      win: '7/tada.wav',
      balloon: '7/balloon.wav',
      uac: '7/uac.wav',
      'hardware-insert': '7/hardware-insert.wav',
      'hardware-remove': '7/hardware-remove.wav'
    },
    '9': {
      startup: '9/startup.wav',
      logon: '9/logon.wav',
      unlock: '9/unlock.wav',
      shutdown: '9/shutdown.wav',
      logoff: '9/logoff.wav',
      ding: '9/ding.wav',
      default: '9/default.wav',
      notify: '9/notify.wav',
      error: '9/error.wav',
      critical: '9/critical.wav',
      exclamation: '9/exclamation.wav',
      menu: '9/menu.wav',
      open: '9/open.wav',
      minimize: '9/minimize.wav',
      restore: '9/restore.wav',
      recycle: '9/recycle.wav',
      win: '9/tada.wav',
      balloon: '9/balloon.wav',
      uac: '9/uac.wav',
      'hardware-insert': '9/hardware-insert.wav',
      'hardware-remove': '9/hardware-remove.wav'
    },
    /* VI OS 26 uses the macOS 26 Tahoe system sound set:
       - startup chime
       - Tahoe lock / unlock / session-close sounds (logoff / logon / shutdown)
       - Big Sur-through-Tahoe alert sounds by their current names:
         Boop (ding), Sonar (notify), Mezzo (error), Breeze (critical),
         Jump (exclamation), Heroine (win)
       - Finder Empty Trash and Move to Trash effects */
    mac: {
      startup: 'mac/startup.mp3',
      logon: 'mac/logon.wav',
      logoff: 'mac/logoff.wav',
      shutdown: 'mac/shutdown.wav',
      ding: 'mac/ding.wav',
      default: 'mac/ding.wav',
      notify: 'mac/notify.wav',
      error: 'mac/error.wav',
      critical: 'mac/critical.wav',
      exclamation: 'mac/exclamation.wav',
      win: 'mac/win.wav',
      recycle: 'mac/recycle.wav',
      trash: 'mac/trash.wav'
    }
  };

  /* ------------------------------------------------------------ synth */
  let ctx = null, master = null, noiseBuf = null, armedStartup = false, armedAt = 0;

  function supported() { return !!(window.AudioContext || window.webkitAudioContext); }

  function ensure() {
    if (!supported()) return false;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 1;
      master.connect(ctx.destination);
      const len = Math.floor(ctx.sampleRate * 0.7);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return true;
  }

  function volume() {
    if (Win.store.get('sound') === false) return 0;
    const v = Number(Win.store.get('volume'));
    return Math.max(0, Math.min(1, isFinite(v) ? v : 0.55));
  }

  function level() { return volume() * 0.5; }

  function note(freq, delay, dur, type, gain, endFreq) {
    if (!ctx || level() <= 0) return;
    const t = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t + dur);
    const peak = Math.max(0.0001, (gain == null ? 0.12 : gain) * level());
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  function noise(delay, dur, gain, cutoff) {
    if (!ctx || level() <= 0) return;
    const t = ctx.currentTime + (delay || 0);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff || 1200, t);
    filter.frequency.exponentialRampToValueAtTime(120, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.0001, (gain || 0.18) * level()), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter); filter.connect(g); g.connect(master);
    src.start(t); src.stop(t + dur);
  }

  const presets = {
    startup: function () {
      [392, 523.25, 659.25, 783.99].forEach(function (f, i) { note(f, i * 0.14, 0.55, 'triangle', 0.14); });
      note(1046.5, 0.56, 0.9, 'sine', 0.1);
      note(523.25, 0.56, 1.0, 'triangle', 0.05);
      note(783.99, 0.56, 1.0, 'triangle', 0.04);
    },
    logon: function () { note(523.25, 0, 0.18, 'sine', 0.1); note(783.99, 0.12, 0.34, 'triangle', 0.09); },
    shutdown: function () {
      [659.25, 523.25, 392, 261.63].forEach(function (f, i) { note(f, i * 0.16, 0.5, 'triangle', 0.12); });
      noise(0.7, 0.35, 0.03, 600);
    },
    logoff: function () { note(523.25, 0, 0.18, 'sine', 0.1); note(392, 0.14, 0.3, 'sine', 0.09); },
    click: function () { note(1500, 0, 0.025, 'square', 0.035); },
    menu: function () { note(1050, 0, 0.02, 'square', 0.025); },
    open: function () { note(660, 0, 0.07, 'triangle', 0.07); note(990, 0.06, 0.1, 'triangle', 0.06); },
    close: function () { note(620, 0, 0.08, 'triangle', 0.06, 380); },
    minimize: function () { note(500, 0, 0.09, 'sine', 0.05, 280); },
    restore: function () { note(320, 0, 0.09, 'sine', 0.05, 560); },
    error: function () { note(220, 0, 0.16, 'square', 0.09); note(180, 0.2, 0.24, 'square', 0.09); },
    critical: function () { note(220, 0, 0.16, 'square', 0.09); note(180, 0.2, 0.24, 'square', 0.09); },
    default: function () { note(880, 0, 0.3, 'sine', 0.12); },
    exclamation: function () { note(740, 0, 0.16, 'triangle', 0.09); note(988, 0.12, 0.24, 'triangle', 0.08); },
    ding: function () { note(880, 0, 0.3, 'sine', 0.12); note(1320, 0.01, 0.22, 'sine', 0.04); },
    notify: function () { note(1046.5, 0, 0.12, 'sine', 0.08); note(1318.5, 0.1, 0.2, 'sine', 0.07); },
    flag: function () { note(1244, 0, 0.03, 'square', 0.03); },
    recycle: function () { noise(0, 0.18, 0.1, 900); note(320, 0, 0.16, 'triangle', 0.06, 180); },
    uac: function () { note(440, 0, 0.16, 'triangle', 0.08); note(660, 0.14, 0.26, 'triangle', 0.08); },
    'hardware-insert': function () { note(660, 0, 0.1, 'triangle', 0.07); note(990, 0.09, 0.16, 'triangle', 0.07); },
    'hardware-remove': function () { note(660, 0, 0.1, 'triangle', 0.07); note(440, 0.09, 0.16, 'triangle', 0.07); },
    balloon: function () { note(880, 0, 0.1, 'sine', 0.07); note(1108.7, 0.08, 0.18, 'sine', 0.07); },
    explode: function () { noise(0, 0.5, 0.35, 1600); note(70, 0, 0.4, 'sawtooth', 0.08, 40); },
    win: function () { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { note(f, i * 0.09, 0.4, 'triangle', 0.12); }); },
    boot: function () { note(1000, 0, 0.14, 'square', 0.06); },
    type: function () { note(1900, 0, 0.012, 'square', 0.012); },
    save: function () { note(740, 0, 0.07, 'sine', 0.06); note(1100, 0.06, 0.12, 'sine', 0.05); }
  };

  const ALIASES = {
    click: 'click',
    close: 'close',
    flag: 'flag',
    save: 'save',
    explode: 'explode'
  };

  function playSynth(name) {
    const key = presets[name] ? name : ALIASES[name] || 'ding';
    const fn = presets[key] || presets.ding;
    /* Only schedule notes once the context is actually running; otherwise they
       would all fire in a burst the moment the page is first unlocked. */
    if (!ensure() || level() <= 0 || ctx.state !== 'running') return false;
    try { fn(); } catch (e) {}
    return true;
  }

  function arm() { armedStartup = true; armedAt = Date.now(); }

  /* ------------------------------------------------------- audio files */
  const cache = Object.create(null);   /* path -> { audio, state, url } */
  const active = [];                   /* currently playing audio elements */

  function scheme() {
    return SCHEMES[Win.os] || SCHEMES['98'];
  }

  function fileFor(name) {
    const map = scheme();
    const rel = map[name];
    return rel ? ROOT + rel : null;
  }

  function makeEntry(url) {
    let audio = null;
    try { audio = new Audio(); } catch (e) { audio = null; }
    const entry = { url: url, audio: audio, state: 'loading' };
    if (!audio) { entry.state = 'error'; return entry; }
    audio.preload = 'auto';
    audio.volume = volume();
    audio.addEventListener('canplaythrough', function () {
      if (entry.state === 'loading') entry.state = 'ok';
    });
    audio.addEventListener('loadeddata', function () {
      if (entry.state === 'loading') entry.state = 'ok';
    });
    audio.addEventListener('error', function () {
      entry.state = 'error';
    });
    try { audio.src = url; audio.load(); } catch (e) { entry.state = 'error'; }
    cache[url] = entry;
    return entry;
  }

  function preloadCurrent() {
    const map = scheme();
    Object.keys(map).forEach(function (ev) {
      const url = ROOT + map[ev];
      if (!cache[url]) makeEntry(url);
    });
  }

  function pruneActive() {
    for (let i = active.length - 1; i >= 0; i--) {
      const a = active[i];
      if (a.paused || a.ended) active.splice(i, 1);
    }
  }

  function syncVolumes() {
    const v = volume();
    Object.keys(cache).forEach(function (k) {
      const e = cache[k];
      if (e && e.audio) { try { e.audio.volume = v; } catch (err) {} }
    });
    pruneActive();
    active.forEach(function (a) { try { a.volume = v; } catch (err) {} });
    if (ctx && master) master.gain.value = 1;
  }

  function playFile(name, url) {
    const vol = volume();
    if (vol <= 0) return true;
    const entry = cache[url] || makeEntry(url);
    if (entry.state === 'error') return false;

    let audio = entry.audio;
    if (!audio || (!audio.paused && !audio.ended)) {
      try { audio = new Audio(url); } catch (e) { return false; }
    }
    try { audio.volume = vol; } catch (e) {}
    try { audio.currentTime = 0; } catch (e) {}
    pruneActive();
    active.push(audio);

    const onEnd = function () {
      const i = active.indexOf(audio);
      if (i > -1) active.splice(i, 1);
    };
    audio.addEventListener('ended', onEnd, { once: true });

    let p;
    try { p = audio.play(); } catch (e) { p = null; return false; }
    if (p && typeof p.catch === 'function') {
      p.catch(function (err) {
        const n = err && err.name;
        /* Autoplay blocked before the first gesture: wait for unlock(). */
        if (n === 'NotAllowedError') {
          if (name === 'startup') arm();
          return;
        }
        if (n === 'AbortError') return;
        if (entry === cache[url]) entry.state = 'error';
        if (!playSynth(name) && name === 'startup') arm();
      });
    }
    return true;
  }

  /* ------------------------------------------------------------- API */
  Win.sound = {
    play: function (name) {
      if (volume() <= 0) return;
      const url = fileFor(name);
      if (url && playFile(name, url)) return;
      if (!playSynth(name) && name === 'startup') arm();
    },
    unlock: function () {
      const had = armedStartup;
      armedStartup = false;
      /* Resume a synthesiser context that was created while autoplay was blocked. */
      if (ctx && ctx.state !== 'running') { try { ctx.resume(); } catch (e) {} }
      if (had && Date.now() - armedAt < 120000) Win.sound.play('startup');
    },
    armStartup: function () { arm(); },
    setVolume: function () { syncVolumes(); },
    preload: preloadCurrent,
    get context() { return ctx; }
  };

  preloadCurrent();
})();
