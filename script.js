(function () {
  var canvas = document.getElementById('face');
  var slider = document.getElementById('k');
  var out = document.getElementById('kout');
  if (!canvas || !slider) return;
  var ctx = canvas.getContext('2d');
  var S = canvas.width;

  // Brightness (0..1) of a simple face at normalised position x,y in -1..1
  function face(x, y) {
    var v = 0.12;
    var head = (x * x) / 0.55 + (y * y) / 0.85;
    if (head < 1) v = 0.82 - 0.25 * head;
    function blob(cx, cy, rx, ry, d) {
      var q = ((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry);
      if (q < 1) v -= d * (1 - q);
    }
    blob(-0.27, -0.2, 0.15, 0.07, 0.7);
    blob(0.27, -0.2, 0.15, 0.07, 0.7);
    blob(0, 0.1, 0.06, 0.18, 0.2);
    blob(0, 0.42, 0.26, 0.06, 0.55);
    blob(0, -0.62, 0.45, 0.14, 0.45);
    return Math.max(0, Math.min(1, v));
  }

  function draw(k) {
    var n = Math.max(3, Math.round(3 + (k / 80) * 45)); // blocks per side
    var cell = S / n;
    ctx.clearRect(0, 0, S, S);
    for (var i = 0; i < n; i++) {
      for (var j = 0; j < n; j++) {
        var v = face(((i + 0.5) / n) * 2 - 1, ((j + 0.5) / n) * 2 - 1);
        var r = Math.round(29 + (236 - 29) * v);
        var g = Math.round(27 + (235 - 27) * v);
        var b = Math.round(58 + (246 - 58) * v);
        ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
        ctx.fillRect(Math.floor(i * cell), Math.floor(j * cell), Math.ceil(cell) + 1, Math.ceil(cell) + 1);
      }
    }
  }

  slider.addEventListener('input', function () {
    out.textContent = slider.value;
    draw(+slider.value);
  });
  draw(+slider.value);
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  var form = document.getElementById('cform');
  var status = document.getElementById('status');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.textContent = 'Sending…';
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d.success) throw new Error('fail');
          form.reset();
          status.textContent = 'Thank you! Your message has been sent.';
        })
        .catch(function () {
          status.innerHTML = 'Could not send. Please email me at <a href="mailto:pallavi.evolves@gmail.com">pallavi.evolves@gmail.com</a>.';
        });
    });
  }
})();
