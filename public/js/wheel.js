// Counter wheel: tap a group to see what it beats and what beats it.
(function () {
  "use strict";
  var svg = document.getElementById("wheel-svg");
  var out = document.getElementById("wheel-readout");
  if (!svg || !out) return;

  // For each group: the arrow it wins with, the arrow it loses to, and the sentence.
  var data = {
    light:  { win: "light",  lose: "mortal", text: "Light (Holy, Angel) deals about 1.25× to the Dark side, and takes about 1.25× from Mortal factions." },
    dark:   { win: "dark",   lose: "light",  text: "The Dark side (Dark, Necromancy, Demon) deals about 1.25× to Mortal factions, and takes about 1.25× from Light." },
    mortal: { win: "mortal", lose: "dark",   text: "Mortal factions (Elf, Dwarf, Goblin, Human) deal about 1.25× to Light, and take about 1.25× from the Dark side." }
  };
  var names = ["light", "dark", "mortal"];

  function clear() {
    names.forEach(function (n) {
      ["a-", "h-"].forEach(function (p) {
        var el = document.getElementById(p + n);
        el.classList.remove("win", "lose");
      });
      var node = document.getElementById("n-" + n);
      node.classList.remove("on");
      node.setAttribute("aria-pressed", "false");
    });
  }

  function mark(name, cls) {
    document.getElementById("a-" + name).classList.add(cls);
    document.getElementById("h-" + name).classList.add(cls);
  }

  function pick(name) {
    var node = document.getElementById("n-" + name);
    var already = node.classList.contains("on");
    clear();
    if (already) {
      out.textContent = "Tap a group to see what it beats and what beats it. Teal arrow: it wins. Orange arrow: it loses.";
      return;
    }
    var d = data[name];
    mark(d.win, "win");
    mark(d.lose, "lose");
    node.classList.add("on");
    node.setAttribute("aria-pressed", "true");
    out.textContent = d.text;
  }

  names.forEach(function (n) {
    var node = document.getElementById("n-" + n);
    node.addEventListener("click", function () { pick(n); });
    node.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(n); }
    });
  });
})();
