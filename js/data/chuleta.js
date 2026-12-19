// Chuleta del Parcial 2 · Temas 6-10 (diapositivas de 2026). `texto` se muestra como fórmula.
B.resumen("RAS", [
  ["Rasterización", "Decide qué muestras de la cuadrícula cubre cada primitiva y genera sus fragmentos. Hace falta porque las primitivas son continuas y la pantalla es una matriz discreta. Un píxel es una región, no un punto."],
  ["Viewport", "De NDC ([−1, 1]) a ventana: `x = x0 + W/2·(x_ndc + 1)`, `y = y0 + H/2·(y_ndc + 1)`, `z = (máxZ − mínZ)/2·z_ndc + (máxZ + mínZ)/2`. Profundidad habitual [0, 1]: z_ndc = −1 → 0 y z_ndc = 1 → 1."],
  ["Línea ideal", "Parecer recta, terminar con precisión, ser uniforme, que grosor y brillo varíen lo menos posible con la orientación, y dibujarse rápido. Recta vertical: `x = c`."],
  ["DDA", "Ecuación explícita `y = mx + B`. `N = máx(|ΔX|, |ΔY|)`, `X_inc = ΔX/N`, `Y_inc = ΔY/N`. Se pinta `(round(x), round(y))` pero los acumuladores siguen siendo reales. El signo de los incrementos marca el sentido. Problema: acumula error en coma flotante."],
  ["Bresenham · idea", "Ecuación implícita `F = Ax + By + C` con `A = Δy`, `B = −Δx`. F = 0 sobre la recta, F > 0 hacia la normal (A, B). Con 0 ≤ m ≤ 1 se elige entre E (x+1, y) y NE (x+1, y+1) evaluando el punto medio `M = (x + 1, y + ½)`."],
  ["Bresenham · fórmulas", "`d0 = 2Δy − Δx`, `ΔE = 2Δy`, `ΔNE = 2(Δy − Δx)`. `d < 0` → E; `d ≥ 0` → NE (el empate va a NE por convenio). Se multiplica por 2 para quitar el ½ sin cambiar el signo. Solo sumas, restas y comparaciones enteras."],
  ["Bresenham · por qué A + B/2", "`d_i = F(x0 + 1, y0 + ½) = (Ax0 + By0 + C) + A + B/2`, y el paréntesis vale 0 porque (x0, y0) está sobre la recta."],
  ["Circunferencia", "8 octantes simétricos. Se empieza en `(0, R)` y se avanza en x hasta la diagonal (mientras `y > x`). Candidatos E (x+1, y) y SE (x+1, y−1); punto medio `(x + 1, y − ½)`. F > 0 fuera, F < 0 dentro."],
  ["Circunferencia · 1.ª diferencias", "`d0 = 5/4 − R`, en entero `1 − R` (con R entero da las mismas decisiones). E: `d += 2x + 3`. SE: `d += 2(x − y) + 5`, con x e y del píxel actual."],
  ["Circunferencia · 2.ª diferencias", "`ΔE0 = 3`, `ΔSE0 = 5 − 2R`. Tras E: ΔE += 2 y ΔSE += 2. Tras SE: ΔE += 2 y ΔSE += 4. Los incrementos ya no dependen de x ni de y."],
  ["Elipse", "Simetría en 4 partes. `F = b²x² + a²y² − a²b²`. Región 1: candidatos E y SE; región 2: S y SE, punto medio `(x + ½, y − 1)`. Cambio de región cuando la pendiente vale −1: `b²x = a²y` (gradiente `(2b²x, 2a²y)`). La región 2 acaba cuando y deja de ser ≥ 0."],
  ["Cónicas", "`B² − 4AC`: < 0 elipse (circunferencia si además A = C y B = 0), = 0 parábola, > 0 hipérbola."],
  ["Relleno vectorial", "Rectángulo: fila a fila entre extremos (en 1 bit/píxel, máscaras en los bytes de los extremos). Círculo: 4 líneas en vez de 8 puntos; elipse: 2 líneas en vez de 4. Con XOR no se puede pintar dos veces un píxel (se deshace)."],
  ["Regla de paridad", "Dentro si una semirrecta corta un número impar de aristas. Cada arista no horizontal cuenta en `y_min ≤ y < y_max`. Vértice de paso → 1 intersección; mínimo local → 2; máximo local → 0."],
  ["ET y AEL", "ET: un registro por arista no horizontal, agrupado por y_min, con [y_min, y_max), la x en y_min y `dx/dy`. En cada línea: insertar las de y_min = y, quitar las de y_max = y, ordenar por x, rellenar entre pares (x1, x2), (x3, x4)… y hacer `x += dx/dy`."],
  ["Relleno por semilla", "Inundación desde un píxel interior. Vecindad 4 (lado) u 8 (lado o esquina): pueden dar resultados distintos. Recursivo → desbordamiento de pila; iterativo con cola o pila. Por filas: se rellena el tramo [x_i, x_d] y se busca una semilla por tramo sin rellenar en las filas de arriba y abajo."],
  ["OpenGL", "Recorre el bounding box del triángulo y evalúa en el centro de cada píxel las 3 funciones de borde `E_ij(p) = (y_i − y_j)x + (x_j − x_i)y + (x_i·y_j − x_j·y_i)`; dentro si las tres tienen el mismo signo. Incremental: al avanzar en x cambia `y_i − y_j`."],
  ["Regla top-left", "Un centro de píxel sobre un borde compartido se asigna a un solo triángulo: bordes top (horizontal con el triángulo debajo) y left son interiores; bottom y right, exteriores."],
  ["Curvas en OpenGL", "Triangulación, SDF o sphere tracing. SDF de un círculo: `√(x² + y²) − r` (negativa dentro). Se envía un quad de 2 triángulos y el fragment shader decide; `fwidth` + `smoothstep` suavizan el borde con el alfa."],
  ["Aliasing", "Señales distintas indistinguibles por sus muestras. Nyquist: muestrear a más del doble de la frecuencia máxima, con la señal limitada en banda. Los bordes son discontinuidades: más muestras lo reducen pero no lo eliminan. Se ve como dientes de sierra, moiré, parpadeo."],
  ["Filtros de reconstrucción", "Caja (vecino más cercano, el más usado, escalonado), carpa (lineal, continua) y sinc `sen(πx)/(πx)` (ideal, pero soporte infinito)."],
  ["SSAA, acumulación y MSAA", "`p = Σ w_i·C_i` con `Σ w_i = 1`. SSAA: cobertura, profundidad y sombreado por muestra (caro). Buffer de acumulación: varias imágenes con la proyección desplazada, en un buffer con más bits. MSAA: varias muestras de cobertura y profundidad, sombreado una vez por triángulo y píxel, y promedio."],
  ["Patrones de muestreo", "1 muestra, 1×2, 2×1, Quincunx, malla 2×2, 2×2 RGSS, damas 4×4, 8 torres, malla 4×4, damas y malla 8×8."]
]);

