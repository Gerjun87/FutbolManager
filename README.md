# ⚽ Fútbol Manager

Armá equipos balanceados para tu partido. Agregá jugadores, asignales posición y nivel, y el sorteo distribuye los equipos de la forma más pareja posible.

**Demo:** https://gerjun87.github.io/FutbolManager/

---

## Características

- Agregá jugadores con nombre, posición (GK / DEF / MID / FWD) y nivel (1–10)
- Sorteo balanceado: los arqueros siempre van a equipos distintos, el resto se distribuye por posición y puntaje
- Tablero táctico con drag & drop (funciona con touch en celular)
- **Los jugadores se guardan automáticamente** en el dispositivo (localStorage) — no necesita backend
- 100% funciona offline después de la primera carga
- Optimizado para celular

---

## Deploy en GitHub Pages

### Primera vez

```bash
# 1. Clonar el repo
git clone https://github.com/Gerjun87/FutbolManager.git
cd FutbolManager

# 2. Instalar dependencias
npm install

# 3. Publicar en GitHub Pages
npm run deploy
```

Listo. La URL queda disponible en:
`https://gerjun87.github.io/FutbolManager/`

### Actualizar después de cambios

```bash
npm run deploy
```

Ese comando hace el build y pushea la carpeta `dist/` a la rama `gh-pages` automáticamente.

---

## Desarrollo local

```bash
npm install
npm run dev
```

---

## Configuración GitHub Pages (solo la primera vez)

En tu repositorio de GitHub:

1. Ir a **Settings → Pages**
2. En **Source** seleccionar la rama **`gh-pages`**
3. Guardar

El primer deploy tarda ~1 minuto en aparecer online.

---

## Stack

- React 19 + TypeScript
- Vite 7
- Tailwind CSS v4
- Framer Motion (animaciones)
- @dnd-kit (drag & drop con soporte touch)
- gh-pages (deploy)
