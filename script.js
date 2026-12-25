/* ==========================================================================
   Rahul Kumawat — Portfolio Interactions
   ========================================================================== */

(() => {
  const root = document.documentElement;

  /* Year */
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* Theme toggle (dark default for Linear/Bento aesthetic) */
  const savedTheme = localStorage.getItem('rk-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.dataset.theme = savedTheme;
  }
  const themeBtn = document.getElementById('theme');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      localStorage.setItem('rk-theme', next);
    });
  }

  /* Mobile menu */
  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('navLinks');
  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* Scrollspy active nav */
  const links = [...document.querySelectorAll('#navLinks a')];
  const sections = [...document.querySelectorAll('section[id]')];
  const clearNav = () => links.forEach((link) => link.classList.remove('on'));
  if (links.length && sections.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 160) {
          clearNav();
          return;
        }
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((link) => {
              link.classList.toggle('on', link.getAttribute('href') === '#' + entry.target.id);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -52% 0px' }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* Live Mumbai (IST) clock */
  const clockEl = document.getElementById('istClock');
  if (clockEl) {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const updateClock = () => {
      clockEl.textContent = fmt.format(new Date());
    };
    updateClock();
    setInterval(updateClock, 1000);
  }

  /* Toast + Copy Email */
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  let toastTimer = null;
  function showToast(msg) {
    if (!toast || !toastMsg) return;
    toastMsg.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast('Email copied: ' + value);
      } catch {
        // Fallback for older browsers or file:// restrictions
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        showToast('Email copied: ' + value);
      }
    });
  });

  /* Interactive Pix2Pix Before/After Slider */
  const pixCompare = document.getElementById('pixCompare');
  const pixRange = document.getElementById('pixRange');
  const pixBefore = document.getElementById('pixBefore');
  const pixAfter = document.getElementById('pixAfter');

  if (pixCompare && pixRange) {
    const setPos = (val) => {
      const clamped = Math.max(0, Math.min(100, Number(val)));
      pixCompare.style.setProperty('--pos', clamped + '%');
      pixRange.value = String(clamped);
    };
    pixRange.addEventListener('input', (e) => setPos(e.target.value));

    // Smooth sample switcher
    document.querySelectorAll('.sample-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sample-btn').forEach((b) => b.classList.toggle('on', b === btn));
        if (pixBefore && btn.dataset.before) {
          pixBefore.src = btn.dataset.before;
          pixBefore.alt = 'Original black and white input: ' + (btn.dataset.alt || 'portrait');
        }
        if (pixAfter && btn.dataset.after) {
          pixAfter.src = btn.dataset.after;
          pixAfter.alt = 'Pix2Pix GAN colorized output: ' + (btn.dataset.alt || 'portrait');
        }
        setPos(50);
      });
    });
  }

  /* Interactive Shayari Generator (LSTM) token replay */
  const shOutput = document.getElementById('shOutput');
  const shSeed = document.getElementById('shSeed');
  const shStep = document.getElementById('shStep');
  const shReplay = document.getElementById('shReplay');
  const shSamples = {
    fir: {
      seed: '"fir wahi"',
      lines: [
        'fir wahi dil ki guzarish',
        'fir wahi unka guroor',
        'fir wahi unki shararat',
        'fir wahi mera qasoor',
      ],
    },
    chand: {
      seed: '"chand"',
      lines: [
        'chand saansein bachi hain',
        'aakhiri deedar de do',
        'jhoothha hi sahi',
      ],
    },
  };

  if (shOutput && shSeed && shStep) {
    let activeKey = 'fir';
    let shTimer = null;

    const totalWords = (lines) => lines.reduce((sum, l) => sum + l.trim().split(/\s+/).length, 0);

    const renderFull = (sample) => {
      clearTimeout(shTimer);
      const total = totalWords(sample.lines);
      shSeed.textContent = sample.seed;
      shStep.textContent = `${total} / ${total} tokens`;
      shOutput.innerHTML = sample.lines.map((l) => `<span>${l}</span>`).join('');
    };

    const playSample = (key) => {
      const sample = shSamples[key];
      if (!sample) return;
      activeKey = key;
      clearTimeout(shTimer);

      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        renderFull(sample);
        return;
      }

      const tokens = [];
      sample.lines.forEach((line, li) => {
        line.split(/\s+/).forEach((word) => tokens.push({ li, word }));
      });

      const lines = sample.lines.map(() => []);
      let idx = 0;
      shSeed.textContent = sample.seed;
      shStep.textContent = `0 / ${tokens.length} tokens`;
      shOutput.innerHTML = '';

      const tick = () => {
        if (idx >= tokens.length) {
          shOutput.innerHTML = lines.map((ws) => `<span>${ws.join(' ')}</span>`).join('');
          return;
        }
        const { li, word } = tokens[idx];
        lines[li].push(word);
        idx += 1;
        shStep.textContent = `${idx} / ${tokens.length} tokens`;
        shOutput.innerHTML = lines
          .filter((ws) => ws.length > 0)
          .map((ws, i, arr) => {
            const caret = i === arr.length - 1 && idx < tokens.length ? '<i class="sh-caret" aria-hidden="true"></i>' : '';
            return `<span>${ws.join(' ')}${caret}</span>`;
          })
          .join('');
        shTimer = setTimeout(tick, idx === tokens.length ? 0 : 120);
      };
      tick();
    };

    document.querySelectorAll('.sh-sample-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sh-sample-btn').forEach((b) => b.classList.toggle('on', b === btn));
        playSample(btn.dataset.sample);
      });
    });

    if (shReplay) {
      shReplay.addEventListener('click', () => playSample(activeKey));
    }
  }

  /* Interactive Mini Agent (opens laptop & types responses) */
  const agentWidget = document.getElementById('agentWidget');
  const agentMascot = document.getElementById('agentMascot');
  const agentStatus = document.getElementById('agentStatus');
  const agentReply = document.getElementById('agentReply');
  const agentTrace = document.getElementById('agentTrace');
  const agentAnswer = document.getElementById('agentAnswer');
  const agentClose = document.getElementById('agentClose');
  const agentForm = document.getElementById('agentForm');
  const agentInput = document.getElementById('agentInput');

  const agentResponses = {
    who: {
      trace: 'agent.profile("rahul") → 200 OK',
      text: 'Rahul Kumawat — Software Engineer at Nerve Solutions (Mumbai), building C#/.NET/C++ risk systems by day and LangChain + MCP agents on the side. B.E. CSE (AI & ML), 8.5 CGPA.',
    },
    perf: {
      trace: 'rms.liquidation_benchmark() → verified',
      text: 'Optimized the NPrime RMS Liquidation Module through algorithmic improvements and concurrent processing, making execution ~40% faster.',
    },
    mcp: {
      trace: 'mcp.mssql_server.tools() → 3 tools',
      text: 'Built an MSSQL MCP server in Python: export stored procedures & tables as .zip, diff schemas across tables, and auto-generate ALTER TABLE sync scripts.',
    },
    shayari: {
      trace: 'lstm_shayari.generate(seed="fir wahi") → 17 tokens',
      text: 'fir wahi dil ki guzarish\nfir wahi unka guroor\nfir wahi unki shararat\nfir wahi mera qasoor',
    },
  };

  const matchIntent = (raw) => {
    const q = (raw || '').toLowerCase();
    if (q.includes('shayari') || q.includes('poem') || q.includes('lstm')) return agentResponses.shayari;
    if (q.includes('mcp') || q.includes('sql') || q.includes('db') || q.includes('schema')) return agentResponses.mcp;
    if (q.includes('40') || q.includes('fast') || q.includes('rms') || q.includes('liquid') || q.includes('perf') || q.includes('nerve')) return agentResponses.perf;
    if (q.includes('who') || q.includes('about') || q.includes('rahul') || q.includes('hi') || q.includes('hello')) return agentResponses.who;
    return {
      trace: 'agent.search("' + raw.slice(0, 22).replace(/["<>]/g, '') + '") → routed',
      text: 'Good question! Try asking about Rahul\'s background, the ~40% faster RMS module, the MSSQL MCP server, or ask me to write a Shayari — or email kumawatrahul960@gmail.com.',
    };
  };

  if (agentWidget && agentReply && agentTrace && agentAnswer) {
    let typeTimer = null;
    const cycleKeys = ['who', 'perf', 'mcp', 'shayari'];
    let cycleIdx = 0;

    const countTokens = (str) => (str.trim() ? str.trim().split(/\s+/).length : 0);

    const runAgent = (payload) => {
      clearTimeout(typeTimer);
      agentReply.hidden = false;
      agentWidget.dataset.state = 'typing';
      const totalToks = countTokens(payload.text);
      if (agentStatus) agentStatus.textContent = `0 / ${totalToks} tokens`;
      agentTrace.textContent = payload.trace;
      agentAnswer.textContent = '';

      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        agentAnswer.textContent = payload.text;
        agentWidget.dataset.state = 'done';
        if (agentStatus) agentStatus.textContent = `${totalToks} / ${totalToks} tokens`;
        return;
      }

      // Stream token by token (preserving newlines) so the token counter matches output exactly
      const parts = payload.text.split(/(\s+)/);
      let idx = 0;
      let shownToks = 0;
      let out = '';
      const step = () => {
        if (idx >= parts.length) {
          agentWidget.dataset.state = 'done';
          if (agentStatus) agentStatus.textContent = `${totalToks} / ${totalToks} tokens`;
          return;
        }
        const chunk = parts[idx];
        idx += 1;
        out += chunk;
        agentAnswer.textContent = out;
        if (chunk.trim()) {
          shownToks += 1;
          if (agentStatus) agentStatus.textContent = `${shownToks} / ${totalToks} tokens`;
        }
        const delay = chunk.includes('\n') ? 130 : chunk.trim() ? 65 : 0;
        typeTimer = setTimeout(step, delay);
      };
      typeTimer = setTimeout(step, 240);
    };

    if (agentMascot) {
      agentMascot.addEventListener('click', () => {
        const key = cycleKeys[cycleIdx % cycleKeys.length];
        cycleIdx += 1;
        runAgent(agentResponses[key]);
      });
    }

    document.querySelectorAll('.agent-chips button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = agentResponses[btn.dataset.q];
        if (item) runAgent(item);
      });
    });

    if (agentForm && agentInput) {
      agentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = agentInput.value.trim();
        if (!val) {
          const key = cycleKeys[cycleIdx % cycleKeys.length];
          cycleIdx += 1;
          runAgent(agentResponses[key]);
          return;
        }
        runAgent(matchIntent(val));
        agentInput.value = '';
      });
    }

    if (agentClose) {
      agentClose.addEventListener('click', () => {
        clearTimeout(typeTimer);
        agentReply.hidden = true;
        agentWidget.dataset.state = 'idle';
        if (agentStatus) agentStatus.textContent = 'idle';
      });
    }
  }

  /* Archive Project Filters */
  const filterBtns = document.querySelectorAll('.filters button');
  const archiveCards = document.querySelectorAll('#archiveGrid .mini-proj');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.f;
      filterBtns.forEach((b) => b.classList.toggle('on', b === btn));
      archiveCards.forEach((card) => {
        const cats = (card.dataset.c || '').split(/\s+/);
        card.classList.toggle('hide', f !== 'all' && !cats.includes(f));
      });
    });
  });

  /* Subtle reveal + stat counters (skip hero so above-the-fold paints instantly) */
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll('section:not(.hero) .tile, .sec-head');
  targets.forEach((el, i) => {
    el.classList.add('rv');
    el.style.transitionDelay = Math.min((i % 4) * 45, 135) + 'ms';
  });

  const animateCount = (el) => {
    const to = Number(el.dataset.to);
    const pre = el.dataset.pre || '';
    const suf = el.dataset.suf || '';
    if (!Number.isFinite(to) || prefersReduced) {
      el.textContent = pre + to + suf;
      return;
    }
    const start = performance.now();
    const dur = 750;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(to * eased) + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && !prefersReduced) {
    document.querySelectorAll('.hero [data-to]').forEach(animateCount);
    const rio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            entry.target.querySelectorAll('[data-to]').forEach(animateCount);
            rio.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    targets.forEach((el) => rio.observe(el));
  } else {
    targets.forEach((el) => el.classList.add('in'));
  }

  /* Scroll progress + Back to top */
  const bar = document.getElementById('bar');
  const up = document.getElementById('up');
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - window.innerHeight;
    if (bar && max > 0) bar.style.width = (window.scrollY / max) * 100 + '%';
    if (up) up.classList.toggle('show', window.scrollY > 480);
    if (window.scrollY < 160) clearNav();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (up) {
    up.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
})();
