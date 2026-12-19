// Núcleo del banco: se carga antes que los ficheros de cada bloque
(function () {
  // Opciones «meta» que van siempre al final: «Ninguna», «Todas ellas», «Ninguna de las otras»…
  var META = /^(todas|todos|ninguna|ninguno|ambas)( ellas| ellos)?$|^(todas|todos|ninguna|ninguno) (de )?(las|los) (anteriores|otras|otros|demás)$/i;
  window.B = {
    preguntas: [],
    chuleta: [],
    // Fila: [fuente, enunciado, opciones, índice correcta, explicación, dificultad 1-3, subtema]
    add: function (tema, filas) {
      var self = this;
      filas.forEach(function (r, i) {
        var o = r[2];
        self.preguntas.push({
          id: tema + "-" + String(i + 1).padStart(3, "0"),
          t: tema,
          src: r[0].split(","),
          q: r[1],
          o: o,
          a: r[3],
          e: r[4] || "",
          d: r[5] || 2,
          sub: r[6] || "",
          fix: o.length === 2,
          meta: o.map(function (x, k) { return META.test(x.trim()) ? k : -1; }).filter(function (k) { return k >= 0; })
        });
      });
    },
    resumen: function (tema, filas) { this.chuleta.push({ t: tema, f: filas }); }
  };
})();
