/* ============================================================
   SERENE STAY — script.js
   jQuery-powered interactions & animations
   ============================================================ */
$(function () {

  /* ============================================================
     UTILITY
     ============================================================ */
  function randomRef() {
    return 'SS-' + Math.random().toString(36).toUpperCase().slice(2, 9);
  }

  /* ============================================================
     NAVBAR — scroll behaviour + active section tracking
     ============================================================ */
  const $navbar = $('#navbar');
  const $navLinks = $('.nav-link');

  $(window).on('scroll.navbar', function () {
    const scrollY = $(window).scrollTop();
    $navbar.toggleClass('scrolled', scrollY > 40);
    $('#backToTop').toggleClass('visible', scrollY > 400);
  }).trigger('scroll.navbar');

  // Smooth scroll for all anchor links
  $('a[href^="#"]').on('click', function (e) {
    const target = $(this).attr('href');
    if (target === '#') return;
    const $target = $(target);
    if ($target.length) {
      e.preventDefault();
      $('html, body').animate({ scrollTop: $target.offset().top - 72 }, 600, 'swing');
    }
  });

  // Active nav link based on section in viewport
  const sections = $('section[id], header[id]').toArray();

  $(window).on('scroll.sections', function () {
    const scrollY = $(window).scrollTop() + 100;
    sections.forEach(function (sec) {
      const top = $(sec).offset().top;
      const bot = top + $(sec).outerHeight();
      if (scrollY >= top && scrollY < bot) {
        $navLinks.removeClass('active');
        $navLinks.filter('[data-section="' + sec.id + '"]').addClass('active');
      }
    });
  }).trigger('scroll.sections');

  const $hamburger = $('#hamburger');
  const $navList   = $('#navLinks');
  const $overlay   = $('#navOverlay');

  function openNav() {
    $hamburger.addClass('open').attr('aria-expanded', true);
    $navList.addClass('open');
    $overlay.addClass('open');
    $('body').css('overflow', 'hidden');
  }

  function closeNav() {
    $hamburger.removeClass('open').attr('aria-expanded', false);
    $navList.removeClass('open');
    $overlay.removeClass('open');
    $('body').css('overflow', '');
  }

  $hamburger.on('click', function () {
    $hamburger.hasClass('open') ? closeNav() : openNav();
  });

  // Close button inside the drawer
  $('#navCloseBtn').on('click', closeNav);

  // Tap overlay to close
  $overlay.on('click', closeNav);

  // Any nav link closes the drawer
  $navList.find('a').on('click', closeNav);

  // Back to top
  $('#backToTop').on('click', function () {
    $('html, body').animate({ scrollTop: 0 }, 500);
  });

  /* ============================================================
     REVEAL ON SCROLL (IntersectionObserver via jQuery shimmed)
     ============================================================ */
  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        $(entry.target).addClass('in-view');
        revealObserver.unobserve(entry.target);

        // Trigger counter animation if element has .stat-num
        $(entry.target).find('.stat-num').each(function () {
          animateCounter($(this));
        });
      }
    });
  }, { threshold: 0.12 });

  $('.reveal').each(function () {
    revealObserver.observe(this);
  });

  /* ============================================================
     COUNTER ANIMATION
     ============================================================ */
  function animateCounter($el) {
    const target = parseInt($el.attr('data-target'), 10);
    const duration = 1600;
    const step = 16;
    const increment = target / (duration / step);
    let current = 0;

    const timer = setInterval(function () {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      $el.text(Math.floor(current));
    }, step);
  }

  /* ============================================================
     QUICK BOOKING BAR — date defaults
     ============================================================ */
  const today    = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(today.getDate() + 2);

  function fmt(d) {
    return d.toISOString().split('T')[0];
  }

  $('#qb-checkin, #b-checkin').val(fmt(tomorrow));
  $('#qb-checkout, #b-checkout').val(fmt(dayAfter));

  // Quick bar search → scroll to booking section
  $('#quickBarForm').on('submit', function (e) {
    e.preventDefault();
    // Sync values to main form
    $('#b-checkin').val($('#qb-checkin').val());
    $('#b-checkout').val($('#qb-checkout').val());
    const guestMap = {
      '1': '1', '2': '2', '3': '3', '4': '4', 'family': '4'
    };
    const guests = $('#qb-guests').val();
    if (guestMap[guests]) {
      $('#b-adults').val(guestMap[guests]);
    }
    $('html, body').animate({ scrollTop: $('#booking').offset().top - 72 }, 600);
  });

  /* ============================================================
     ROOM FILTER TABS
     ============================================================ */
  $('#roomTabs').on('click', '.tab-btn', function () {
    const $btn   = $(this);
    const filter = $btn.data('filter');

    $('.tab-btn').removeClass('active');
    $btn.addClass('active');

    const $cards = $('#roomsGrid .room-card');

    if (filter === 'all') {
      $cards.removeClass('hidden').each(function (i) {
        const $c = $(this);
        $c.css('opacity', 0).delay(i * 80).animate({ opacity: 1 }, 300);
      });
    } else {
      $cards.each(function () {
        const $c = $(this);
        if ($c.data('type') === filter) {
          $c.removeClass('hidden').css('opacity', 0).animate({ opacity: 1 }, 300);
        } else {
          $c.addClass('hidden');
        }
      });
    }
  });

  /* ============================================================
     GALLERY LIGHTBOX
     ============================================================ */
  const galleryImages = [];
  $('.gallery-item img').each(function () {
    galleryImages.push({ src: $(this).attr('src'), caption: $(this).siblings('.gallery-caption').text().trim() });
  });

  let currentLightboxIndex = 0;

  function openLightbox(index) {
    currentLightboxIndex = (index + galleryImages.length) % galleryImages.length;
    const img = galleryImages[currentLightboxIndex];
    $('#lightboxImg').attr('src', img.src).attr('alt', img.caption);
    $('#lightboxCaption').text(img.caption);
    $('#lightbox').addClass('open');
    $('body').css('overflow', 'hidden');
  }

  function closeLightbox() {
    $('#lightbox').removeClass('open');
    $('body').css('overflow', '');
  }

  $('.gallery-item').on('click', function () {
    openLightbox($(this).data('index'));
  });

  $('#lightboxClose').on('click', closeLightbox);
  $('#lightboxPrev').on('click',  function () { openLightbox(currentLightboxIndex - 1); });
  $('#lightboxNext').on('click',  function () { openLightbox(currentLightboxIndex + 1); });

  $('#lightbox').on('click', function (e) {
    if ($(e.target).is('#lightbox')) closeLightbox();
  });

  $(document).on('keydown', function (e) {
    if ($('#lightbox').hasClass('open')) {
      if (e.key === 'Escape')        closeLightbox();
      if (e.key === 'ArrowLeft')     openLightbox(currentLightboxIndex - 1);
      if (e.key === 'ArrowRight')    openLightbox(currentLightboxIndex + 1);
    }
  });

  /* ============================================================
     TESTIMONIALS SLIDER
     ============================================================ */
  let currentSlide = 0;
  const $track = $('#testimonialTrack');
  const totalSlides = $('.testimonial-card').length;
  const $dots = $('#sliderDots');

  // Build dots
  for (let i = 0; i < totalSlides; i++) {
    $dots.append('<button class="dot' + (i === 0 ? ' active' : '') + '" data-index="' + i + '" aria-label="Review ' + (i+1) + '"></button>');
  }

  function goToSlide(index) {
    currentSlide = (index + totalSlides) % totalSlides;
    $track.css('transform', 'translateX(-' + (currentSlide * 100) + '%)');
    $('.dot').removeClass('active').eq(currentSlide).addClass('active');
  }

  $('#sliderPrev').on('click', function () { goToSlide(currentSlide - 1); });
  $('#sliderNext').on('click', function () { goToSlide(currentSlide + 1); });

  $dots.on('click', '.dot', function () {
    goToSlide($(this).data('index'));
  });

  // Auto advance
  let sliderTimer = setInterval(function () { goToSlide(currentSlide + 1); }, 5000);

  $('#testimonialsSlider').on('mouseenter', function () {
    clearInterval(sliderTimer);
  }).on('mouseleave', function () {
    sliderTimer = setInterval(function () { goToSlide(currentSlide + 1); }, 5000);
  });

  // Touch swipe
  let touchStartX = 0;
  $('#testimonialsSlider').on('touchstart', function (e) {
    touchStartX = e.originalEvent.touches[0].clientX;
  }).on('touchend', function (e) {
    const diff = touchStartX - e.originalEvent.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1);
    }
  });

  /* ============================================================
     BOOKING FORM — Multi‑step
     ============================================================ */
  let bookingData = {};

  function updateStepIndicator(step) {
    $('.step').each(function () {
      const s = parseInt($(this).data('step'), 10);
      $(this).removeClass('active done');
      if (s < step)       $(this).addClass('done');
      if (s === step)     $(this).addClass('active');
    });
  }

  function showStep(n) {
    $('.booking-step').removeClass('active');
    $('#step' + n).addClass('active');
    if (n <= 4) updateStepIndicator(n);
    // Scroll to booking form top
    $('html, body').animate({ scrollTop: $('#booking').offset().top - 80 }, 400);
  }

  // Next step buttons
  $(document).on('click', '.next-step', function () {
    const next = parseInt($(this).data('next'), 10);
    const current = next - 1;

    // Validate step 1
    if (current === 1) {
      const ci = $('#b-checkin').val();
      const co = $('#b-checkout').val();
      if (!ci || !co) {
        shakeEl('#step1');
        return;
      }
      if (new Date(co) <= new Date(ci)) {
        alert('Check-out date must be after check-in date.');
        return;
      }
      bookingData.checkin  = ci;
      bookingData.checkout = co;
      bookingData.adults   = $('#b-adults').val();
      bookingData.children = $('#b-children').val();
      bookingData.requests = $('#b-requests').val();
    }

    // Validate step 3
    if (current === 3) {
      const fname = $('#b-fname').val().trim();
      const lname = $('#b-lname').val().trim();
      const email = $('#b-email').val().trim();
      if (!fname || !lname || !email) {
        shakeEl('#step3');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert('Please enter a valid email address.');
        return;
      }
      bookingData.fname   = fname;
      bookingData.lname   = lname;
      bookingData.email   = email;
      bookingData.phone   = $('#b-phone').val().trim();
      bookingData.country = $('#b-country').val();
    }

    // Step 2 — capture room
    if (current === 2) {
      bookingData.room = $('input[name="room"]:checked').val();
    }

    // On moving to step 4 — render summary
    if (next === 4) {
      renderSummary();
    }

    showStep(next);
  });

  // Prev step buttons
  $(document).on('click', '.prev-step', function () {
    showStep(parseInt($(this).data('prev'), 10));
  });

  function shakeEl(selector) {
    $(selector).addClass('shake');
    setTimeout(function () { $(selector).removeClass('shake'); }, 500);
  }

  const roomPrices = { deluxe: 189, suite: 289, standard: 109 };
  const roomNames  = { deluxe: 'Deluxe Room', suite: 'Family Suite', standard: 'Standard Room' };

  function nightsBetween(a, b) {
    return Math.max(1, Math.round((new Date(b) - new Date(a)) / 86400000));
  }

  function renderSummary() {
    const nights   = nightsBetween(bookingData.checkin, bookingData.checkout);
    const pricePN  = roomPrices[bookingData.room] || 189;
    const total    = nights * pricePN;
    const taxes    = Math.round(total * 0.12);

    const rows = [
      ['Room',         roomNames[bookingData.room] || '–'],
      ['Check‑in',     fmtDisplay(bookingData.checkin)],
      ['Check‑out',    fmtDisplay(bookingData.checkout)],
      ['Nights',       nights],
      ['Guests',       bookingData.adults + ' Adults, ' + bookingData.children + ' Children'],
      ['Guest Name',   bookingData.fname + ' ' + bookingData.lname],
      ['Email',        bookingData.email],
      ['Room Rate',    '$' + pricePN + ' × ' + nights + ' nights'],
      ['Taxes & Fees', '$' + taxes],
      ['Total',        '$' + (total + taxes)],
    ];

    const html = rows.map(function (r) {
      return '<div class="summary-row"><span>' + r[0] + '</span><span>' + r[1] + '</span></div>';
    }).join('');

    $('#bookingSummary').html(html);
    bookingData.total = total + taxes;
  }

  function fmtDisplay(dateStr) {
    if (!dateStr) return '–';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // Confirm booking
  $('#confirmBookingBtn').on('click', function () {
    if (!$('#b-terms').is(':checked')) {
      alert('Please agree to the Terms & Conditions to proceed.');
      return;
    }
    const ref = randomRef();
    $('#bookingRef').text(ref);
    $('.booking-step').removeClass('active');
    $('#stepSuccess').addClass('active');
    updateStepIndicator(5);
    $('html, body').animate({ scrollTop: $('#booking').offset().top - 80 }, 400);
  });

  // New booking button
  $('#newBookingBtn').on('click', function () {
    bookingData = {};
    // Reset all form fields
    $('#b-checkin').val(fmt(tomorrow));
    $('#b-checkout').val(fmt(dayAfter));
    $('#b-adults').val('2');
    $('#b-children').val('0');
    $('#b-requests').val('');
    $('#b-fname, #b-lname, #b-email, #b-phone').val('');
    $('#b-terms').prop('checked', false);
    $('#opt-deluxe').prop('checked', true);
    showStep(1);
  });

  /* ============================================================
     CONTACT FORM
     ============================================================ */
  $('#contactForm').on('submit', function (e) {
    e.preventDefault();
    const name    = $('#c-name').val().trim();
    const email   = $('#c-email').val().trim();
    const message = $('#c-message').val().trim();

    if (!name || !email || !message) {
      $(this).find('.form-input').each(function () {
        if (!$(this).val().trim()) $(this).addClass('error');
      });
      return;
    }

    const $btn = $('#contactSubmitBtn');
    $btn.text('Sending…').prop('disabled', true);

    // Simulate server call
    setTimeout(function () {
      $('#contactSuccess').fadeIn(300);
      $('#contactForm')[0].reset();
      $btn.text('Send Message').prop('disabled', false);
    }, 1200);
  });

  $('.form-input').on('input', function () {
    $(this).removeClass('error');
  });

  /* ============================================================
     NEWSLETTER FORM
     ============================================================ */
  $('#newsletterForm').on('submit', function (e) {
    e.preventDefault();
    const em = $('#nl-email').val().trim();
    if (!em) return;
    $(this).find('button').text('✓ Subscribed!').prop('disabled', true);
    setTimeout(function () {
      $('#newsletterForm button').text('Subscribe').prop('disabled', false);
      $('#nl-email').val('');
    }, 3000);
  });

  /* ============================================================
     HERO CTA → BOOKING
     ============================================================ */
  $('#heroBookBtn').on('click', function (e) {
    e.preventDefault();
    $('html, body').animate({ scrollTop: $('#booking').offset().top - 72 }, 700);
  });

  /* ============================================================
     CSS SHAKE KEYFRAME (inject via JS so no extra CSS file)
     ============================================================ */
  const shakeCSS = `
    @keyframes shake {
      0%,100% { transform: translateX(0); }
      20%      { transform: translateX(-8px); }
      40%      { transform: translateX(8px); }
      60%      { transform: translateX(-5px); }
      80%      { transform: translateX(5px); }
    }
    .shake { animation: shake .45s ease; }
  `;
  $('<style>').text(shakeCSS).appendTo('head');

}); // end jQuery ready