B.resumen("CUL", [
  ["Culling", "Descarta lo que no contribuye a la imagen para ahorrar trabajo. Conservador: solo descarta si puede garantizarlo; lo que queda es potencialmente visible. La visibilidad final se resuelve por píxel o muestra."],
  ["Volumen envolvente", "Forma sencilla que contiene uno o varios objetos. Compromiso entre ajuste, coste de construcción y coste de las pruebas. Si el volumen se descarta, su contenido también; si pasa la prueba, puede hacer falta mirar la geometría."],
  ["Esfera", "Centro y radio. No intersecan si `‖c1 − c2‖² > (r1 + r2)²` (el contacto cuenta como intersección). Invariante a rotaciones; mala para objetos alargados."],
  ["AABB", "Centro y semiextensiones. No intersecan si en algún eje `|c1j − c2j| > r1j + r2j`. Hay que recalcularla al rotar."],
  ["OBB", "Centro, 3 ejes ortonormales y 3 semiextensiones. Ejes por PCA: autovectores de la covarianza de los vértices; límites proyectando los vértices en cada eje. Test de ejes separadores: 15 ejes (3 + 3 + 9 productos vectoriales); no intersecan si `|T·L| > p_A + p_B`."],
  ["k-DOP", "Volumen convexo de planos con normales de un conjunto fijo; se guardan k/2 intervalos min-max. Solo se comparan si comparten direcciones. 8-DOP en 2D: 4 normales. Más direcciones: mejor ajuste, más coste. OBB y k-DOP se ajustan mejor; esfera y AABB son más rápidas."],
  ["BVH", "Árbol de volúmenes envolventes: todos los nodos (también las hojas) tienen volumen. Si el rayo falla un nodo, se descarta su subárbol; buscando la más cercana, se descarta si se entra después del impacto ya hallado."],
  ["BSP y árbol KD", "BSP: partición binaria del espacio con planos. KD: planos alineados con los ejes; una primitiva que cruza el plano se referencia en los dos hijos; orden aproximado de delante hacia atrás empezando por el lado del observador."],
  ["BSP de polígonos", "El polígono que cruza el plano se divide; los coplanares se guardan en el nodo. Da un orden estricto de atrás hacia delante por oclusión: subárbol lejano, coplanares, subárbol cercano. Útil para geometría estática."],
  ["Octree", "Cada nodo se divide en 8 cubos iguales cortando por el centro en los 3 ejes. Parada: profundidad máxima o como mucho N primitivas por nodo."],
  ["Grafo de escena", "DAG que además guarda texturas, transformaciones, materiales, luces, niveles de detalle… Varios padres pueden apuntar al mismo hijo para instanciar sin replicar geometría."],
  ["Back-face culling", "Para objetos cerrados. OpenGL decide por el orden de los vértices en ventana (por defecto CCW es frontal). Se descarta si `N · (P − V0) ≥ 0`. En ortográfica según z basta el signo de N_z."],
  ["View frustum culling", "Se descarta el objeto si su volumen está totalmente fuera; si interseca, se envía. En jerarquía: nodo totalmente dentro → no se prueban sus descendientes."],
  ["Portal culling", "Interiores: celdas (habitaciones) conectadas por portales (puertas, ventanas) en un grafo de adyacencia; cada portal acota el frustum hacia la celda siguiente."],
  ["Detail culling", "Sacrifica calidad: descarta objetos cuyo volumen proyectado ocupa menos píxeles que un umbral. Sobre todo en movimiento, pero también se puede usar con la cámara estática. Triángulos diminutos: pueden caer entre muestras."],
  ["Culling de oclusión", "Descarta lo que está detrás de objetos opacos; rinde más si se dibuja de delante hacia atrás. Basado en celda: invisible desde toda la celda y válido varios fotogramas. El más común es el de espacio de imagen. G (objetos), OR (representación de la oclusión), P (oclusores potenciales)."],
  ["Z-buffer jerárquico", "Escena en un octree; z-pirámide: niveles de menor resolución donde cada celda guarda el z más lejano de su 2 × 2. Una caja está ocluida si su z más cercano está más lejos que la celda. Al cambiar el z-buffer se propagan los máximos hacia arriba hasta que un valor no cambia."],
  ["Z-buffer", "Espacio de imagen. Arrays de intensidad y profundidad, iniciados al fondo y al valor lejano. Si z < depth(x, y), se actualizan los dos. Incremental: `z(x+1, y) = z − A/C`; bajando por una arista de pendiente m, `z' = z − (A/m + B)/C`."],
  ["Scan-line", "Espacio de imagen; aprovecha la coherencia por líneas e intervalos. Sin polígonos → fondo; uno → su color; varios → profundidades. Si dos superficies se cruzan, se subdivide el intervalo."],
  ["Pintor", "De atrás hacia delante. Fácil: no se solapan en x e y de pantalla, o uno está detrás de todos. Difícil: solapes cíclicos o polígonos incrustados → dividir o usar otro método."],
  ["Raycasting", "Rayo por píxel: se ve la intersección válida más cercana. Para escenas con mucho solapamiento; se acelera con kd-tree u octree."],
  ["Transparencias", "RGBA: A = 1 opaco, A = 0 transparente. `color = src·srcAlpha + dst·(1 − srcAlpha)`, no conmutativo. Orden: opacos primero (depth test y escritura en z-buffer, sin blending); luego transparentes de lejos a cerca con depth test pero sin escribir en el z-buffer."]
]);

