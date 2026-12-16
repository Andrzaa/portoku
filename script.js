(() => {
  let audioCtx = null;

  // Opsional: letakkan file audio asli di ./assets/cat.mp3 dan ./assets/bird.mp3
  const FILE_AUDIO = {
    kucing: './assets/cat.mp3',
    burung: './assets/bird.mp3'
  };

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function cobaPutarFile(url) {
    if (!url) return Promise.resolve(false);
    return new Promise((resolve) => {
      const audio = new Audio(url);
      audio.volume = 0.85;
      audio.play().then(() => resolve(true)).catch(() => resolve(false));
    });
  }

  // Suara kucing: formant vokal "m-e-o-w" dengan vibrato halus & glide turun
  async function mainkanSuaraKucing() {
    const diputar = await cobaPutarFile(FILE_AUDIO.kucing);
    if (diputar) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const durasi = 0.56;

    const fundamental = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const vibrato = ctx.createOscillator();
    const vibratoGain = ctx.createGain();
    const formantFilter = ctx.createBiquadFilter();
    const masterGain = ctx.createGain();

    fundamental.type = 'sawtooth';
    overtone.type = 'triangle';

    fundamental.frequency.setValueAtTime(440, now);
    fundamental.frequency.exponentialRampToValueAtTime(690, now + 0.13);
    fundamental.frequency.exponentialRampToValueAtTime(340, now + durasi);

    overtone.frequency.setValueAtTime(880, now);
    overtone.frequency.exponentialRampToValueAtTime(1380, now + 0.13);
    overtone.frequency.exponentialRampToValueAtTime(680, now + durasi);

    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(6.5, now);
    vibratoGain.gain.setValueAtTime(14, now);
    vibrato.connect(vibratoGain);
    vibratoGain.connect(fundamental.frequency);

    formantFilter.type = 'bandpass';
    formantFilter.frequency.setValueAtTime(1150, now);
    formantFilter.frequency.exponentialRampToValueAtTime(480, now + durasi);
    formantFilter.Q.setValueAtTime(3.2, now);

    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(0.14, now + 0.06);
    masterGain.gain.setValueAtTime(0.12, now + 0.24);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + durasi);

    fundamental.connect(formantFilter);
    overtone.connect(formantFilter);
    formantFilter.connect(masterGain);
    masterGain.connect(ctx.destination);

    vibrato.start(now);
    fundamental.start(now);
    overtone.start(now);

    vibrato.stop(now + durasi + 0.02);
    fundamental.stop(now + durasi + 0.02);
    overtone.stop(now + durasi + 0.02);
  }

  // Suara burung: kicauan pendek berpola trilling
  async function mainkanSuaraBurung() {
    const diputar = await cobaPutarFile(FILE_AUDIO.burung);
    if (diputar) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const kicauan = [
      { offset: 0, dur: 0.09, fStart: 2250, fEnd: 3350 },
      { offset: 0.11, dur: 0.08, fStart: 2700, fEnd: 2050 },
      { offset: 0.21, dur: 0.11, fStart: 2400, fEnd: 3500 }
    ];

    kicauan.forEach((nada) => {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const bandpass = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(nada.fStart, now + nada.offset);
      osc.frequency.exponentialRampToValueAtTime(nada.fEnd, now + nada.offset + nada.dur);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(36, now + nada.offset);
      lfoGain.gain.setValueAtTime(160, now + nada.offset);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(2800, now + nada.offset);
      bandpass.Q.setValueAtTime(2.5, now + nada.offset);

      gain.gain.setValueAtTime(0.0001, now + nada.offset);
      gain.gain.linearRampToValueAtTime(0.12, now + nada.offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + nada.offset + nada.dur);

      osc.connect(bandpass);
      bandpass.connect(gain);
      gain.connect(ctx.destination);

      lfo.start(now + nada.offset);
      osc.start(now + nada.offset);
      lfo.stop(now + nada.offset + nada.dur + 0.01);
      osc.stop(now + nada.offset + nada.dur + 0.01);
    });
  }

  function picuHewan(elemen, jenis) {
    if (jenis === 'kucing') {
      mainkanSuaraKucing();
    } else if (jenis === 'burung') {
      mainkanSuaraBurung();
    }

    elemen.classList.remove('hewan-kena-klik');
    void elemen.offsetWidth;
    elemen.classList.add('hewan-kena-klik');

    window.setTimeout(() => {
      elemen.classList.remove('hewan-kena-klik');
    }, 450);
  }

  document.addEventListener('click', (event) => {
    const kucing = event.target.closest('.kucing-jalur');
    if (kucing) {
      picuHewan(kucing, 'kucing');
      return;
    }

    const burung = event.target.closest('.burung-jalur');
    if (burung) {
      picuHewan(burung, 'burung');
      return;
    }

    const linkDownload = event.target.closest('.tombol-download-jwn');
    if (linkDownload) {
      return;
    }

    const kotak = event.target.closest('.kotak.interaktif');
    if (kotak && kotak.dataset.section !== 'terkunci' && !kotak.matches('a')) {
      const panel = kotak.querySelector('.detail-panel');
      const badge = kotak.querySelector('.status-badge');
      if (!panel) return;

      const sedangTerbuka = !panel.hidden;
      panel.hidden = sedangTerbuka;
      kotak.classList.toggle('terbuka', !sedangTerbuka);

      if (badge) {
        badge.textContent = sedangTerbuka ? '[BUKA]' : '[TUTUP]';
      }
    }
  });

  const btnBalikMain = document.getElementById('btn-balik-main');
  if (btnBalikMain) {
    btnBalikMain.addEventListener('click', (event) => {
      event.preventDefault();
      const targetHeader = document.getElementById('top');
      if (targetHeader) {
        targetHeader.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }
})();