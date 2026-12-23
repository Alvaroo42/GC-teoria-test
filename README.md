# GC teoría · Parcial 2 · test

Web para practicar el test de teoría del **Parcial 2 de Gráficos por Computador** (3.º de Ingeniería Multimedia, Universidad de Alicante): Temas 6 a 10.

**Web:** https://alvaroo42.github.io/gc-teoria-test/

## Qué hay

- **385 preguntas** tipo test de teoría de los cinco temas (sin cálculos: las fórmulas de los algoritmos del Tema 6 se practican en «Problemas»), cada una con su explicación y su apartado:
  - Tema 6 · Rasterización (viewport, DDA, Bresenham, circunferencia, elipse, relleno, OpenGL, antialiasing)
  - Tema 7 · Culling y visibilidad (volúmenes envolventes, BVH, BSP, octrees, culling, z-buffer jerárquico, pintor, transparencias)
  - Tema 8 · Iluminación y sombreado (Phong, Blinn-Phong, atenuación, focos, Gouraud, Phong, baricéntricas, corrección de perspectiva)
  - Tema 9 · Texturas (pipeline, proyecciones, filtrado, mipmapping, SAT, anisotrópico, cubemaps, relieve, parallax)
  - Tema 10 · Raytracing (recursión, intersecciones, Snell, Fresnel y Schlick, sombras, mejoras, trazado distribuido)
- **Problemas del Tema 6** con corrección casilla a casilla: DDA, Bresenham para líneas, Bresenham para la circunferencia (1.ª y 2.ª diferencias) y viewport. Generador aleatorio y ejemplos de las diapositivas.
- Modos: simulacro con tiempo y penalización, práctica con corrección, todas las preguntas, por temas y por apartados, repaso de falladas, modo trampa y progreso.
- **Chuleta** por tema y la lista de lo que los resúmenes de Wuolah cuentan distinto que las diapositivas.

Fuentes de las preguntas: diapositivas de 2026 (`D`), cálculos (`EJ`, se guardan en el banco pero no salen en el test), trampas de los resúmenes de Wuolah (`W`) y preguntas de teoría del Daypo de prácticas (`DP`). Las opciones se barajan y la correcta no suele ser la más larga.

El progreso se guarda solo en el navegador (`localStorage`); se puede exportar e importar desde «Progreso».

## Estructura

```
index.html
css/app.css
js/banco-core.js      formato de las filas del banco
js/data/*.js          preguntas por tema (ras, cul, ilu, tex, ray) y chuleta
js/problemas.js       generador y corrección de problemas del Tema 6
js/app.js             la aplicación
```

Cada pregunta es una fila `[fuente, enunciado, opciones, índice correcta, explicación, dificultad 1-3, apartado]`.

Sin dependencias ni compilación: se sirve tal cual con GitHub Pages.