B.resumen("ILU", [
  ["Modelo de iluminación", "Calcula la intensidad y el color que un punto refleja hacia el observador, a partir de las luces, el material, la normal y el observador. Phong: empírico, local y barato."],
  ["Fuentes de luz", "Por extensión: puntual (un punto) o distribuida (superficie o volumen finito: fluorescente, panel, ventana). Por emisión: omnidireccional, focalizada (cono) o direccional (rayos paralelos, el Sol)."],
  ["Phong", "`I = Ia·ka + Il·[kd·max(0, L·N) + ke·max(0, R·V)^n]`. Combinación lineal, por canal RGB si se quiere. La ambiental aproxima la luz indirecta que Phong no calcula."],
  ["Difusa", "Ley de Lambert: `Il·kd·max(0, L·N)`. Se refleja en todas direcciones, no depende del observador. Máxima con L = N; nula con la luz detrás."],
  ["Especular", "`Il·ke·max(0, R·V)^n` con `R = 2N(N·L) − L`. Depende del observador. n = 1 mate, n → ∞ espejo; n grande → brillo pequeño y concentrado. Máxima con Ω = 0."],
  ["Fresnel", "La reflectancia especular crece en incidencias rasantes. Schlick: `F(θ) ≈ F0 + (1 − F0)(1 − cos θ)^5`."],
  ["Blinn-Phong", "`H = (L + V)/‖L + V‖` y se usa `max(0, N·H)^n`. H es casi constante con luces y observador lejanos: no hace falta R."],
  ["Atenuación", "Física `1/d²`; empírica `f(d) = 1/(a0 + a1·d + a2·d²)`. Multiplica la difusa y la especular, no la ambiental. Con varias luces la ambiental se suma una sola vez."],
  ["Focos", "`I_w = Il·max(0, −L_pred·L)^s` sustituye a Il; s alto → luz más concentrada. En apuntes antiguos y en el Daypo se llama método de Warn."],
  ["Sombreado", "Decide cómo se colorea el interior de cada polígono. Coste creciente: constante (sin iluminación), plano (un Phong por polígono), Gouraud (por vértice e interpolando intensidades), Phong (interpola normales, normaliza y evalúa por fragmento)."],
  ["Plano", "Correcto si normal y material son constantes y luces y observador están lejos. Marca las aristas: bien para poliedros, mal para curvas."],
  ["Gouraud", "Normal del vértice = media normalizada de las caras vecinas. Rápido y suave; problemas: bandas de Mach (efecto perceptivo) y brillos que caen dentro del polígono se pierden. `I_c = (x_b − x_c)/(x_b − x_a)·I_a + (x_c − x_a)/(x_b − x_a)·I_b`."],
  ["Phong (sombreado)", "Superficies suaves sin más polígonos y buenos brillos, pero mucho más caro. No confundir con el modelo de Phong. Daypo: sombreado rápido de Phong = Phong en los extremos y Gouraud en los intermedios; H-test positivo → Phong."],
  ["Baricéntricas", "`P = λ0·A + λ1·B + λ2·C`, `Σλ = 1`. `λ0 = Área(PBC)/Área(ABC)` (subtriángulo opuesto); λ = 0 sobre la arista opuesta, λ = 1 en el vértice; centroide (⅓, ⅓, ⅓). Con bordes: `λ0 = E12(P)/E12(V0)`. Área = ½‖(B − A) × (C − A)‖."],
  ["Corrección de perspectiva", "La perspectiva conserva líneas pero no distancias: lo que varía lineal en pantalla es `A/w` y `1/w`. `A_p = (Σ α_i·A_i/w_i)/(Σ α_i/w_i)`, con `w_c = −z_v`. Sin corregir: texturas deformadas (estilo PS1)."]
]);

