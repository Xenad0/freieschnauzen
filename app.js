/* Freie Schnauzen — Interaktion */
(function () {
  'use strict';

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
      label: 'Empfehlung · Verhaltenstraining + Lernspaziergang',
      title: 'Reaktivität an der Leine gezielt abbauen',
      text: 'Zuerst Einzellektionen, damit dein Hund überhaupt ansprechbar bleibt. Danach übst du das Gelernte im Lernspaziergang mit 2–4 Teams unter professioneller Anleitung.',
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
  var topicSelect = document.getElementById('f-topic');

  var TOPIC_FOR = {
    leine: 'Alltag & Grundausbildung',
    ruf: 'Alltag & Grundausbildung',
    begegnung: 'Verhaltenstraining',
    allein: 'Verhaltenstraining',
    angst: 'Verhaltenstraining',
    welpe: 'Welpenbegleitung',
    tierschutz: 'Alltag & Grundausbildung',
    jagd: 'Alltag & Grundausbildung',
    wahl: 'Beratung rund um Hund'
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

  /* ---------- Kontaktformular → vorbereitete E-Mail ---------- */
  var form = document.getElementById('form');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var elName = document.getElementById('f-name');
      var elMail = document.getElementById('f-mail');
      var name = elName.value.trim();
      var mail = elMail.value.trim();
      var tel = document.getElementById('f-tel').value.trim();
      var topic = document.getElementById('f-topic').value;
      var msg = document.getElementById('f-msg').value.trim();

      if (!name || !mail) {
        (name ? elMail : elName).focus();
        return;
      }
      var body =
        'Hallo Mona\n\n' +
        'Ich hätte gerne ein kostenloses Erstgespräch.\n\n' +
        'Thema: ' + topic + '\n' +
        'Name: ' + name + '\n' +
        'E-Mail: ' + mail + '\n' +
        (tel ? 'Telefon: ' + tel + '\n' : '') +
        '\n' + (msg || '(keine weitere Nachricht)') +
        '\n\nFreundliche Grüsse\n' + name;

      window.location.href =
        'mailto:mona@freie-schnauzen.ch' +
        '?subject=' + encodeURIComponent('Anfrage kostenloses Erstgespräch – ' + topic) +
        '&body=' + encodeURIComponent(body);
    });
  }
})();
