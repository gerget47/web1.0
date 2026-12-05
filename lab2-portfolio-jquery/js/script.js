$(function () {
  const menu = $('#menu');
  const menuButton = $('#menu-button');
  const menuLinks = menu.find('a');
  const header = $('.site-header');

  menuButton.on('click', function () {
    const isOpen = menuButton.attr('aria-expanded') === 'true';
    menuButton.attr('aria-expanded', String(!isOpen));
    menu.stop(true, true).slideToggle(180);
  });

  function updateActiveLink() {
    const scrollTop = $(window).scrollTop();
    const marker = scrollTop + header.outerHeight() + 16;
    let active = menuLinks[0];

    menuLinks.each(function () {
      if ($(this.hash).offset().top <= marker) active = this;
    });

    if (scrollTop > 0 && scrollTop + window.innerHeight >= $(document).height() - 2) {
      active = menuLinks[menuLinks.length - 1];
    }

    menuLinks.removeClass('active').removeAttr('aria-current');
    $(active).addClass('active').attr('aria-current', 'location');
  }

  $(window).on('scroll resize', updateActiveLink);
  updateActiveLink();

  $('a[href^="#"]').on('click', function (event) {
    event.preventDefault();
    const target = $(this.hash);

    if (menuButton.attr('aria-expanded') === 'true') {
      menuButton.attr('aria-expanded', 'false');
      menu.stop(true, true).slideUp(180, scrollToTarget);
    } else {
      scrollToTarget();
    }

    function scrollToTarget() {
      const top = Math.max(0, target.offset().top - header.outerHeight() - 12);
      $('html, body').stop(true).animate({ scrollTop: top }, 400);
    }
  });

  $.getJSON('data/portfolio.json')
    .done(function (projects) {
      projects.forEach(function (project) {
        const image = $('<img>').attr({ src: project.image, alt: project.alt });
        const content = $('<div>').addClass('card-content').append(
          $('<h3>').text(project.title),
          $('<p>').text(project.description)
        );
        $('#portfolio-grid').append($('<article>').append(image, content));
      });
      updateActiveLink();
    })
    .fail(function () {
      $('#portfolio-error').text('Не удалось загрузить работы. Откройте страницу через локальный сервер.');
    });

  const skills = ['База HTML', 'База CSS', 'Адаптивная вёрстка тоже база'];
  let skillIndex = 0;

  function changeSkill(step) {
    skillIndex = (skillIndex + step + skills.length) % skills.length;
    $('#skill').text(skills[skillIndex]);
  }

  $('#previous').on('click', function () { changeSkill(-1); });
  $('#next').on('click', function () { changeSkill(1); });
  setInterval(function () { changeSkill(1); }, 4000);

  const dialog = $('#feedback-dialog');
  const feedbackStatus = $('#feedback-status');

  $('#feedback-button').on('click', function () { dialog[0].showModal(); });
  $('#close-dialog').on('click', function () { dialog[0].close(); });

  dialog.on('click', function (event) {
    const box = this.getBoundingClientRect();
    if (event.target === this && (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom)) {
      this.close();
    }
  });

  $('#feedback-form').on('submit', function (event) {
    event.preventDefault();
    const form = this;
    const fields = form.elements;
    const submit = $(form).find('button[type="submit"]');

    if (!fields.name.value.trim() || !fields.message.value.trim() || !fields.email.validity.valid) {
      feedbackStatus.text('Заполните имя, сообщение и укажите корректную почту.');
      return;
    }

    feedbackStatus.text('Отправка…');
    submit.prop('disabled', true);

    // Запрашиваем демо-ответ без передачи данных из формы.
    $.ajax({ url: 'data/feedback.json', dataType: 'json' })
      .done(function (response) {
        form.reset();
        feedbackStatus.text(response.message);
      })
      .fail(function () { feedbackStatus.text('Не удалось выполнить пробную отправку.'); })
      .always(function () { submit.prop('disabled', false); });
  });
});