B.resumen("TEX", [
  ["Texturizado", "Cambia la apariencia de una superficie con imágenes, funciones u otros datos, sin añadir polígonos; modifica los valores de la ecuación de sombreado. Un texel es un píxel de la textura."],
  ["Pipeline", "Posición (modelo o mundo) → función de proyección (3D → (u, v)) → función de correspondencia ((u, v) → espacio de textura) → obtención del valor → (transformación del valor, p. ej. [0, 1] → [−1, 1])."],
  ["Proyecciones", "Esférica (`u = θ/2π`, `v = φ/π`), cilíndrica (v a lo largo del eje), plana (calcomanías, paredes), de caja (6 planares) y UV manual (desenvolver para reducir distorsión). En tiempo real se hace al modelar y se guarda en los vértices."],
  ["Envoltura", "Repeat (mosaico), mirror (espejada), clamp to edge (repite el borde), clamp to border (color de borde). Repetir se nota: mezclar con otra textura o con shaders."],
  ["Magnificación", "Varios píxeles por texel (objeto cerca). Vecino más cercano: barato y pixelado. Bilineal: 4 texels, con (u', v') = parte fraccionaria tras restar 0,5; difumina → texturas de detalle. Bicúbica: no suele ser nativa."],
  ["Minificación", "Un píxel cubre muchos texels (lejos). Bilineal falla con más de 4 texels por píxel. Técnicas: vecino más cercano, mipmapping, imágenes integrales y filtrado anisotrópico."],
  ["Mipmapping", "Cada nivel es un cuarto del anterior (mitad de ancho y de alto); nivel 0 = original; 256 × 256 → 9 niveles. `d = log2(p)`. Trilineal: bilineal en los 2 niveles más cercanos a d e interpolación entre ellos. Problema: borroso en superficies vistas en ángulo."],
  ["Imagen integral (SAT)", "Cada posición guarda la suma del rectángulo hasta (0, 0); necesita más bits. `s(x, y) = I + s(x−1, y) + s(x, y−1) − s(x−1, y−1)`. Suma de un bloque: `s(d) + s(a) − s(b) − s(c)`. Bien en horizontal y vertical, borrosa en diagonal."],
  ["Filtrado anisotrópico", "Reutiliza el hardware del mipmapping. d sale del lado corto del cuadrilátero proyectado; el largo es la línea de anisotropía, con más muestras cuanto mayor es la ratio (2 muestras hasta 2:1…). La línea puede ir en cualquier dirección."],
  ["Mapa de cubo", "6 texturas; se accede con un vector 3D desde el centro: la componente de mayor valor absoluto elige la cara y las otras dos, divididas por ella, dan (u, v) con `(c/|m| + 1)/2`. Para el mapeado del entorno."],
  ["Otras", "Procedurales: se calculan (ruido), poca memoria y resolución ilimitada. Animación: desplazar v en cada fotograma (cascada). Materiales: albedo (color), rugosidad (imperfección ante la especular), altura; una textura puede decidir qué shader usa cada zona. Parámetros no lineales (rugosidad, bump) requieren filtrado especial."],
  ["Alfa", "Calcomanía con α = 0 y clamp con borde transparente. Árbol con planos cruzados: funciona desde más ángulos, no desde todos. Test de alfa: descarta fragmentos invisibles y no ensucia el z-buffer."],
  ["Relieve", "Bump mapping cambia la normal usada en la iluminación, no la geometría. Espacio tangente: t (eje u), b (eje v), n. Blinn: offset map (b_u, b_v) o heightfield (blanco = alto; pendientes por diferencias entre columnas y filas)."],
  ["Mapa de normales", "RGB = (t, b, n) en [0, 1] → [−1, 1]; plano = (128, 128, 255). Matemáticamente igual que Blinn; cambia el formato y el shader."],
  ["Parallax", "Desplaza el texel con la altura y el vector de vista: `p + h·v_xy/v_z`, limitado a `p + h·v_xy` para vistas rasantes. Sin oclusión ni sombras. POM: ray marching hasta cortar el heightfield. Sphere tracing: avanzar la distancia a la escena más cercana."]
]);

