// Game boxes and design report popups. No libraries.
(function () {
  "use strict";

  // ---------- Game boxes ----------
  function setupGame(card) {
    var stage = card.querySelector(".stage");
    var actions = card.querySelector(".actions");
    var original = stage.innerHTML;
    var stopBtn = null;
    var running = false;

    function run() {
      if (running) return;
      running = true;
      var frame = document.createElement("iframe");
      frame.src = card.getAttribute("data-src");
      frame.title = card.getAttribute("data-title") + " (playable game)";
      frame.setAttribute("allow", "fullscreen; autoplay; gamepad");
      frame.setAttribute("allowfullscreen", "");
      stage.innerHTML = "";
      stage.appendChild(frame);
      // Give the game the keyboard focus, so it does not start paused.
      frame.addEventListener("load", function () { try { frame.focus(); frame.contentWindow.focus(); } catch (e) {} });

      stopBtn = document.createElement("button");
      stopBtn.type = "button";
      stopBtn.className = "chip";
      stopBtn.textContent = "Stop";
      stopBtn.addEventListener("click", stop);
      actions.insertBefore(stopBtn, actions.firstChild);
    }

    function stop() {
      running = false;
      stage.innerHTML = original;
      bindRun();
      if (stopBtn) { stopBtn.remove(); stopBtn = null; }
    }

    function fullscreen() {
      if (!running) run();
      var el = stage;
      var req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) {
        req.call(el);
      } else {
        // iPhone Safari cannot fullscreen a box: open the game in its own tab.
        window.open(card.getAttribute("data-src"), "_blank", "noopener");
      }
    }

    function bindRun() {
      var b = stage.querySelector("[data-run]");
      if (b) b.addEventListener("click", run);
    }

    // Leaving fullscreen does not always blur the game frame, so tell it ourselves:
    // the game goes quiet, and wakes up again on the next click or key press inside it.
    document.addEventListener("fullscreenchange", function () {
      if (document.fullscreenElement) return;
      var fr = stage.querySelector("iframe");
      if (!fr || !fr.contentWindow) return;
      try {
        var w = fr.contentWindow, d = w.document;
        w.dispatchEvent(new w.FocusEvent("blur"));
        var wake = function () {
          d.removeEventListener("pointerdown", wake, true);
          d.removeEventListener("keydown", wake, true);
          w.dispatchEvent(new w.FocusEvent("focus"));
        };
        d.addEventListener("pointerdown", wake, true);
        d.addEventListener("keydown", wake, true);
      } catch (e) {}
    });

    // A click anywhere outside this game's card tells the running game to pause and show its cover.
    document.addEventListener("pointerdown", function (e) {
      if (!running || card.contains(e.target)) return;
      var fr = stage.querySelector("iframe");
      if (fr && fr.contentWindow) fr.contentWindow.postMessage({ type: "cw-leave" }, location.origin);
    }, true);

    bindRun();
    var f = card.querySelector("[data-full]");
    if (f) f.addEventListener("click", fullscreen);
  }

  Array.prototype.forEach.call(document.querySelectorAll(".game"), setupGame);

  // ---------- Design report popups ----------
  Array.prototype.forEach.call(document.querySelectorAll("[data-open]"), function (btn) {
    btn.addEventListener("click", function () {
      var d = document.getElementById(btn.getAttribute("data-open"));
      if (!d) return;
      if (typeof d.showModal === "function") d.showModal();
      else d.setAttribute("open", "");
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll("dialog.report"), function (d) {
    d.addEventListener("click", function (e) {
      // A click on the dim backdrop lands on the dialog element itself.
      if (e.target === d) d.close();
    });
    var c = d.querySelector("[data-close]");
    if (c) c.addEventListener("click", function () { d.close(); });
  });
})();
