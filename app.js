/* Freie Schnauzen — Interaktion */
(function () {
  'use strict';

  var topicSelect = document.getElementById('f-topic');
  if (topicSelect) {
    var requestedTopic = new URLSearchParams(window.location.search).get('angebot');
    if (requestedTopic) {
      var matchingOption = Array.prototype.find.call(topicSelect.options, function (option) {
        return option.getAttribute('data-angebot') === requestedTopic;
      });
      if (matchingOption) topicSelect.value = matchingOption.value;
      else console.warn('Unbekanntes Angebot für das Kontaktformular:', requestedTopic);
    }
  }

  var timelineViewport = document.getElementById('werdegang');
  if (timelineViewport) {
    var timelineEducation = timelineViewport.closest('.profile-education');
    var timelineUp = document.querySelector('[data-timeline-up]');
    var timelineDown = document.querySelector('[data-timeline-down]');
    if (timelineEducation && timelineUp && timelineDown) {
      function updateTimelineControls() {
        var atStart = timelineViewport.scrollTop <= 0;
        var atEnd = timelineViewport.scrollTop + timelineViewport.clientHeight >= timelineViewport.scrollHeight - 1;
        if ((atStart && document.activeElement === timelineUp) || (atEnd && document.activeElement === timelineDown)) {
          timelineViewport.focus({ preventScroll: true });
        }
        timelineUp.hidden = atStart;
        timelineDown.hidden = atEnd;
      }
      function scrollTimeline(direction) {
        timelineViewport.scrollBy(0, direction * timelineViewport.clientHeight * .8);
      }
      timelineUp.addEventListener('click', function () { scrollTimeline(-1); });
      timelineDown.addEventListener('click', function () { scrollTimeline(1); });
      timelineViewport.addEventListener('scroll', updateTimelineControls, { passive: true });
      window.addEventListener('resize', updateTimelineControls);
      timelineUp.parentElement.hidden = false;
      timelineDown.parentElement.hidden = false;
      timelineEducation.classList.add('is-enhanced');
      updateTimelineControls();
    }
  }

  /* ---------- Jahr ---------- */
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- Header sticky-Status + Mobile-CTA ---------- */
  var hdr = document.getElementById('hdr');
  var mobCta = document.getElementById('mobCta');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    hdr.classList.toggle('stuck', y > 12);
    if (mobCta) mobCta.classList.toggle('on', y > 520);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile-Navigation ---------- */
  var burger = document.getElementById('burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = hdr.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Menü schliessen' : 'Menü öffnen');
    });
    document.querySelectorAll('#nav a').forEach(function (a) {
      a.addEventListener('click', function () {
        hdr.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Menü öffnen');
      });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && hdr.classList.contains('open')) {
        hdr.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Menü öffnen');
        burger.focus();
      }
    });
  }

  /* ---------- Gut zu wissen: Kategorien und exklusive Aufklappbereiche ---------- */
  var faqTabs = Array.prototype.slice.call(document.querySelectorAll('[data-faq-tab]'));
  function activateFaqTab(tab, moveFocus) {
    faqTabs.forEach(function (item) {
      var selected = item === tab;
      item.setAttribute('aria-selected', selected ? 'true' : 'false');
      item.setAttribute('tabindex', selected ? '0' : '-1');
      item.classList.toggle('is-active', selected);
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    if (moveFocus) tab.focus();
  }
  faqTabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      activateFaqTab(tab, false);
    });
    tab.addEventListener('keydown', function (event) {
      var nextIndex;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % faqTabs.length;
      else if (event.key === 'ArrowLeft') nextIndex = (index + faqTabs.length - 1) % faqTabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = faqTabs.length - 1;
      else return;
      event.preventDefault();
      activateFaqTab(faqTabs[nextIndex], true);
    });
  });

  document.querySelectorAll('#faq .acc details').forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      var switchedFromOpenItem = false;
      document.querySelectorAll('#faq .acc details[open]').forEach(function (otherItem) {
        if (otherItem !== item) {
          switchedFromOpenItem = true;
          otherItem.open = false;
        }
      });
      if (switchedFromOpenItem && item.closest('#faq-panel-knowledge') && window.matchMedia('(max-width: 900px)').matches) {
        window.requestAnimationFrame(function () {
          item.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            block: 'start'
          });
        });
      }
    });
  });

  // Direktlinks wie /#wissen-markersignal oder /#faq-tab-knowledge: passenden Reiter und Artikel öffnen
  function openFaqTarget() {
    var target = document.getElementById(window.location.hash.slice(1));
    if (!target || !target.closest('#faq')) return;
    var panel = target.closest('.faq-panel');
    var tab = panel ? document.getElementById(panel.getAttribute('aria-labelledby')) : target.closest('[data-faq-tab]');
    if (!tab) return;
    activateFaqTab(tab, false);
    // Einblend-Animation überspringen: Sie verschiebt den Bereich und würde das Sprungziel verfälschen.
    var reveal = tab.closest('.rv');
    if (reveal) reveal.classList.add('in', 'rv-instant');
    if (target.tagName === 'DETAILS') target.open = true;
    target.scrollIntoView({ behavior: 'instant' });
  }
  window.addEventListener('hashchange', openFaqTarget);

  /* ---------- Dynamische Schülergalerie ---------- */
  var galleryRows = Array.prototype.slice.call(document.querySelectorAll('[data-gallery-row]'));
  if (galleryRows.length) {
    fetch('assets/img/schuelergalerie/bilder.json')
      .then(function (response) {
        if (!response.ok) throw new Error('Bilderliste nicht gefunden');
        return response.json();
      })
      .then(function (filenames) {
        if (!Array.isArray(filenames)) return;
        var images = filenames.filter(function (filename) {
          return typeof filename === 'string' && /^[a-zA-Z0-9._-]+$/.test(filename) && /\.(jpg|jpeg|png|gif|webp)$/i.test(filename);
        });
        var midpoint = Math.ceil(images.length / 2);
        var rows = [images.slice(0, midpoint), images.slice(midpoint)];

        galleryRows.forEach(function (row, index) {
          var fragment = document.createDocumentFragment();
          for (var repeat = 0; repeat < 2; repeat++) {
            (rows[index] || []).forEach(function (filename) {
              var figure = document.createElement('figure');
              var image = document.createElement('img');
              image.src = 'assets/img/schuelergalerie/' + filename;
              image.alt = '';
              image.loading = 'lazy';
              figure.appendChild(image);
              fragment.appendChild(figure);
            });
          }
          row.replaceChildren(fragment);
        });
      })
      .catch(function (error) {
        console.error('Die Schülergalerie konnte nicht geladen werden.', error);
      });
  }

  /* ---------- Karussells ---------- */
  document.querySelectorAll('[data-mobile-carousel]').forEach(function (carousel) {
    var track = carousel.querySelector('.carousel-track');
    var previous = carousel.querySelector('[data-carousel-prev]');
    var next = carousel.querySelector('[data-carousel-next]');
    var count = carousel.querySelector('.carousel-count');
    var slides = track ? Array.prototype.slice.call(track.children) : [];
    if (!track || !previous || !next || !count || !slides.length) return;

    var mobile = window.matchMedia('(max-width: 620px)');
    var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var itemLabel = carousel.getAttribute('data-item-label') || 'Element';
    var hasAutoplay = carousel.hasAttribute('data-autoplay');
    var autoplayEnabled = hasAutoplay && !prefersReducedMotion;
    var scrollTimer;

    if (hasAutoplay) {
      carousel.classList.add('has-desktop-controls');
    }

    function visibleCount() {
      if (mobile.matches) return 1;
      if (hasAutoplay) {
        var firstSlide = slides[0];
        var slideWidth = firstSlide.getBoundingClientRect().width;
        var gap = parseFloat(window.getComputedStyle(track).columnGap) || 0;
        return Math.max(1, Math.floor((track.clientWidth + gap) / (slideWidth + gap)));
      }
      return slides.length;
    }

    function maximumIndex() {
      return Math.max(0, slides.length - visibleCount());
    }

    function currentIndex() {
      var trackLeft = track.getBoundingClientRect().left;
      var nearestIndex = 0;
      var nearestDistance = Infinity;
      slides.forEach(function (slide, index) {
        var distance = Math.abs(slide.getBoundingClientRect().left - trackLeft);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });
      return nearestIndex;
    }

    function updateControls() {
      var index = currentIndex();
      var lastIndex = maximumIndex();
      previous.disabled = index === 0;
      next.disabled = index >= lastIndex;
      count.textContent = itemLabel + ' ' + (index + 1) + ' von ' + slides.length;
    }

    function showSlide(index) {
      var target = slides[index];
      if (!target) return;
      var left = target.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
      track.scrollTo({ left: left, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }

    function adjacentIndex(index, direction) {
      return Math.max(0, Math.min(maximumIndex(), index + direction));
    }

    previous.addEventListener('click', function () {
      showSlide(adjacentIndex(currentIndex(), -1));
    });
    next.addEventListener('click', function () {
      showSlide(adjacentIndex(currentIndex(), 1));
    });
    track.addEventListener('keydown', function (event) {
      if (event.target !== track) return;
      if (event.key === 'ArrowLeft' && currentIndex() > 0) {
        event.preventDefault();
        showSlide(adjacentIndex(currentIndex(), -1));
      } else if (event.key === 'ArrowRight' && currentIndex() < maximumIndex()) {
        event.preventDefault();
        showSlide(adjacentIndex(currentIndex(), 1));
      }
    });
    track.addEventListener('scroll', function () {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(updateControls, 100);
    }, { passive: true });

    if (hasAutoplay) {
      window.setInterval(function () {
        if (!autoplayEnabled || document.hidden || carousel.matches(':hover') || carousel.contains(document.activeElement)) return;
        var index = currentIndex();
        showSlide(index >= maximumIndex() ? 0 : index + 1);
      }, 6000);
    }

    function syncKeyboardAccess() {
      if (mobile.matches || hasAutoplay) track.setAttribute('tabindex', '0');
      else track.removeAttribute('tabindex');
      updateControls();
    }

    carousel.classList.add('is-enhanced');
    syncKeyboardAccess();
    window.addEventListener('resize', syncKeyboardAccess, { passive: true });
  });

  /* ---------- Scroll-Reveals ---------- */
  var rvs = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var group = e.target.parentElement ? Array.prototype.indexOf.call(e.target.parentElement.children, e.target) : 0;
          e.target.style.transitionDelay = Math.min(group, 4) * 90 + 'ms';
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Signature-Moment: Themen-Chips ---------- */
  var MAP = {
    leine: {
      label: 'Empfehlung · Alltag & Grundausbildung',
      title: 'Leinentraining im Einzelunterricht',
      text: 'Ziehen an der Leine ist selten Sturheit – meistens fehlt Orientierung. Wir arbeiten auf deinen echten Spazierrouten daran, dass dein Hund bei dir bleibt, weil es sich für ihn lohnt.',
      cta: 'Leinentraining anfragen'
    },
    ruf: {
      label: 'Empfehlung · Alltag & Grundausbildung',
      title: 'Rückruf, der auch draussen hält',
      text: 'Wir bauen den Rückruf so auf, dass er unter Ablenkung funktioniert – statt ihn immer wieder zu verbrennen. Inklusive Umgang mit jagdlichem Interesse.',
      cta: 'Rückruf-Training anfragen'
    },
    begegnung: {
      label: 'Empfehlung · Verhaltenstraining',
      title: 'Reaktivität an der Leine gezielt abbauen',
      text: 'Im Einzeltraining arbeiten wir in passenden Schritten an entspannten Begegnungen und üben Strategien für euren Alltag.',
      cta: 'Termin für Begegnungen'
    },
    allein: {
      label: 'Empfehlung · Verhaltenstraining',
      title: 'Alleinbleiben ohne Panik',
      text: 'Trennungsangst braucht kleine, saubere Schritte statt Aushalten. Wir erstellen einen Plan, den du im echten Alltag umsetzen kannst – mit WhatsApp-Begleitung zwischen den Terminen.',
      cta: 'Alleinbleiben besprechen'
    },
    angst: {
      label: 'Empfehlung · Verhaltenstraining',
      title: 'Angst, Unsicherheit, Geräusche',
      text: 'Wissenschaftlich fundierte Arbeit an Ängstlichkeit, Geräuscheangst und Sozialisierungslücken. Bei medizinischem Verdacht arbeite ich mit Tierärztinnen und Tierärzten zusammen.',
      cta: 'Erstgespräch vereinbaren'
    },
    welpe: {
      label: 'Empfehlung · Welpenbegleitung',
      title: 'Die ersten Wochen richtig nutzen',
      text: 'Stubenreinheit, Beisshemmung, Umwelterkundung, Ruhe und erste Grundlagen. Bis etwa zur 25. Woche legst du das Fundament für alles, was danach kommt.',
      cta: 'Welpenbegleitung buchen'
    },
    tierschutz: {
      label: 'Empfehlung · Alltag & Grundausbildung',
      title: 'Ankommen und Eingewöhnung',
      text: 'Für adoptierte Hunde aus Tierschutz oder Tierheim: Eingewöhnung im Haushalt und Alltag, mit oder ohne weitere Hunde, plus die fehlenden Grundlagen im eigenen Tempo.',
      cta: 'Eingewöhnung anfragen'
    },
    jagd: {
      label: 'Empfehlung · Alltag & Grundausbildung',
      title: 'Jagdliches und territoriales Verhalten managen',
      text: 'Wir arbeiten am Management vor Ort: Antijagd-Alternativen, Impulskontrolle, Rückruf unter Reiz – und dazu das Unrat- und Giftköder-Stop-Training.',
      cta: 'Training anfragen'
    },
    wahl: {
      label: 'Empfehlung · Beratung rund um Hund',
      title: 'Erst beraten, dann entscheiden',
      text: 'Welcher Hund passt zu deinem Alltag? Ist ein Zweithund sinnvoll? Wir schauen deine Situation, Möglichkeiten und die Bedürfnisse des Hundes an – 50.– pro 60 Minuten.',
      cta: 'Beratung anfragen'
    }
  };

  var chips = document.querySelectorAll('#chips .chip');
  var paBody = document.getElementById('paBody');
  var paLabel = document.getElementById('paLabel');
  var paTitle = document.getElementById('paTitle');
  var paText = document.getElementById('paText');
  var paCta = document.getElementById('paCta');
  var TOPIC_FOR = {
    leine: 'Alltag & Grundausbildung',
    ruf: 'Alltag & Grundausbildung',
    begegnung: 'Verhaltenstraining',
    allein: 'Verhaltenstraining',
    angst: 'Verhaltenstraining',
    welpe: 'Welpenbegleitung',
    tierschutz: 'Alltag & Grundausbildung',
    jagd: 'Alltag & Grundausbildung',
    wahl: 'Beratung rund um den Hund'
  };

  chips.forEach(function (chip) {
    chip.setAttribute('aria-pressed', 'false');
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      chip.setAttribute('aria-pressed', 'true');
      var d = MAP[chip.dataset.key];
      if (!d) return;
      paBody.classList.add('swap');
      window.setTimeout(function () {
        paLabel.textContent = d.label;
        paTitle.textContent = d.title;
        paText.textContent = d.text;
        paCta.textContent = d.cta;
        paBody.classList.remove('swap');
      }, 190);
      // Kontaktformular passend vorbelegen
      if (topicSelect) {
        var want = TOPIC_FOR[chip.dataset.key];
        Array.prototype.forEach.call(topicSelect.options, function (o) {
          if (o.text.replace(/&amp;/g, '&') === want) topicSelect.value = o.value;
        });
      }
    });
  });

  /* ---------- Kontaktformular → Direktversand, sonst vorbereitete E-Mail ---------- */
  var form = document.getElementById('form');
  if (form) {
    var formStatus = document.getElementById('form-status');
    var submitButton = form.querySelector('button[type="submit"]');
    var submitLabel = submitButton.textContent;
    var captcha = form.querySelector('altcha-widget');
    var captchaVerifiedAt = 0;
    var captchaFailed = false;
    // Der Server verlangt eine Mindestzeit seit dem Abruf der Aufgabe; so lange wird vor dem Senden gewartet.
    var MIN_WAIT_MS = 2500;
    var FIELD_IDS = { name: 'f-name', mail: 'f-mail', tel: 'f-tel', topic: 'f-topic', msg: 'f-msg' };
    var FIELD_LABELS = { name: 'Name', mail: 'E-Mail', tel: 'Telefon', topic: 'Thema', msg: 'Nachricht' };

    if (captcha) {
      // Eigene Prüfung beim Absenden, damit ein nicht erreichbarer Spam-Schutz das Formular nicht blockiert.
      form.noValidate = true;
      captcha.addEventListener('statechange', function (event) {
        var state = event.detail && event.detail.state;
        if (state === 'verified') {
          captchaVerifiedAt = Date.now();
          captchaFailed = false;
        } else if (state === 'error') {
          // Das Widget fällt nach einem Fehler auf «unverified» zurück; der Fehler wird hier gemerkt.
          captchaFailed = true;
        }
      });
      document.addEventListener('DOMContentLoaded', function () {
        var translations = window.$altcha && window.$altcha.i18n;
        var german = translations && translations.get('de');
        if (!german) return;
        translations.set('de', Object.assign({}, german, {
          error: 'Überprüfung fehlgeschlagen. Bitte versuche es später erneut.',
          expired: 'Überprüfung abgelaufen. Bitte versuche es erneut.'
        }));
      });
    }

    function setStatus(message, type) {
      formStatus.textContent = message;
      formStatus.className = 'form-status' + (type ? ' is-' + type : '');
    }

    function setBusy(busy) {
      submitButton.disabled = busy;
      submitButton.textContent = busy ? 'Wird gesendet …' : submitLabel;
    }

    function captchaState() {
      return captcha && typeof captcha.getState === 'function' ? captcha.getState() : null;
    }

    function readFields() {
      return {
        name: document.getElementById('f-name').value.trim(),
        mail: document.getElementById('f-mail').value.trim(),
        tel: document.getElementById('f-tel').value.trim(),
        topic: document.getElementById('f-topic').value,
        msg: document.getElementById('f-msg').value.trim()
      };
    }

    function openMailDraft(fields) {
      var body =
        'Hallo Mona\n\n' +
        'Ich hätte gerne ein kostenloses Erstgespräch.\n\n' +
        'Thema: ' + fields.topic + '\n' +
        'Name: ' + fields.name + '\n' +
        'E-Mail: ' + fields.mail + '\n' +
        (fields.tel ? 'Telefon: ' + fields.tel + '\n' : '') +
        '\n' + (fields.msg || '(keine weitere Nachricht)') +
        '\n\nFreundliche Grüsse\n' + fields.name;

      window.location.href =
        'mailto:mona@freie-schnauzen.ch' +
        '?subject=' + encodeURIComponent('Anfrage kostenloses Erstgespräch – ' + fields.topic) +
        '&body=' + encodeURIComponent(body);
    }

    function fallBackToMail(fields) {
      setStatus('Der direkte Versand hat nicht geklappt. Dein E-Mail-Programm öffnet sich mit der fertigen Anfrage – bitte sende sie dort ab.', 'info');
      openMailDraft(fields);
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var invalidInput = Array.prototype.find.call(form.elements, function (input) {
        return !(captcha && captcha.contains(input)) && input.willValidate && !input.checkValidity();
      });
      if (invalidInput) {
        invalidInput.reportValidity();
        return;
      }
      var fields = readFields();
      if (!fields.name || !fields.mail) {
        document.getElementById(fields.name ? 'f-mail' : 'f-name').focus();
        return;
      }

      var state = captchaState();
      if (state === null || (state !== 'verified' && captchaFailed)) {
        // Spam-Schutz nicht verfügbar, zum Beispiel bei lokal geöffneter Datei oder ohne PHP.
        fallBackToMail(fields);
        return;
      }
      if (state !== 'verified') {
        setStatus(state === 'verifying'
          ? 'Die Überprüfung läuft noch. Bitte versuche es gleich noch einmal.'
          : 'Bitte bestätige zuerst, dass du kein Roboter bist.', 'error');
        var captchaBox = captcha.querySelector('input[type="checkbox"]');
        if (captchaBox) captchaBox.focus();
        return;
      }

      var payload = new FormData(form);
      setStatus('', '');
      setBusy(true);
      window.setTimeout(function () {
        fetch('kontakt.php', { method: 'POST', body: payload, headers: { Accept: 'application/json' } })
          .then(function (response) {
            return response.json().catch(function () { return {}; }).then(function (data) {
              return { status: response.status, data: data };
            });
          })
          .then(function (result) {
            var data = result.data;
            if (result.status === 200 && data.ok === true) {
              form.reset();
              captcha.reset();
              setStatus('Danke, deine Anfrage ist gesendet. Ich melde mich so bald wie möglich bei dir.', 'success');
            } else if (result.status === 422 && Array.isArray(data.fields) && data.fields.length) {
              var names = data.fields.map(function (field) { return FIELD_LABELS[field] || field; });
              setStatus('Bitte prüfe deine Angaben: ' + names.join(', ') + '.', 'error');
              var firstInvalid = document.getElementById(FIELD_IDS[data.fields[0]]);
              if (firstInvalid) firstInvalid.focus();
            } else if (result.status === 400 && /^captcha/.test(data.error)) {
              captcha.reset();
              setStatus('Die Bestätigung ist abgelaufen oder ungültig. Bitte bestätige noch einmal, dass du kein Roboter bist.', 'error');
            } else {
              throw new Error('Antwort ' + result.status + (data.error ? ' (' + data.error + ')' : ''));
            }
          })
          .catch(function (error) {
            console.error('Die Anfrage konnte nicht direkt gesendet werden.', error);
            fallBackToMail(fields);
          })
          .then(function () { setBusy(false); });
      }, Math.max(0, MIN_WAIT_MS - (Date.now() - captchaVerifiedAt)));
    });
  }

  // Erst jetzt springen: Die Karussells oben haben ihre endgültige Höhe.
  openFaqTarget();
})();