B.resumen("RAY", [
  ["Raytracing", "Iluminación global: luz directa, reflejada y refractada. Incluye ocultación implícita (gana la primera intersección) y sombras. Un rayo por píxel desde el observador; es recursivo y fácil de paralelizar."],
  ["Color de un punto", "Local (Phong) + reflexiva + refractiva: `L = L_local + k_r·L_reflejo + k_t·L_refracción`, o con Fresnel `F(θ)·L_reflejo + (1 − F(θ))·L_refracción`."],
  ["Recursión", "Caso recursivo: rayo reflejado y refractado (y rayos de sombra a las luces). Casos base: el rayo no choca con nada o su aporte es despreciable. El árbol de recursiones muestra los rayos que genera cada intersección."],
  ["Fresnel y Schlick", "Rasante → más reflexión; perpendicular → más refracción. `R0 = ((n1 − n2)/(n1 + n2))²` (aire-vidrio 0,04). `F(θ) ≈ R0 + (1 − R0)(1 − cos θ)^5`: 60° → 0,07; 85° → 0,65."],
  ["Intersecciones", "Es lo más repetido: debe ser rapidísimo. Esfera y cuádricas: sustituir el rayo paramétrico en la ecuación (2.º grado, se queda el menor t positivo). Poliedro convexo: entra por la más lejana de las frontales y sale por la más cercana de las traseras; si entrada > salida, no lo cruza. Bicúbicas: divisiones sucesivas."],
  ["Reflexión", "Mismo ángulo respecto a la normal. La diapositiva escribe `R = I + 2N(N·I)`; con I hacia la superficie lo correcto es `R = I − 2N(N·I)`."],
  ["Refracción", "`n = c/v`. Snell: `n1·sen θ1 = n2·sen θ2`; al entrar en un medio más denso se acerca a la normal (aire → vidrio a 45°: 28,1°). Ángulo crítico (de más a menos denso): `θc = arcsen(n2/n1)`, vidrio → aire 41,8°; por encima, reflexión total interna."],
  ["Sombras", "Desde el punto se lanza un rayo a cada luz: si choca con un opaco, sombra; si es translúcido, se atenúa. El buffer de luz guarda, por luz y dirección, los polígonos y su distancia para acelerar las sombras."],
  ["Mejoras", "Control adaptativo de la profundidad: corta la recursión si el aporte no supera un umbral (atenúan k_r o F, k_t o 1 − F, la distancia y la absorción `T(d) = e^(−σ_a·d)`). Volúmenes de frontera: intersección sencilla y poco vacío, en jerarquía."],
  ["Coherencia", "De rayo: agrupar rayos de origen y dirección parecidos (paraxiales, conos) que tocan lo mismo. Espacial: los objetos son continuos; se divide el espacio con octrees o BSP y solo se prueban las regiones que cruza el rayo."],
  ["Aliasing", "Viene de muestrear equiespaciado con un rayo por píxel. Más muestras regulares solo mejoran el aspecto: hace falta muestreo estocástico."],
  ["Trazado distribuido", "16 rayos por píxel repartidos con Poisson con distancia mínima o agitación (jittering). Reflexiones y refracciones difuminadas (agitar la reflexión), sombras suaves (muestrear el haz de luz), profundidad de campo (lente y plano focal) y motion blur (muestrear el tiempo)."],
  ["Conclusiones", "Gran realismo, recursivo, iluminación global. Limitaciones: alto coste y dificultad para mezclar iluminación global y local. «1984», de Pixar, la primera imagen que pasó por real."]
]);

