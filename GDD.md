# 🎮 Game Design Document (GDD)
## **Street Fighter II: Ecuador Edition — *El Gran Apagón***

> **Documento Maestro de Producción ("Biblia del Juego")**  
> **Versión:** 1.0 (Prototipo Funcional Jugable — MVP)  
> **Fecha:** Noviembre 2026  
> **Repositorio:** [`2026B-sof-jueg-gr1/gregory-zambrano-jueg-gr1`](https://github.com/2026B-sof-jueg-gr1/gregory-zambrano-jueg-gr1)  
> **Versión Jugable (GitHub Pages):** [`street-fighter2/`](https://2026b-sof-jueg-gr1.github.io/gregory-zambrano-jueg-gr1/street-fighter2/)

---

## 1. Portada y Ficha Técnica (High Concept)

| Campo | Especificación |
| :--- | :--- |
| **Título del Proyecto** | **Street Fighter II: Ecuador Edition — *El Gran Apagón*** |
| **Autor e Integrante** | **Gregory Jhair Zambrano Paucar** — *Game Design, Programación Phaser 3, Audio Web Audio API, Integración de Arte 16-bits y DevOps (CI/CD)* |
| **Asignatura** | Juegos Interactivos (GR1) — Escuela Politécnica Nacional (EPN) |
| **Género** | Lucha Arcade 2D (*2D Fighting Game*) con Modo Campaña Narrativa y Modo Versus Local |
| **Plataforma Objetivo** | Web HTML5 (Navegadores de escritorio modernos vía **GitHub Pages** e **Itch.io**) |
| **Público Objetivo** | Jugadores de **10 años en adelante** (*E10+ / PEGI 7*): fanáticos de los arcades clásicos de lucha (16-bits), estudiantes y público general interesado en historia, geografía y conciencia cívica ecuatoriana |
| **Estilo Visual** | *Pixel Art* 16-bits inspirado en la placa arcade Capcom CPS-1 (*Street Fighter II*), combinado con estética de cabina CRT retro |
| **Motor Tecnológico** | **Phaser 3.80.1** (Arcade Physics) + **JavaScript Nativo Modular** + **Web Audio API** |

### 🎯 Elevator Pitch
> ***Street Fighter II: Ecuador Edition*** es un juego de lucha arcade en 2D con modo historia y versus local donde ocho próceres, guerreros ancestrales y pioneros ecuatorianos despiertan ante el **Gran Apagón Nacional** para investigar quién mantiene al país en tinieblas, dominando sus poderes históricos sobre un mapa táctico del Ecuador hasta enfrentar a un político actual que cambia según las decisiones del jugador.

---

## 2. Pilares de Diseño y Experiencia (Enfoque MDA)

### 🏛️ Los 3 Pilares de Diseño (Reglas Innegociables)

1. **Combate Táctico Ágil con Libertad Vertical:**  
   Peleas rápidas y responsivas en arena cerrada (`800x600`) con gravedad arcade (`500 px/s²`), golpes cuerpo a cuerpo, proyectiles especiales característicos y la capacidad de **saltar por encima del oponente** (*cross-up* estilo *Mortal Kombat*) para invertir posiciones y romper el acorralamiento en las esquinas.
2. **Resonancia Histórico-Geográfica en Cada Mecánica:**  
   Ningún elemento educativo es texto pasivo de relleno. Cada luchador se selecciona sobre un **mapa real del Ecuador** que ilumina su provincia y región natal; sus poderes especiales materializan su legado histórico (*Corte Montonero*, *Ira del Sol Inti*, *Centella Cívica*); y su campaña conecta las luchas de su época con una crítica social directa al Ecuador actual.
3. **Acceso Web Instantáneo (Zero-Friction Arcade):**  
   El juego debe cargar y ejecutarse directamente en cualquier navegador moderno sin empaquetadores, instalaciones ni descargas de audio externas (síntesis procedural 8-bits/16-bits en tiempo real y pantalla *Splash + Skeletons* desde el milisegundo cero).

### 🧠 Enfoque MDA (Mechanics → Dynamics → Aesthetics)

| Capa MDA | Aplicación en el Juego |
| :--- | :--- |
| **Mechanics (Mecánicas)** | Movimiento horizontal, salto parabólico con *cross-up* sobre el rival, ataque cuerpo a cuerpo, proyectil especial con *cooldown*, toma de decisiones ético-políticas en campaña y colisiones Arcade. |
| **Dynamics (Dinámicas)** | En **Versus 2P**, se genera lectura del rival (*footsies*), intercambio de proyectiles y evasiones aéreas saltando sobre el oponente. En **Campaña 1P**, el jugador aprende controles en el tutorial histórico, reflexiona ante el apagón y moldea la identidad del jefe final con sus decisiones. |
| **Aesthetics (Estética / Emoción)** | **Competitividad y Dominio** (al conectar un K.O. o ganar un *Perfect*), **Nostalgia Arcade** (Himno Nacional en 8-bits y estética SF2) y **Conciencia Cívica** (indignación crítica frente a la corrupción y el "nuevo esclavismo"). |

---

## 3. Core Loop (Bucle Principal) y Mecánicas

### 🔄 Diagrama del Core Loop

El juego opera con dos bucles acoplados: el **Bucle de Combate (segundo a segundo)** y el **Bucle de Campaña / Sesión (minuto a minuto)**.

```mermaid
flowchart LR
    A["1. Elegir Modo y Héroe\n(Mapa de Ecuador + Himno 8-bits)"] --> B["2. Aprender / Decidir\n(Tutorial o Decisión Política)"]
    B --> C["3. Combatir en Arena\n(Mover, Saltar sobre rival, Golpear, Poder)"]
    C --> D{"¿K.O. o Tiempo 0?"}
    D -- "Victoria 1P" --> E["4. Frase Histórica y Avance\n(Revela ruta al Jefe Final)"]
    E --> B
    D -- "Derrota / Revancha" --> C
```

### ⚙️ Tabla de Mecánicas Principales

| Mecánica | Input (P1 / P2) | Descripción y Regla Exacta | Feedback al Jugador |
| :--- | :--- | :--- | :--- |
| **Movimiento Horizontal** | <kbd>A</kbd>/<kbd>D</kbd> (P1) <br> <kbd>←</kbd>/<kbd>→</kbd> (P2) | Desplaza al luchador a `265 px/s` dentro de los límites de la arena (`800x600`). En reposo, ambos luchadores se orientan automáticamente hacia el rival. | Animación `idle` (frames 0 y 1 a `3 FPS`) y volteo horizontal (`flipX`) instantáneo. |
| **Salto y Cross-Up (MK)** | <kbd>W</kbd> (P1) <br> <kbd>↑</kbd> (P2) | Impulso vertical de `-460 px/s` bajo gravedad `500 px/s²` cuando toca el suelo. La colisión sólida entre jugadores solo aplica si `|j1.y - j2.y| < 55`, permitiendo **saltar por encima del rival** y cambiar de lado. | Frame de salto (frame 3) + sonido ascendente sinusoidal (`RetroAudio.jump()`) + giro automático al aterrizar detrás del rival. |
| **Ataque Cuerpo a Cuerpo** | <kbd>Espacio</kbd>/<kbd>F</kbd> (P1) <br> <kbd>Enter</kbd>/<kbd>L</kbd> (P2) | Golpe rápido con bloqueo de `280 ms`. Si la distancia al rival es `< 150 px` y `|Δy| < 85 px`, inflige **9 puntos de daño** y empuja al defensor (`220 px/s`). | Frame de ataque (frame 2) + chispa amarilla expandible + tinte rojo de impacto + sonido `sawtooth`/`square`. |
| **Poder Especial (Proyectil)** | <kbd>J</kbd> (P1) <br> <kbd>P</kbd> (P2) | Dispara el proyectil único del personaje (`470–590 px/s`) sin gravedad. Inflige **15 a 20 de daño** y empuje (`310 px/s`). Tiene un *cooldown* de **2.1 segundos**. | Anuncio arcade del nombre del poder + estela de partículas + vibración de cámara (*screen shake*) y SFX único por personaje. |
| **Decisiones Morales (Campaña)** | <kbd>1</kbd>, <kbd>2</kbd>, <kbd>3</kbd> o Clic | En *El Gran Apagón*, el jugador elige entre 3 posturas cívicas ante la crisis. Cada elección suma puntos a la ruta del jefe (`tecnocrata`, `demagogo` u `oligarca`). | Cambio de diálogo crítico y determinación dinámica de la identidad y ataques del Político Final. |
| **Control de Audio** | <kbd>M</kbd> o Botón HUD | Activa o silencia en tiempo real la música 8-bits/16-bits y efectos sin reiniciar la escena. | Cambio visual del botón (`🔊 BGM: ON [M]` ↔ `🔇 BGM: OFF [M]`). |

### 🏆 Condiciones de Victoria, Derrota y Empate

* **Victoria por K.O.:** Ocurre cuando la barra de salud del oponente (`100 HP` iniciales) llega a `0`. El ganador ejecuta un salto triunfal con aura dorada (`0xfff066`) y suena la fanfarria de 4 notas (`RetroAudio.victory()`).
* **Derrota:** El luchador derrotado es lanzado hacia atrás con rotación de caída (`±75°`), tinte grisáceo (`0x64748b`) y aparece su **retrato golpeado (*beaten face*)** en la pantalla de resultados.
* **Fin por Tiempo (`99s`):** Si el cronómetro llega a `00`, gana automáticamente el contendiente con mayor salud restante (`p1Health >= p2Health`).
* **Flujo Post-Combate:**
  * En **Modo Versus 2P:** <kbd>R</kbd> reinicia revancha inmediata; <kbd>Espacio</kbd>/<kbd>Enter</kbd> vuelve a `SelectScene`.
  * En **Modo Campaña:** Si gana el jugador, avanza al siguiente acto de `CampaignScene` hasta derrotar al Jefe Final; si pierde, reintenta el combate con <kbd>Espacio</kbd> o <kbd>R</kbd>.

---

## 4. Narrativa, Mundo y Personajes

### 📜 Premisa y Contexto
Un apagón nacional interminable ha sumido al Ecuador en tinieblas, paralizando ciudades y apagando la memoria colectiva bajo una pregunta urgente: ***"¿Quién es el culpable de que el país esté en tinieblas?"***. Antes de resolver el misterio en el presente, el jugador encarna a uno de ocho personajes históricos en su propia época, domina sus controles mediante un entrenamiento interactivo y libra un combate histórico hasta que la fractura electromagnética del apagón los arrastra al siglo XXI.

Al despertar en el Ecuador actual, los próceres comprueban con indignación que el país no ha superado sus estructuras de injusticia (*"solo se cambió de esclavismo"*). A través de una crítica social directa y decisiones éticas, el jugador desenmascara al **Político Actual** responsable de lucrar con la oscuridad, cuya identidad final muta según la postura que adoptó el jugador.

### 🥊 Personajes Jugables (Los 8 Guardianes Históricos)

| Personaje | Época y Origen | Rol y Crítica al Presente | Poder Especial (`[J]` / `[P]`) |
| :--- | :--- | :--- | :--- |
| **Eloy Alfaro** | Revolución Liberal (1895) • Montecristi, Manabí | Conecta Costa y Sierra; denuncia la división y sabotaje del Estado laico. | **Corte Montonero:** Tajo creciente azul (`540 px/s`, `16 daño`). |
| **Manuela Sáenz** | Independencia (1822) • Quito, Pichincha | Libertadora insurgente; cuestiona que solo se cambió de amos. | **Fuego Insurgente:** Esfera ígnea (`510 px/s`, `16 daño`). |
| **Rumiñahui** | Resistencia Inca (1534) • Píllaro, Tungurahua | Guerrero andino; denuncia el saqueo continuo de la tierra. | **Furia del Cotopaxi:** Magma rodante (`470 px/s`, `18 daño`). |
| **Eugenio Espejo** | Ilustración (1792) • Quito, Pichincha | Científico y periodista; combate la censura y el apagón educativo. | **Rayo Ilustrado:** Plasma verde veloz (`590 px/s`, `15 daño`). |
| **Atahualpa** | Tahuantinsuyo (1532) • Caranqui, Imbabura | Soberano solar; exige soberanía energética en la tierra del Sol. | **Ira del Sol (Inti):** Disco de 8 rayos (`530 px/s`, `18 daño`). |
| **Tránsito Amaguaña** | Lucha Indígena (1944) • Cayambe, Pichincha | Líder obrera/campesina; denuncia que el trabajador sigue pagando la crisis. | **Fuerza Telúrica:** Onda sísmica rosa (`480 px/s`, `17 daño`). |
| **Abdón Calderón** | Batalla del Pichincha (1822) • Cuenca, Azuay | Héroe joven; reclama que la corrupción apague el futuro juvenil. | **Carga del Pichincha:** Sable celeste (`570 px/s`, `15 daño`). |
| **Matilde Hidalgo** | Voto Femenino (1924) • Loja, Loja | Pionera científica y cívica; defiende el mérito frente al privilegio. | **Centella Cívica:** Estrella de justicia (`550 px/s`, `16 daño`). |

### 🎭 Enemigos e Inteligencia Artificial (IA) y Jefe Final Dinámico

* **Patrón de Comportamiento de la IA (`FightScene.actualizarIA`):**  
  * **Acercamiento / Espaciado:** Si la distancia es `> 125 px`, avanza hacia el jugador (`185 px/s`); si está muy cerca (`< 70 px`), retrocede tácticamente (`110 px/s`).
  * **Ofensiva:** A corta distancia (`<= 135 px`) lanza golpes cuerpo a cuerpo (`45%` de agresividad en rivales normales; **`65%` en el Jefe Final**). A larga distancia (`> 190 px`), dispara su proyectil especial cuando está recargado.
  * **Evasión Vertical:** Posee probabilidad de salto (`-460 px/s`) para evadir proyectiles o cruzar al jugador.

* **Los 3 Arquetipos del Político Actual (Jefe Final Camaleónico):**
  1. **Ministro Privatizador (*Tecnócrata*):** Se activa si el jugador denuncia contratos opacos y exige soberanía científica. Dispara hojas de contrato con sello rojo (`contracts`, `18 daño`).
  2. **Caudillo Demagogo (*Populista*):** Se activa si el jugador enfrenta la manipulación mediática y la demagogia. Dispara ondas de propaganda sonora (`propaganda`, `19 daño`).
  3. **Oligarca de las Sombras (*Élite Oculta*):** Se activa si el jugador pacta o duda ante las presiones del sistema. **Oscurece el escenario (`tint 0x475569`)** simulando el apagón y dispara esferas de oscuridad (`blackout`, `20 daño`).

---

## 5. Diseño de Niveles y Progresión

### 🗺️ Estructura de Escenas y Curva de Dificultad

```mermaid
flowchart TD
    T["TitleScene\nMenú Principal + Himno 8-bits"] -->|"Modo Campaña (1P)"| S1["SelectScene (1P)\nMapa de Ecuador + 8 Héroes"]
    T -->|"Modo Versus (2P)"| S2["SelectScene (2P)\nSelección Dual 1P vs 2P"]
    S1 --> C0["CampaignScene: Acto I\nTutorial Interactivo + Contexto Histórico"]
    C0 --> F0["FightScene: Pelea Histórica 1\n(IA Agresividad 45%)"]
    F0 --> C1["CampaignScene: El Apagón\nCrítica Social + Decisión Política 1"]
    C1 --> F1["FightScene: Pelea Presente 2\n(IA Agresividad 45%)"]
    F1 --> C2["CampaignScene: Acto II\nDecisión Política 2 → Define Jefe Final"]
    C2 --> F2["FightScene: Jefe Final Político\n(IA Agresividad 65% + Arena Oscura si Oligarca)"]
    F2 --> C3["CampaignScene: Final\nEcuador Reencendido"]
    S2 --> FV["FightScene: Versus Local\n(1P vs 2P)"]
```

* **Progresión de Dificultad:**
  1. **Nivel / Acto I (Tutorial + Pelea Histórica 1):** Enseña los 4 comandos principales en pantalla antes del primer duelo. Rival histórico con IA estándar (`45%` agresividad) en **Plaza Grande** o **Ingapirca**.
  2. **Nivel / Acto II (El Apagón + Pelea 2):** Introduce la mecánica narrativa de decisiones éticas con consecuencias y un segundo rival con distinto arquetipo de proyectil.
  3. **Nivel / Acto III (Jefe Final Dinámico):** Incrementa la agresividad de la IA a `65%`, proyectiles de mayor daño (`18–20 HP`) y modificación ambiental del escenario (apagón visual en ruta Oligarca).

### 📐 Boceto Conceptual de la Arena de Combate (`FightScene` — `800 x 600 px`)

```text
+--------------------------------------------------------------------------------+
| [P1 NOMBRE]      [100% ████████████]  99  [████████████ 100%]   [P2 / CPU]    |
| Origen (Región)  [J] PODER: ...               [P] PODER: ...    [🔊 BGM: ON]  |
+--------------------------------------------------------------------------------+
|                                                                                |
|                     ╭─── Salto Cross-Up (vy = -460) ───╮                       |
|                     │    Pasa SOBRE el rival si        │                       |
|                     │    |j1.y - j2.y| >= 55 px        ▼                       |
|       [ P1 ]        │                             [ P2 / BOSS ]                |
|     (x = 200)   ────┼───►  ⚡ Proyectil ────►       (x = 600)                  |
|      85x175 px      │     (sin gravedad)             85x175 px                 |
|                     │                                                          |
|═════════════════════╧══════════════════════════════════════════════════════════|
|                Piso / Límites del Mundo (y = 600, gravedad = 500)              |
|            [W/↑] Salta POR ENCIMA del rival   |   [ESC] Salir                  |
+--------------------------------------------------------------------------------+
```

---

## 6. Dirección de Arte, Audio y UI/UX

### 🎨 Dirección de Arte y Paleta de Colores

* **Estilo Visual:** *Pixel Art* 16-bits con bordes nítidos (`Image.Resampling.NEAREST`), procesado con limpieza de fondo por inundación BFS (*Border Flood-Fill*) para lograr spritesheets de `1000x250 px` (`4` fotogramas de `250x250`: Reposo 1, Reposo 2, Ataque, Salto) totalmente opacos y alineados al suelo (`y = 238`).
* **Paleta Oficial (5 Colores Nucleares):**
  * **Azul Abismo Arcade:** `#050816` / `#000d2b` (Fondos CRT, océano del mapa y contraste).
  * **Dorado Patrio:** `#fbbf24` (Títulos, marcos, contorno del Ecuador y barras de poder).
  * **Cian Eléctrico (1P):** `#38bdf8` (HUD Jugador 1, punteros y energía).
  * **Rojo Insurgente (2P / K.O.):** `#ef4444` (HUD Jugador 2, alertas de apagón y K.O.).
  * **Verde Selva / Andes:** `#15803d` / `#9a3412` (Regiones Amazonía y Sierra en el mapa táctico).
* **Referencias Visuales (Moodboard):**
  1. *Street Fighter II: The World Warrior* (Capcom, 1991) — Cuadrícula de selección sobre mapa mundi y retratos de derrota (*beaten faces*).
  2. *Mortal Kombat II* (Midway, 1993) — Cruce aéreo (*jump-over*) para invertir orientación de los luchadores.
  3. Arte propio del repositorio (`street-fighter2/assets/ecuador_map.png` y `street-fighter2/assets/portraits/`).

### 🔊 Diseño de Audio (100% Web Audio API Procedural)

* **Música de Fondo (BGM):**
  * **Menús, Selección y Campaña:** **Himno Nacional del Ecuador (*"Salve, Oh Patria"*) en 8-bits** (`108 BPM`, onda cuadrada + triángulo armónico + tambor marcial).
  * **Combate:** *Guile's Theme* estilo 16-bits (`128 BPM`, bajo *sawtooth*, melodía líder y batería de ruido blanco).
* **Efectos de Sonido (SFX):** `cursor` (navegación), `confirm` (selección/decisión), `jump` (barrido sinusoidal), `attack` (golpe seco), `hit` (impacto), `special` (6 firmas sonoras únicas según el personaje), `specialHit` (explosión grave) y `victory` (arpegio triunfal de 4 notas).

### 🖥️ UI / UX y Carga Inicial

* **Splash Screen + Skeletons (`#splash-skeleton`):** Al abrir el juego, el usuario ve de inmediato una réplica en *skeletons* animados (retratos, mapa y cuadrícula) con barra de progreso real conectada al evento `progress` de Phaser.
* **HUD de Combate:** Barras de vida simétricas (300 px), nombres, provincia/región de origen, temporizador central de `99s`, estado de recarga del poder especial y botón interactivo `[🔊 BGM: ON [M]]`.

---

## 7. Alcance Técnico y Plan de Producción (MVP)

### 🛠️ Arquitectura Técnica (SOLID, KISS, DRY)

El proyecto prescinde de empaquetadores para garantizar ejecución directa en navegadores y servidores estáticos (`index.html`), dividiendo el código en módulos de responsabilidad única dentro de `street-fighter2/js/`:

* `data.js` — Fuente única de verdad (8 héroes, escenarios, decisiones y 3 jefes políticos).
* `audio.js` — Motor de audio 8-bits/16-bits y sintetizador de efectos.
* `ui-helpers.js` — Funciones reutilizables DRY (respaldo de texturas, animaciones, botón de audio, render de proyectiles).
* `scenes/TitleScene.js`, `SelectScene.js`, `CampaignScene.js`, `FightScene.js` y `main.js`.
* **Pipeline CI/CD (`.github/workflows/deploy.yml`):** Cada `push` a `main` despliega automáticamente la Landing Page y el juego en **GitHub Pages** y publica el paquete HTML5 en **Itch.io** mediante **Butler**.

### 📋 Matriz MoSCoW (Alcance del Prototipo Jugable)

| Prioridad | Características | Estado |
| :--- | :--- | :---: |
| **MUST HAVE** *(Indispensable)* | Selección de 8 héroes ecuatorianos sobre mapa real del Ecuador; Modo Versus 2P y Modo Campaña (tutorial + apagón + decisiones + jefe final dinámico); salto por encima estilo MK; Himno Nacional en 8-bits; Splash/Skeletons de carga; código modular limpio y despliegue en GitHub Pages + Itch.io. | ✅ Implementado |
| **SHOULD HAVE** *(Deseable si hay tiempo)* | Barra de carga progresiva de "Súper Combo" con múltiples golpes; selector de dificultad de IA (Fácil / Normal / Difícil); animaciones adicionales de bloqueo (*guardia*) y agacharse. | ⏳ Futuro Sprint |
| **WON'T HAVE** *(Fuera de alcance actual)* | Multijugador online en tiempo real con servidores WebSockets / rollback netcode; cinemáticas de video pre-renderizadas; tienda o microtransacciones. | ❌ Descartado (MVP) |
