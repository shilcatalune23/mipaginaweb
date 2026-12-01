# mipaginaweb

Página web **Atelier Aurora**: galería de modelos de vestidos para diseñar.

## Qué incluye

- 12 modelos de vestidos organizados en Novia, Cóctel, Gala, Fiesta y Casual.
- Cada vestido es un dibujo **SVG** hecho a mano con formas paramétricas: silueta,
  largo, escote, manga, color y textura. No usa fotos ni librerías externas, así
  que funciona sin internet.
- Editor: al tocar **Diseñar** se abre un panel para cambiar
  - silueta (Evasé, Princesa, Recto, Sirena, Trompeta, Imperio)
  - largo (Mini, Midi, Largo)
  - escote (Redondo, Corazón, Palabra de honor, Halter, Cuadrado)
  - manga (sin manga, corta, larga, globo, japonesa)
  - textura (liso, lunares, rayas, encaje, pétalos, cuadros)
  - color (12 tonos de la paleta + selector libre)
- Vista previa en vivo, «Sorprendeme» (combinación al azar) y «Modelo base».
- Descarga del diseño en **SVG** (vectorial, editable) o **PNG** (1200 × 1800).
- **Mis diseños**: los guarda en el navegador (`localStorage`) y se pueden volver
  a editar o borrar. Nada se envía a ningún servidor.

## Cómo abrirla

Sin instalar nada:

1. Descargar o clonar el repositorio.
2. Abrir `index.html` con doble clic en el navegador.

Con servidor local (recomendado, así el navegador no restringe el guardado):

```powershell
python -m http.server 8765
```

Después entrar a <http://localhost:8765/>.

## Estructura

```
index.html            estructura y editor
css/estilos.css       estilos, grilla y diseño responsive
js/vestidos.js        motor de dibujo SVG (paleta, siluetas, texturas, modelos)
js/app.js             galería, filtros, editor, guardado y descargas
```

## Agregar un modelo

En `js/vestidos.js`, sumar un objeto al arreglo `MODELOS`:

```js
{ id: 'nuevo', nombre: 'Nuevo', categoria: 'gala',
  descripcion: 'Texto breve.',
  silueta: 'sirena', largo: 'maxi', escote: 'halter',
  manga: 'sin', textura: 'liso', color: '#7c2b3b' }
```

La galería se arma sola a partir de esa lista.