B.resumen("TRAMPAS", [
  ["Circunferencia", "Wuolah: `d = 3 − 2r`, `4x + 6`, `4(x − y) + 10`. Diapositivas: `d0 = 1 − R`, `2x + 3`, `2(x − y) + 5`. Mismos píxeles, otros números: usa los de las diapositivas."],
  ["Línea de Bresenham", "Wuolah usa una variante con `err = dx/2` que va restando dy. Diapositivas: `d0 = 2Δy − Δx`, `ΔE = 2Δy`, `ΔNE = 2(Δy − Δx)`."],
  ["FSAA y filtro de seno", "Wuolah dice FSAA; las diapositivas, SSAA. Y no es un «filtro de seno»: es el filtro sinc, `sen(πx)/(πx)`."],
  ["Detail culling", "Wuolah: se desactiva con la cámara quieta. Diapositivas: se usa sobre todo en movimiento, pero también con la cámara estática."],
  ["Octree", "Wuolah: parar con «generalmente 1» primitiva. Diapositivas: profundidad máxima o un máximo de N primitivas."],
  ["Fuentes distribuidas", "Wuolah: «la luz tiene dirección». Diapositivas: superficie o volumen emisor finito; la de rayos paralelos es la direccional."],
  ["Atenuación", "Wuolah: solo la difusa. Diapositivas: la difusa y la especular; la ambiental nunca."],
  ["Warn, H-test, sombreado rápido", "Solo en Wuolah y en el Daypo (apuntes antiguos). Warn = foco con `max(0, −L_pred·L)^s`; H-test positivo → Phong; sombreado rápido = Phong en los extremos y Gouraud en medio."],
  ["Coherencia de rayo", "Wuolah: «caché de la información del objeto». Diapositivas: agrupar rayos similares (paraxiales, conos). Dividir el espacio es la coherencia espacial."],
  ["Trazado distribuido", "Wuolah: «Montecarlo». Diapositivas: Poisson con distancia mínima o agitación, 16 rayos por píxel."],
  ["Reflexión en el Tema 10", "La diapositiva pone `R = I + 2N(N·I)`; con I hacia la superficie la que funciona es `I − 2N(N·I)`. Si preguntan por la fórmula de la diapositiva, es la del +."]
]);
