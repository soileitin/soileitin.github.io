(function () {
  "use strict";
  var root = document.documentElement;
  var setId = root.getAttribute("data-set");
  var total = parseInt(root.getAttribute("data-total"), 10);
  if (!setId || !total) return;
  var key = "soileitin:" + setId + ":listened";

  // Номера прослушанных слов; null — хранилище недоступно (тогда счётчика просто нет).
  function load() {
    try {
      var list = JSON.parse(window.localStorage.getItem(key) || "[]");
      if (!Array.isArray(list)) return [];
      return list.filter(function (n, i) {
        return typeof n === "number" && n >= 1 && n <= total && list.indexOf(n) === i;
      });
    } catch (e) {
      return null;
    }
  }

  function save(list) {
    try {
      window.localStorage.setItem(key, JSON.stringify(list));
      return true;
    } catch (e) {
      return false;
    }
  }

  function show(list) {
    var box = document.getElementById("progress");
    if (!box) return;
    if (list === null) { box.hidden = true; return; }
    box.hidden = false;
    document.getElementById("progress-count").textContent = list.length + " / " + total;
    document.getElementById("progress-done").hidden = list.length < total;
    var cards = document.querySelectorAll("[data-card]");
    for (var i = 0; i < cards.length; i++) {
      var done = list.indexOf(parseInt(cards[i].getAttribute("data-card"), 10)) >= 0;
      cards[i].classList.toggle("listened", done);
      cards[i].querySelector("[data-done]").hidden = !done;
    }
  }

  // Страница слова: своя кнопка вместо стандартного плеера.
  var audio = document.getElementById("voice");
  var button = document.getElementById("play");
  if (audio && button) {
    var label = document.getElementById("play-label");
    var n = parseInt(root.getAttribute("data-n"), 10);
    var setPlaying = function (playing) {
      var text = playing ? "Кідірту" : "Тыңдау";
      button.setAttribute("aria-pressed", playing ? "true" : "false");
      button.setAttribute("aria-label", text);
      label.textContent = text;
    };
    audio.removeAttribute("controls");
    button.hidden = false;
    button.addEventListener("click", function () {
      button.classList.remove("pulse");
      if (audio.paused) {
        var attempt = audio.play();
        if (attempt && attempt.catch) attempt.catch(function () {});
      } else {
        audio.pause();
      }
    });
    audio.addEventListener("play", function () { button.classList.remove("pulse"); setPlaying(true); });
    audio.addEventListener("pause", function () { setPlaying(false); });
    audio.addEventListener("ended", function () {
      setPlaying(false);
      var list = load();
      if (list === null) return;
      if (list.indexOf(n) < 0) {
        list.push(n);
        list.sort(function (a, b) { return a - b; });
        if (!save(list)) list = null;
      }
      show(list);
    });
    // Звук включается сам, если браузер разрешит; если нет — кнопка мягко пульсирует.
    try {
      var started = audio.play();
      if (started && started.catch) started.catch(function () { button.classList.add("pulse"); });
    } catch (e) {
      button.classList.add("pulse");
    }
  }

  // Страница набора: «Қайта бастау» с подтверждением прямо на странице.
  var reset = document.getElementById("reset");
  if (reset) {
    var panel = document.getElementById("reset-confirm");
    var yes = document.getElementById("reset-yes");
    var no = document.getElementById("reset-no");
    reset.addEventListener("click", function () {
      panel.hidden = false;
      reset.hidden = true;
      yes.focus();
    });
    no.addEventListener("click", function () {
      panel.hidden = true;
      reset.hidden = false;
      reset.focus();
    });
    yes.addEventListener("click", function () {
      show(save([]) ? [] : null);
      panel.hidden = true;
      reset.hidden = false;
      reset.focus();
    });
  }

  show(load());
})();
