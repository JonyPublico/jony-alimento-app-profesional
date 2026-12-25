# Mealtum 2.12.1

App de menús para iPhone y Android. El código está en `www/js` y `www/css`; Capacitor la convierte en app nativa.

## Versión web, gratis

https://jonypublico.github.io/jony-alimento-app-profesional/ se instala desde Safari con *Compartir > Añadir a pantalla de inicio* y funciona sin conexión. Se actualiza sola al subir cambios (`.github/workflows/web.yml`). Se monta con `npm run web`; lo propio de la web está en `src/web`. No tiene pasos automáticos, avisos con el móvil bloqueado ni escáner con cámara. En iPhone, los datos de Safari y los de la app instalada van por separado.

## Probarla en tu iPhone sin Mac

Sigue [TESTFLIGHT.md](TESTFLIGHT.md): GitHub la compila, la firma y la sube a TestFlight.

## Subirla a la App Store

Necesitas una cuenta de **Apple Developer** (99 $ al año), un **Mac con Xcode** y **Node 24 o posterior**.

1. En la carpeta del proyecto: `npm install` y luego `npm run ios`. Se abre Xcode.
2. En *App > Signing & Capabilities* elige tu equipo. Si `com.mealtum.app` está cogido, cambia el identificador ahí y en `capacitor.config.json`. **Después de publicar ya no se puede cambiar.**
   Comprueba que aparece **HealthKit** en esa misma pantalla: es lo que deja leer los pasos. Ya viene configurado, pero necesita tu cuenta de desarrollador.
3. Pruébala en un iPhone de verdad con la lista de abajo.
4. Rellena los huecos entre corchetes de `tienda/privacidad.html` y ponla en una web pública. Apple pide esa dirección, y también vale como página de ayuda.
5. En App Store Connect crea la app y copia los textos de `tienda/ficha-app-store.md`. Sube las capturas de `tienda/capturas/iphone-6.9`.
6. En Xcode: *Product > Archive > Distribute App*. Pruébala primero con TestFlight y después envíala a revisión.

## Google Play

Cuenta de Google Play Console (25 $, una vez) y Android Studio. `npm run android` y *Build > Generate Signed App Bundle*. Guarda bien la clave de firma. Las cuentas personales nuevas deben hacer antes una prueba cerrada con probadores; consulta el número en la consola. Capturas en `tienda/capturas/google-play`; falta la imagen de cabecera de 1024x500.

## Qué probar en el móvil antes de enviarla

- [ ] La bienvenida, y que el teclado no tapa los campos.
- [ ] Añadir a otra persona, cocinar un plato y repartirlo con una báscula.
- [ ] En Menú, tocar los pasos y «Conectar con Salud» (o Health Connect). Comprobar que coinciden con los del móvil.
- [ ] En Compra, tocar «Escanear» y leer varios productos reales. Probar también a negar el permiso de cámara y sin conexión.
- [ ] En Compra, «Comprar online»: poner el código postal, añadir 3 productos y volver entre uno y otro. Comprobar que el carrito no se vacía y probar las dos opciones, «Aquí mismo» y «App de Mercadona».
- [ ] Poner un temporizador, bloquear el móvil y que suene el aviso.
- [ ] Añadir una foto con la cámara y otra de la galería.
- [ ] Compartir la lista y la copia de seguridad, y restaurarla.
- [ ] Cerrar del todo la app y que sigan tus datos.
- [ ] La cabecera no choca con la isla del iPhone.
- [ ] Borrar todos los datos.

## Órdenes

| Orden | Qué hace |
|---|---|
| `npm run build` | Calcula los macros y monta `www/` |
| `npm test` | Recorre toda la app en un móvil simulado (necesita Playwright) |
| `npm run iconos` / `npm run capturas` | Rehace iconos o capturas (necesita Playwright) |

Las recetas nuevas están en `tools/recetas-fuente.mjs` y sus fotos en `www/img/platos`. Las imágenes de la compra salen de láminas de 3x3 productos, apuntadas en `"compra"` de `tools/fotos.json` (el orden está en `tools/laminas.json`). Para añadir fotos: déjalas en `fotos-nuevas/`, apunta cuál es cada una en `tools/fotos.json` y ejecuta `python3 tools/fotos.py` (necesita Pillow). `de` en una receta significa que es la versión vegetal de otra. La compra online asistida está en `www/js/tienda.js`: solo abre enlaces de búsqueda de la tienda, no consulta su web ni guarda su catálogo. Las semanas hechas (barata, exámenes…) están en `www/js/packs.js`. El escáner está en `www/js/escaner.js` y consulta [Open Food Facts](https://world.openfoodfacts.org), gratis y con licencia ODbL: hay que citar la fuente, y la app ya lo hace. Las dietas y los gustos están en `www/js/gustos.js`. Al subir una versión nueva, cambia el número en Xcode, en `android/app/build.gradle` y en `APP_VERSION` (`www/js/extra.js`).

El Chef IA solo funciona dentro de Claude. En la app de la tienda está oculto: para incluirlo hace falta un servidor propio.
