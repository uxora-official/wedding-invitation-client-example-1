(function () {
  function $(id) { return document.getElementById(id); }
  function rand(a, b) { return Math.round(a + Math.random() * (b - a)); }

  // Sakura petals
  var PATH = 'M12 22C6 20 3 13 6 6c1-2 3-3 4.500-3.500L12 4.500l1.500-2c1.500.5 3.500 1.500 4.500 3.500 3 7 0 14-6 16z';
  var COLORS = ['#fbf1ee', '#f3dcd8', '#e8c1c2', '#d9a0a8', '#e8d3a2'];

  function sakura(box, n) {
    if (!box) return;

    var fall = box.offsetHeight + 40;

    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');

      s.style.cssText = '--x:' + rand(0, 96) + '%;--size:' + rand(13, 24) + 'px;--t:' + rand(11, 19) +
        's;--dl:-' + rand(0, 16) + 's;--sway:' + rand(-60, 90) + 'px;--spin:' + rand(240, 720) +
        'deg;--fall:' + fall + 'px';

      s.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + PATH + '" fill="' +
        COLORS[rand(0, COLORS.length - 1)] + '"/></svg>';

      box.appendChild(s);
    }
  }

  sakura($('petals-hero'), 16);
  sakura($('petals-foot'), 9);


  // Countdown to June 12, 2027, 2:30 pm (month is 0-based: 5 = June)
  var target = new Date(2027, 5, 12, 14, 30, 0).getTime();

  function setNum(el, val) {
    val = String(val);

    if (el.textContent !== val) {
      el.textContent = val;
      el.classList.remove('pop');
      void el.offsetWidth;
      el.classList.add('pop');
    }
  }

  function tick() {
    var diff = Math.max(0, target - Date.now());

    setNum($('d'), Math.floor(diff / 864e5));
    setNum($('h'), Math.floor(diff % 864e5 / 36e5));
    setNum($('m'), Math.floor(diff % 36e5 / 6e4));
    setNum($('s'), Math.floor(diff % 6e4 / 1e3));

    if (diff === 0) $('cd-title').textContent = 'Today is the day';
  }

  tick();
  setInterval(tick, 1000);


  // Toast notification
  var toast = $('toast'), toastTimer;

  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2200);
  }


  // Add to calendar (Philippine time)
  $('addcal').addEventListener('click', function () {
    var ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Wedding//EN',
      'BEGIN:VEVENT',
      'UID:demo-wedding@example.com',
      'DTSTAMP:20260101T000000Z',
      'DTSTART;TZID=Asia/Manila:20270612T143000',
      'DTEND;TZID=Asia/Manila:20270612T200000',
      'SUMMARY:Sofia & Gabriel’s Wedding',
      'LOCATION:St. Sample Parish Church\\, Sample City',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    var a = document.createElement('a');

    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'wedding.ics';

    document.body.appendChild(a);
    a.click();
    a.remove();

    say('Added. Open the file to save it.');
  });


  // Copy address
  Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');

      function ok() {
        say('Address copied');
      }

      function fail() {
        say('Couldn’t copy. Please copy it manually.');
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, fail);
      } else {
        try {
          var t = document.createElement('textarea');

          t.value = text;
          document.body.appendChild(t);
          t.select();

          document.execCommand('copy');
          t.remove();

          ok();
        } catch (e) {
          fail();
        }
      }
    });
  });


  // Scroll reveal
  var items = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    items.forEach(function (el) {
      io.observe(el);
    });
  } else {
    items.forEach(function (el) {
      el.classList.add('in');
    });
  }


  // Scroll: progress bar, nav, back-to-top, active section
  var bar = $('progress'), toTop = $('toTop'), nav = $('nav'), ticking = false;

  var links = Array.prototype.slice.call(nav.querySelectorAll('a'));

  var secs = links.map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  });

  function onScroll() {
    var h = document.documentElement, y = h.scrollTop;
    var max = h.scrollHeight - h.clientHeight;

    bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';

    toTop.classList.toggle('show', y > 600);
    nav.classList.toggle('show', y > window.innerHeight * 0.6);

    var line = window.innerHeight * 0.4, current = -1;

    secs.forEach(function (s, i) {
      if (!s) return;

      var r = s.getBoundingClientRect();

      if (r.top <= line && r.bottom > line) {
        current = i;
      }
    });

    links.forEach(function (a, i) {
      var on = i === current;

      a.classList.toggle('active', on);

      if (on && nav.scrollWidth > nav.clientWidth) {
        nav.scrollTo({
          left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2
        });
      }
    });

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  onScroll();


  // Gallery viewer
  var lb = $('lb'), body = lb.querySelector('.lb-body');

  var photos = Array.prototype.slice.call(document.querySelectorAll('.zoom'));

  var idx = 0;

  function open(i) {
    idx = (i + photos.length) % photos.length;
    body.innerHTML = photos[idx].innerHTML;
    lb.classList.add('open');
  }

  function close() {
    lb.classList.remove('open');
  }

  photos.forEach(function (p, i) {
    p.addEventListener('click', function () {
      open(i);
    });

    p.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(i);
      }
    });
  });

  lb.querySelector('.x').addEventListener('click', close);

  lb.querySelector('.prev').addEventListener('click', function () {
    open(idx - 1);
  });

  lb.querySelector('.next').addEventListener('click', function () {
    open(idx + 1);
  });

  lb.addEventListener('click', function (e) {
    if (e.target === lb) close();
  });

  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;

    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') open(idx - 1);
    if (e.key === 'ArrowRight') open(idx + 1);
  });


  // RSVP
  var form = $('rsvp-form');
  var thanks = $('thanks');
  var send = $('send');

  // Show thank-you message after submission
  function show(att, name) {
    form.style.display = 'none';
    thanks.classList.add('on');

    $('thanks-msg').textContent = att === 'yes'
      ? name + ', we can’t wait to celebrate with you.'
      : name + ', we’ll miss you and are grateful for your love.';
  }

  // Demo only: nothing is sent or saved
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    show(form.att.value, $('name').value.trim().split(' ')[0]);
  });

})();