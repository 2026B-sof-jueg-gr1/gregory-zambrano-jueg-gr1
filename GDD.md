# Game Design Document (GDD)

## *Street Fighter II: Ecuador Edition — El Gran Apagón*

| | |
| :--- | :--- |
| **Versión del documento** | 2.0 — Prototipo jugable (MVP) verificado |
| **Fecha** | 29 de noviembre de 2026 |
| **Asignatura** | Juegos Interactivos (GR1) — Escuela Politécnica Nacional |
| **Repositorio** | [`2026B-sof-jueg-gr1/gregory-zambrano-jueg-gr1`](https://github.com/2026B-sof-jueg-gr1/gregory-zambrano-jueg-gr1) |
| **Jugar en línea** | [GitHub Pages → `/street-fighter2/`](https://2026b-sof-jueg-gr1.github.io/gregory-zambrano-jueg-gr1/street-fighter2/) |
| **Evidencia de funcionamiento** | [Sección 8](#8-evidencia-de-funcionamiento-y-trazabilidad): 17 capturas reales del juego y 10 pruebas con resultado medido |

![Pantalla de título del juego](docs/gdd/01_title.jpg)

**Índice:** [1. High Concept](#1-portada-y-ficha-técnica-high-concept) · [2. Pilares y MDA](#2-pilares-de-diseño-y-experiencia-mda) · [3. Core Loop y Mecánicas](#3-core-loop-y-mecánicas) · [4. Narrativa y Personajes](#4-narrativa-mundo-y-personajes) · [5. Niveles y Progresión](#5-diseño-de-niveles-y-progresión) · [6. Arte, Audio y UI/UX](#6-dirección-de-arte-audio-y-uiux) · [7. Alcance Técnico y MoSCoW](#7-alcance-técnico-y-plan-de-producción-mvp) · [8. Evidencia](#8-evidencia-de-funcionamiento-y-trazabilidad)

---

## 1. Portada y Ficha Técnica (High Concept)

| Campo | Especificación |
| :--- | :--- |
| **Título** | *Street Fighter II: Ecuador Edition — El Gran Apagón* (título de trabajo; ver riesgo R1 en la §7.4) |
| **Integrante y roles** | **Gregory Jhair Zambrano Paucar** (trabajo individual): diseño de juego, programación (Phaser 3), integración de arte pixel, síntesis de audio y CI/CD |
| **Género** | Lucha 2D uno contra uno (arcade) con modo historia de decisiones |
| **Modos** | **Campaña** (1 jugador contra la CPU, 3 combates y 2 decisiones) · **Versus** (2 jugadores en el mismo teclado) |
| **Plataforma** | Navegador web de escritorio (HTML5): GitHub Pages e Itch.io. Teclado obligatorio; ratón opcional en los menús |
| **Público objetivo** | Desde 10 años (equivalente a E10+ / PEGI 7: violencia estilizada, sin sangre). Perfil: estudiantes y jugadores casuales ecuatorianos con nostalgia por las máquinas arcade y curiosidad por su historia |
| **Duración de sesión** | Combate de 30 a 99 s · Campaña completa de 6 a 10 min |
| **Estilo visual** | Pixel art de 16 bits con retratos grandes, escenarios ecuatorianos pintados y marcos tipo cabina CRT |
| **Motor** | Phaser 3.80.1 (Arcade Physics) + JavaScript sin empaquetador + Web Audio API |

### Elevator Pitch

> Un juego de lucha arcade en 2D donde ocho próceres del Ecuador despiertan en pleno **Gran Apagón nacional**.
> Cada héroe pelea con un poder nacido de su legado (el *Corte Montonero* de Alfaro o la *Ira del Sol* de Atahualpa) y, entre combate y combate, el jugador toma decisiones cívicas
> que determinan **qué político corrupto** será el jefe final.

---

## 2. Pilares de Diseño y Experiencia (MDA)

### 2.1 Los 3 pilares

| # | Pilar | Regla innegociable | Cómo se cumple en el juego |
| :-: | :--- | :--- | :--- |
| **P1** | **Combate legible y rápido** | Cualquier acción responde en el mismo fotograma y tiene feedback visual **y** sonoro. Un combate nunca supera 99 s. | Movimiento a 265 px/s, golpe con bloqueo de solo 280 ms, chispa + tinte rojo + SFX en cada impacto, *screen shake* en los poderes. |
| **P2** | **La historia se juega, no se lee** | Ningún dato histórico es texto pasivo: debe estar ligado a una mecánica. | El origen aparece en el mapa al elegir; el poder especial es el legado del héroe; la decisión cívica cambia al jefe final. |
| **P3** | **Cero fricción de acceso** | Se juega con un clic, sin instalar ni descargar audio. | Sitio estático, música sintetizada en tiempo real y pantalla de carga con *skeletons* desde el primer milisegundo. |

> **Lo que el juego NO es:** no es un simulador técnico de combos (no hay secuencias de comandos de 6 botones) ni una novela visual (los textos de campaña caben en una pantalla).

### 2.2 MDA (Mecánicas → Dinámicas → Estéticas)

```mermaid
flowchart LR
    subgraph M["MECÁNICAS (reglas)"]
        M1["Mover / saltar"]
        M2["Golpe 9 HP < 150 px"]
        M3["Proyectil 15–20 HP<br/>recarga 2,1 s"]
        M4["Salto sobre el rival<br/>(sin colisión si |Δy| ≥ 55)"]
        M5["Elegir 1 de 3 posturas"]
    end
    subgraph D["DINÁMICAS (lo que emerge)"]
        D1["Control del espacio:<br/>cerca = golpe, lejos = poder"]
        D2["Castigar la recarga<br/>del rival"]
        D3["Escapar de la esquina<br/>cruzando por arriba"]
        D4["Reflexión: ¿qué tipo<br/>de culpable enfrento?"]
    end
    subgraph A["ESTÉTICAS (lo que se siente)"]
        A1["Desafío y dominio"]
        A2["Nostalgia arcade"]
        A3["Expresión / conciencia cívica"]
    end
    M1 --> D1
    M2 --> D1
    M3 --> D2
    M4 --> D3
    M5 --> D4
    D1 --> A1
    D2 --> A1
    D3 --> A1
    D1 --> A2
    D4 --> A3
```

**Estética principal:** *Desafío* (ganar por K.O. o con un *Perfect*). **Secundarias:** *Fantasía/Nostalgia* (cabina arcade de 16 bits con el Himno en 8 bits) y *Expresión* (el jugador decide qué denuncia y eso cambia al antagonista).

---

## 3. Core Loop y Mecánicas

### 3.1 Core loop (minuto a minuto)

```mermaid
flowchart LR
    A(["1 · ELEGIR<br/>héroe en el mapa"]) --> B(["2 · PREPARARSE<br/>tutorial o decisión cívica"])
    B --> C(["3 · COMBATIR<br/>espaciar, golpear, disparar, cruzar"])
    C --> D(["4 · RESOLVER<br/>K.O. o tiempo"])
    D -->|"Gana"| E(["5 · AVANZAR<br/>frase histórica + siguiente acto"])
    E --> B
    D -->|"Pierde"| C
```

### 3.2 Bucle de combate (segundo a segundo)

```mermaid
flowchart LR
    L["LEER distancia<br/>al rival"] --> X{"¿Distancia?"}
    X -->|"< 150 px"| G["GOLPEAR<br/>Espacio / F"]
    X -->|"> 190 px y poder listo"| P["DISPARAR<br/>J"]
    X -->|"Proyectil entrante<br/>o arrinconado"| S["SALTAR / CRUZAR<br/>W"]
    G --> F["FEEDBACK<br/>chispa · tinte · SFX · barra"]
    P --> F
    S --> F
    F --> L
```

### 3.3 Tabla de mecánicas principales

| Mecánica | Input P1 / P2 | Regla exacta (valor en código) | Feedback al jugador |
| :--- | :--- | :--- | :--- |
| **Desplazamiento** | <kbd>A</kbd>/<kbd>D</kbd> · <kbd>←</kbd>/<kbd>→</kbd> | 265 px/s, limitado a la arena de 800 px. En reposo el luchador gira automáticamente hacia el rival. | Animación de reposo de 2 cuadros a 3 FPS y volteo instantáneo del sprite. |
| **Salto / cross-up** | <kbd>W</kbd> · <kbd>↑</kbd> | Solo desde el suelo. vy = −460 px/s con gravedad de 500 px/s² (altura máx. ≈ 212 px, ≈ 1,84 s en el aire). Los cuerpos chocan solo si \|Δy\| < 55 px, así que se puede **pasar por encima** del rival. | Cuadro de salto + tono ascendente; al aterrizar, el luchador queda mirando al rival. |
| **Golpe** | <kbd>Espacio</kbd>/<kbd>F</kbd> · <kbd>Enter</kbd>/<kbd>L</kbd> | 9 HP si la distancia es < 150 px y \|Δy\| < 85 px. Empuja al defensor a 220 px/s. Bloqueo de 280 ms (no se puede repetir antes). | Cuadro de ataque, chispa amarilla expansiva, tinte rojo de 140 ms y SFX de golpe. |
| **Poder especial** | <kbd>J</kbd> · <kbd>P</kbd> | Proyectil recto sin gravedad (470–590 px/s según el héroe), 15–20 HP y empuje de 310 px/s. **1 carga, recarga de 2,1 s.** Se destruye al impactar o al salir de la pantalla. | Anuncio “¡NOMBRE DEL PODER!”, estela de partículas, explosión, *screen shake* de 160 ms, SFX propio del héroe; el HUD muestra “⚡ RECARGANDO…”. |
| **Decisión cívica** | <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> o clic | 2 decisiones por campaña; cada opción suma 1 punto a una ruta (`tecnocrata`, `demagogo`, `oligarca`). La ruta con más puntos define al jefe (ver §5.3). | Sonido de confirmación y frase de entrada del jefe al iniciar el combate final. |
| **Audio** | <kbd>M</kbd> o botón | Silencia o activa la música y los SFX sin reiniciar la escena. | El botón cambia entre `🔊 BGM: ON` y `🔇 BGM: OFF`. |
| **Salir** | <kbd>ESC</kbd> | Vuelve a la selección (combate) o al menú principal (campaña). | Transición inmediata. |

**Constantes de balance:** 100 HP por luchador · un K.O. requiere 12 golpes, o de 5 a 7 poderes · el rango de daño de los poderes (15 a 20) compensa la velocidad: el más rápido (Espejo, 590 px/s) es el más débil (15 HP), y los más lentos (Rumiñahui, Atahualpa) pegan 18.

### 3.4 Máquina de estados del luchador

```mermaid
stateDiagram-v2
    [*] --> Reposo
    Reposo --> Caminando: A/D
    Caminando --> Reposo: soltar
    Reposo --> EnAire: W (en suelo)
    Caminando --> EnAire: W (en suelo)
    EnAire --> Reposo: toca suelo
    Reposo --> Atacando: golpe o poder
    Caminando --> Atacando: golpe o poder
    EnAire --> Atacando: golpe o poder
    Atacando --> Reposo: 280 ms (golpe) / 340 ms (poder)
    Reposo --> Derrotado: HP = 0
    Atacando --> Derrotado: HP = 0
    EnAire --> Derrotado: HP = 0
    Derrotado --> [*]: pantalla de resultados
```

### 3.5 Condiciones de victoria y derrota

| Situación | Condición | Qué ocurre | Consecuencia |
| :--- | :--- | :--- | :--- |
| **Victoria por K.O.** | La vida del rival llega a 0 | Texto “K.O.!”, destello blanco, el ganador salta con aura dorada y suena una fanfarria de 4 notas | Pantalla de resultados con el retrato del ganador y su frase histórica |
| **Victoria por tiempo** | El temporizador llega a 00 | Gana quien tenga más vida (empate → P1) | Igual que el K.O. |
| **Derrota** | Tu vida llega a 0 | Tu luchador cae girando 75° y se tiñe de gris; aparece su **retrato golpeado** | **Campaña:** reintentas el mismo combate (<kbd>Espacio</kbd> o <kbd>R</kbd>) sin perder decisiones. **Versus:** revancha (<kbd>R</kbd>) o volver a la selección |
| **Fin de la campaña** | Vencer al jefe político | Pantalla “¡El Ecuador vuelve a brillar!” | Vuelta al menú principal |

> No hay *game over* definitivo ni vidas limitadas: el castigo por perder es repetir el combate. Es una decisión deliberada para un público casual y de 10 años en adelante.

---

## 4. Narrativa, Mundo y Personajes

### 4.1 Premisa

Ecuador, en el presente. Un **apagón nacional** que no termina ha dejado al país a oscuras, y nadie se responsabiliza. La sobrecarga electromagnética fractura el tiempo y arrastra al presente a ocho figuras de la historia ecuatoriana, desde la resistencia inca hasta el voto femenino, justo después de que cada una libra su propio combate en su época.

Al llegar, los próceres descubren que las estructuras contra las que lucharon siguen vivas con otros nombres: *“solo se cambió de esclavismo”*. El jugador debe decidir qué injusticia denunciar y enfrentar al **político actual** que se beneficia de la oscuridad. El rostro de ese político depende de las decisiones del jugador.

### 4.2 Personajes jugables (8)

| Héroe | Época · Origen | Motivación en el presente | Poder especial | Vel. / Daño |
| :--- | :--- | :--- | :--- | :-: |
| **Eloy Alfaro** | Revolución Liberal, 1895 · Montecristi, Manabí | Un país dividido y sin luz pese al ferrocarril que lo unió | *Corte Montonero* (tajo creciente) | 540 / 16 |
| **Manuela Sáenz** | Independencia, 1822 · Quito | No lucharon para cambiar de amos | *Fuego Insurgente* (esfera ígnea) | 510 / 16 |
| **Rumiñahui** | Resistencia inca, 1534 · Píllaro | El saqueo de la tierra continúa | *Furia del Cotopaxi* (magma) | 470 / 18 |
| **Eugenio Espejo** | Ilustración, 1792 · Quito | Apagan la educación como antes la imprenta | *Rayo Ilustrado* (plasma) | 590 / 15 |
| **Atahualpa** | Tahuantinsuyo, 1532 · Caranqui | La tierra del Sol mendiga energía | *Ira del Sol (Inti)* (disco solar) | 530 / 18 |
| **Tránsito Amaguaña** | Lucha indígena, 1944 · Cayambe | El trabajador sigue pagando la crisis | *Fuerza Telúrica* (onda sísmica) | 480 / 17 |
| **Abdón Calderón** | Batalla del Pichincha, 1822 · Cuenca | La corrupción le apaga el futuro a la juventud | *Carga del Pichincha* (sable) | 570 / 15 |
| **Matilde Hidalgo** | Voto femenino, 1924 · Loja | Se ganó el voto, ¿para elegir a quién? | *Centella Cívica* (estrella) | 550 / 16 |

Los 8 comparten las mismas reglas de movimiento y de golpe; se diferencian por el **proyectil** (velocidad frente a daño), el escenario de origen (Plaza Grande o Ingapirca) y su texto de campaña.

### 4.3 Enemigos: comportamiento de la IA (CPU)

La IA toma una decisión cada 280–900 ms (tiempo de enfriamiento interno) y se mueve según la distancia al jugador:

```mermaid
flowchart TD
    T(["Cada fotograma"]) --> MV{"Distancia al jugador"}
    MV -->|"> 125 px"| AV["Avanza a 185 px/s"]
    MV -->|"< 70 px"| RE["Retrocede a 110 px/s"]
    MV -->|"70–125 px"| QU["Se detiene"]
    T --> CD{"¿Terminó su enfriamiento?"}
    CD -->|"No"| W["Espera"]
    CD -->|"Sí"| A1{"≤ 135 px y azar < agresividad"}
    A1 -->|"Sí"| GOL["Golpea · espera 650 ms"]
    A1 -->|"No"| A2{"> 190 px, poder listo y azar < 50 %"}
    A2 -->|"Sí"| POD["Dispara · espera 900 ms"]
    A2 -->|"No"| A3{"En el suelo y azar < 14 %"}
    A3 -->|"Sí"| SAL["Salta · espera 700 ms"]
    A3 -->|"No"| ESP["Espera 280 ms"]
```

| Enemigo | Aparece en | Agresividad | Patrón distintivo |
| :--- | :--- | :-: | :--- |
| **Rival histórico** | Combate 1 | 45 % | Otro prócer (índice del héroe + 2). Mismo kit que el jugador: sirve de espejo y tutorial. |
| **Rival del presente** | Combate 2 | 45 % | Otro prócer (índice del héroe + 4), con un proyectil distinto al del combate 1. |
| **Ministro Privatizador** (*Tecnócrata*) | Jefe final | 65 % | Lanza *Cláusula de Emergencia* (hojas de contrato), 560 px/s y 18 HP. Tinte cian. |
| **Caudillo Demagogo** | Jefe final | 65 % | Lanza *Cortina de Humo* (ondas de propaganda), 540 px/s y 19 HP. Tinte rosa. |
| **Oligarca de las Sombras** | Jefe final | 65 % | Lanza *Apagón Estructural* (esferas de oscuridad), 580 px/s y 20 HP. **Oscurece el escenario** (tinte `#475569`). |

Al iniciar el combate, cada jefe dice una frase que lo identifica (por ejemplo, el Caudillo: *“Si estamos a oscuras es culpa del anterior, jamás mía.”*).

---

## 5. Diseño de Niveles y Progresión

### 5.1 Estructura de escenas

```mermaid
flowchart TD
    T["TitleScene<br/>Menú + Himno 8 bits"] -->|"Campaña"| SC["SelectScene 1P<br/>mapa del Ecuador"]
    T -->|"Versus"| SV["SelectScene 2P"]
    SC --> A1["ACTO I · Época del héroe<br/>tutorial de controles"]
    A1 --> F1["COMBATE 1 · Rival histórico<br/>IA 45 %"]
    F1 -->|"gana"| A2["EL GRAN APAGÓN<br/>crítica + Decisión 1"]
    F1 -->|"pierde"| F1
    A2 --> F2["COMBATE 2 · Rival del presente<br/>IA 45 %"]
    F2 -->|"gana"| A3["ACTO II<br/>Decisión 2 → define al jefe"]
    F2 -->|"pierde"| F2
    A3 --> F3["COMBATE 3 · Jefe político<br/>IA 65 % · proyectil 18–20 HP"]
    F3 -->|"gana"| FIN["FINAL<br/>¡El Ecuador vuelve a brillar!"]
    F3 -->|"pierde"| F3
    FIN --> T
    SV --> FV["Combate Versus 1P vs 2P"]
    FV -->|"R"| FV
    FV -->|"Espacio"| SV
```

### 5.2 Objetivo de cada nivel y curva de dificultad

| Nivel | Objetivo del jugador | Qué se introduce | Reto |
| :--- | :--- | :--- | :--- |
| **Acto I + Combate 1** | Aprender los 4 controles y ganar el primer duelo | Mover, saltar, golpear y disparar (tutorial en pantalla) | IA estándar (45 %) con un kit idéntico al tuyo |
| **El Apagón + Combate 2** | Elegir una postura y ganar en el presente | **Decisión cívica** con consecuencia diferida | Rival con otro proyectil: obliga a ajustar la distancia |
| **Acto II + Jefe final** | Definir y derrotar al culpable | **Jefe variable** según tus decisiones | IA a 65 % (golpea ~44 % más seguido), proyectiles de 18–20 HP; en la ruta Oligarca, escenario oscurecido |

```mermaid
xychart-beta
    title "Curva de dificultad de la campaña"
    x-axis ["Combate 1", "Combate 2", "Jefe final"]
    y-axis "Agresividad de la IA (%)" 0 --> 100
    bar [45, 45, 65]
    line [45, 45, 65]
```

> **Nota de diseño honesta:** entre los combates 1 y 2 la dificultad sube por la **variedad** (otro proyectil y otro escenario), no por un número. Subir la agresividad del combate 2 a 55 % está en el *Should Have* (§7.3).

### 5.3 Ramificación: decisiones → jefe final

Cada decisión suma 1 punto a una ruta. Gana la ruta con más puntos; si hay empate, se resuelve en el orden Tecnócrata > Demagogo > Oligarca.

| Decisión 1 ↓ / Decisión 2 → | 1 · Transparencia (T) | 2 · Memoria histórica (D) | 3 · Confrontar élites (O) |
| :--- | :-: | :-: | :-: |
| **1 · Denunciar el saqueo (T)** | Tecnócrata | Tecnócrata | Tecnócrata |
| **2 · Enfrentar el populismo (D)** | Tecnócrata | **Demagogo** | Demagogo |
| **3 · Negociar en silencio (O)** | Tecnócrata | Demagogo | **Oligarca** |

Resultado: Tecnócrata en 5 de 9 combinaciones, Demagogo en 3 y Oligarca en 1 (el final “secreto”: requiere elegir la opción 3 las dos veces).

### 5.4 Greybox de la arena

Un juego de lucha no tiene un recorrido lineal: **el nivel es la arena**. Su diseño define el espacio de decisión: las esquinas penalizan, la distancia media premia el golpe y la larga el proyectil. El salto cruzado es la salida de la esquina.

![Greybox de la arena con inicio, límites, enemigos, rangos y meta](docs/gdd/greybox_arena.svg)

| Elemento del greybox | Equivalente en este género |
| :--- | :--- |
| **Inicio** | P1 en x = 200 y P2/CPU en x = 600, de pie sobre el piso |
| **Obstáculos** | Las esquinas (límites del mundo): quedar arrinconado anula el retroceso |
| **Enemigos** | La CPU, con zonas de comportamiento por distancia |
| **Coleccionables** | No hay. El recurso que se gestiona es la carga del poder especial (2,1 s) |
| **Meta** | K.O. del rival, o más vida al llegar el tiempo a 00 |

**Escenarios:** *Plaza Grande, Quito* (Alfaro, Sáenz, Espejo, Calderón, Matilde) y *Ruinas de Ingapirca, Cañar* (Rumiñahui, Atahualpa, Amaguaña). El escenario lo determina el héroe del jugador.

---

## 6. Dirección de Arte, Audio y UI/UX

### 6.1 Arte

- **Estilo:** pixel art de 16 bits con bordes nítidos (escalado *nearest neighbor*). Spritesheets de 1000 × 250 px con 4 cuadros de 250 × 250 (reposo 1, reposo 2, ataque, salto) alineados al piso. Cada héroe tiene 3 retratos: grande (selección y victoria), ícono (cuadrícula) y **golpeado** (derrota).
- **Paleta principal:**

![Paleta de 5 colores](docs/gdd/palette.svg)

- **Moodboard** (arte propio del proyecto + referencias de género):

| Escenario: Plaza Grande | Escenario: Ingapirca | Mapa táctico del Ecuador |
| :-: | :-: | :-: |
| ![Plaza Grande](street-fighter2/assets/stages/plaza_grande.jpg) | ![Ingapirca](street-fighter2/assets/stages/ingapirca.jpg) | ![Mapa](street-fighter2/assets/ecuador_map.png) |

Referencias de género: *Street Fighter II* (Capcom, 1991), por la selección sobre un mapa y los retratos de derrota; *Mortal Kombat II* (Midway, 1993), por el salto por encima del rival; y la estética de las cabinas CRT de los arcades de los 90.

### 6.2 Audio (100 % sintetizado con Web Audio API, sin archivos)

| Pista (BGM) | Dónde suena | Descripción |
| :--- | :--- | :--- |
| **Himno Nacional del Ecuador en 8 bits** | Título, selección y campaña | 108 BPM; melodía en onda cuadrada, armonía en onda triangular y tambor marcial |
| **Tema de combate arcade** | Combate | 128 BPM; bajo *sawtooth* de 128 pasos, melodía a dos voces, bombo, caja y charles con ruido blanco |

| SFX | Disparador | Síntesis |
| :--- | :--- | :--- |
| `cursor` | Mover el cursor en los menús | Triangular, 440 Hz |
| `confirm` | Confirmar o elegir una decisión | 2 notas cuadradas (Do5 → Mi5) |
| `jump` | Saltar | Senoidal, 280 Hz |
| `attack` / `hit` | Golpe al aire / golpe conectado | *Sawtooth* 260 Hz / cuadrada grave 130 Hz |
| `special(id)` | Poder especial | **6 firmas distintas**, una por héroe o pareja de héroes (p. ej., Atahualpa: triangular + senoidal en octava) |
| `specialHit` | Impacto de un poder | Doble golpe grave (90 Hz → 60 Hz) |
| `victory` | K.O. | Arpegio de 4 notas (Do–Mi–Sol–Do) |

### 6.3 UI / UX

**Flujo de menús:**

```mermaid
flowchart LR
    L["Splash + skeletons<br/>(barra de carga real)"] --> I["INICIO<br/>Campaña / Versus"]
    I --> S["SELECCIÓN<br/>mapa + cuadrícula 2×4"]
    S --> J["JUEGO<br/>combate"]
    J --> R["RESULTADOS<br/>ganador / derrotado"]
    R -->|"R: revancha o reintento"| J
    R -->|"Espacio"| S
    J -->|"ESC"| S
    S -->|"ESC"| I
```

**HUD de combate (boceto y resultado implementado):**

![Boceto del HUD](docs/gdd/hud_wireframe.svg)

![HUD implementado durante un combate](docs/gdd/04_fight_hud.jpg)

**Decisiones de UX:**
- Los controles de ambos jugadores aparecen siempre sobre el lienzo (en la página) y en el pie del combate.
- Todos los menús aceptan teclado **y** clic.
- El color identifica al jugador en todas las pantallas: cian para P1 y rojo para P2.
- El estado del poder se lee sin mirar al personaje: el HUD cambia a “RECARGANDO…” en gris.

> **Menú de pausa:** no está implementado en el MVP; <kbd>ESC</kbd> sale del combate. Está priorizado como *Should Have* (§7.3).

---

## 7. Alcance Técnico y Plan de Producción (MVP)

### 7.1 Motor, herramientas y repositorio

| Área | Herramienta |
| :--- | :--- |
| Motor | Phaser 3.80.1 (CDN jsDelivr), Arcade Physics, lienzo de 800 × 600 |
| Código | JavaScript ES6 sin empaquetador, VS Code |
| Arte | Arte pixel creado para el proyecto; limpieza de fondos y armado de spritesheets con scripts propios en Python/Pillow (`process_sprites.py`, `build_clean_spritesheets.py`) |
| Audio | Web Audio API (osciladores y búfer de ruido): sin archivos de audio |
| Control de versiones | Git + GitHub (`2026B-sof-jueg-gr1/gregory-zambrano-jueg-gr1`) |
| Despliegue | GitHub Actions (`.github/workflows/deploy.yml`): GitHub Pages en cada *push* a `main` y publicación en Itch.io con Butler |

### 7.2 Arquitectura

```mermaid
flowchart TB
    HTML["index.html<br/>splash + skeletons"] --> MAIN["main.js<br/>config Phaser"]
    MAIN --> TS["TitleScene<br/>carga de assets"]
    MAIN --> SS["SelectScene"]
    MAIN --> CS["CampaignScene"]
    MAIN --> FS["FightScene"]
    DATA[("data.js<br/>8 héroes · 2 escenarios<br/>3 jefes · 2 decisiones")] -.-> TS & SS & CS & FS
    AUDIO["audio.js<br/>RetroAudio"] -.-> TS & SS & CS & FS
    UI["ui-helpers.js<br/>animaciones · botón de audio<br/>dibujo de proyectiles"] -.-> TS & SS & CS & FS
```

Toda la información de contenido vive en `data.js` (**fuente única de verdad**): para agregar un héroe basta con añadir un objeto y sus 4 imágenes, sin tocar las escenas.

### 7.3 Matriz MoSCoW

| Prioridad | Característica | Estado |
| :--- | :--- | :-: |
| **Must** | 8 héroes jugables con sprite animado, 3 retratos y un poder único | ✅ |
| **Must** | Combate 1 contra 1: mover, saltar, cross-up, golpe, proyectil, vida, temporizador, K.O. | ✅ |
| **Must** | Modo Versus local para 2 jugadores | ✅ |
| **Must** | Modo Campaña: tutorial, 2 decisiones, 3 combates y jefe variable | ✅ |
| **Must** | IA de la CPU con agresividad por nivel | ✅ |
| **Must** | HUD, pantalla de resultados, música y SFX | ✅ |
| **Must** | Despliegue web automático (GitHub Pages) | ✅ |
| **Should** | Menú de pausa (reanudar, reiniciar, salir) | ⏳ |
| **Should** | Agresividad del combate 2 a 55 % y desempate de jefes por la última decisión | ⏳ |
| **Should** | Bloqueo (guardia) y agacharse | ⏳ |
| **Should** | Selector de dificultad (Fácil, Normal, Difícil) | ⏳ |
| **Should** | Sprites propios para los 3 jefes (hoy reutilizan sprites de héroes con tinte) | ⏳ |
| **Could** | Barra de súper ataque, más escenarios (Galápagos, Amazonía), soporte para mando | 💭 |
| **Won't** | Multijugador en línea (*netcode*), cinemáticas en video, versión móvil táctil, microtransacciones | ❌ |

### 7.4 Plan de producción y riesgos

```mermaid
gantt
    title Plan de producción (fechas reales del repositorio)
    dateFormat YYYY-MM-DD
    axisFormat %d/%m
    section Prototipo
    Combate base con 2 héroes          :done, p1, 2026-10-23, 7d
    8 héroes, mapa y resultados        :done, p2, 2026-10-30, 1d
    section Contenido
    Landing, narrativa y CI/CD         :done, c1, 2026-11-28, 1d
    Campaña, decisiones y jefes        :done, c2, 2026-11-29, 1d
    section Cierre
    GDD v2 con evidencias y correcciones :done, g1, 2026-11-29, 1d
    Should Have (pausa, balance)       :s1, 2026-11-30, 7d
```

| ID | Riesgo | Impacto | Mitigación |
| :-: | :--- | :-: | :--- |
| **R1** | El título usa la marca *Street Fighter* y el tema de combate está inspirado en una melodía de Capcom | Alto si se publica fuera del aula | Para la versión pública en Itch.io: título propio (p. ej., *Próceres: El Gran Apagón*) y una melodía de combate original. El Himno y el arte ya son propios. |
| **R2** | Política contemporánea sensible | Medio | Los jefes son **arquetipos** ficticios, sin personas reales. |
| **R3** | La versión web depende del CDN de Phaser | Bajo | Copiar `phaser.min.js` al repositorio antes de la entrega final. |
| **R4** | Navegadores que bloquean el audio automático | Bajo | El audio se reanuda con la primera tecla o clic (`resumeAudio`). |

---

## 8. Evidencia de funcionamiento y trazabilidad

Las capturas se tomaron del juego real corriendo en un navegador (Chromium, lienzo de 800 × 600) con `game.renderer.snapshot()`. Las pruebas se ejecutaron contra las funciones reales de las escenas y midieron los valores en tiempo de ejecución.

### 8.1 Pruebas con resultado medido

| # | Requisito del GDD | Prueba realizada | Resultado medido | ✔ |
| :-: | :--- | :--- | :--- | :-: |
| 1 | El juego carga y muestra el menú | Abrir `street-fighter2/index.html` | `TitleScene` activa; la página publicada responde HTTP 200 | ✅ |
| 2 | Selección con mapa (Versus) | Elegir Atahualpa vs. Rumiñahui | Retratos, origen y balizas correctos; pasa a `FightScene` | ✅ |
| 3 | Poder especial: 18 HP (Atahualpa) | Disparar a 400 px del rival | Vida del rival: 100 → **82** | ✅ |
| 4 | Golpe: 9 HP a menos de 150 px | Golpear a 110 px | Vida del rival: 82 → **73** | ✅ |
| 5 | Cross-up por encima del rival | P2 en x = 470 salta hacia P1 (x = 330) | P2 aterriza en x = **72** (cruzó) y mira de nuevo a P1 | ✅ |
| 6 | K.O. y resultados | Bajar la vida del rival a 0 | `gameOver = true`, ganador = P1, retrato golpeado del perdedor | ✅ |
| 7 | La IA ataca y gana | Jefe Tecnócrata contra un jugador quieto | Vida del jugador: 100 → 0 en **8 s** (82, 64, 55, 46, 28, 19, 10, 0) | ✅ |
| 8 | Las decisiones definen al jefe | Decisiones (O, O) | El jefe es el **Oligarca de las Sombras**, `campaignStage = 2` | ✅ |
| 9 | Ruta Oligarca oscurece el escenario | Inspeccionar el fondo | Tinte `0x475569` aplicado | ✅ |
| 10 | Despliegue continuo | GitHub Pages | `/` y `/street-fighter2/` responden HTTP 200 | ✅ |

### 8.2 Defectos encontrados y corregidos durante la verificación

| Defecto | Causa | Corrección (`street-fighter2/js/scenes/FightScene.js`) |
| :--- | :--- | :--- |
| **El poder especial nunca impactaba:** el proyectil caía fuera de la pantalla | El proyectil se agregaba al `PhysicsGroup` **después** de configurar su velocidad; el grupo le aplicaba sus valores por defecto (velocidad 0 y gravedad activa) | Se agrega al grupo **antes** de configurar el cuerpo. Además, el proyectil se destruye al salir de la pantalla |
| **El proyectil atravesaba al rival sin hacer daño** | En `overlap(grupo, sprite)`, Phaser entrega los argumentos del callback en orden `(sprite, proyectil)`, así que la verificación `proj.owner` nunca coincidía | Se invirtió el orden a `overlap(sprite, grupo)` |

**Defectos conocidos (no bloquean el juego):** el nombre largo del Oligarca se superpone con el botón de audio en el HUD, y la frase de entrada del jefe puede encimarse con el anuncio de su primer poder.

### 8.3 Galería

| Menú principal | Selección Versus con mapa |
| :-: | :-: |
| ![Título](docs/gdd/01_title.jpg) | ![Selección versus](docs/gdd/02_select_versus.jpg) |
| **¡Battle Start!** | **Poder especial en vuelo** |
| ![Battle start](docs/gdd/03_battle_start.jpg) | ![Poder especial](docs/gdd/05_fight_special.jpg) |
| **Impacto del poder (−18 HP)** | **Golpe cuerpo a cuerpo** |
| ![Impacto](docs/gdd/06_fight_special_hit.jpg) | ![Golpe](docs/gdd/07_fight_melee.jpg) |
| **Cross-up: P2 pasa sobre P1** | **K.O.** |
| ![Cross-up](docs/gdd/08_fight_crossup.jpg) | ![KO](docs/gdd/09_ko.jpg) |
| **Resultados con retrato golpeado** | **Selección de Campaña** |
| ![Resultados](docs/gdd/10_results.jpg) | ![Selección campaña](docs/gdd/11_select_campaign.jpg) |
| **Acto I: tutorial** | **El Gran Apagón: Decisión 1** |
| ![Acto I](docs/gdd/12_campaign_acto1.jpg) | ![Apagón](docs/gdd/13_campaign_apagon.jpg) |
| **Acto II: Decisión 2** | **Jefe Oligarca (escenario oscurecido)** |
| ![Decisión 2](docs/gdd/14_campaign_decision2.jpg) | ![Jefe Oligarca](docs/gdd/15_boss_oligarca.jpg) |
| **Jefe Tecnócrata (IA al 65 %)** | **Final de la campaña** |
| ![Jefe Tecnócrata](docs/gdd/17_boss_tecnocrata_ia.jpg) | ![Final](docs/gdd/16_campaign_final.jpg) |

---

*Documento mantenido junto al código: cualquier cambio en `street-fighter2/js/data.js` o en `FightScene.js` debe reflejarse en las secciones 3 a 5.*
