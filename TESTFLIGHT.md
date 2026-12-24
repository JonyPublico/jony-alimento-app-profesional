# Mealtum en tu iPhone con TestFlight, sin Mac

GitHub compila la app, la firma en la nube de Apple y la sube. Tú solo preparas la cuenta una vez. Es más cómodo desde un ordenador, aunque no sea Mac.

> **Las claves se guardan solo en los *Secrets* de GitHub.** Nunca en un archivo del repositorio, que es público, ni en un chat.

## 1. Cuenta de Apple Developer
1. Apúntate en [developer.apple.com/programs/enroll](https://developer.apple.com/programs/enroll/) como particular (99 $ al año). Tu Apple ID necesita verificación en dos pasos.
2. Espera el correo de confirmación. Puede tardar.
3. En [App Store Connect](https://appstoreconnect.apple.com), acepta los acuerdos si te lo pide.

## 2. Registrar la app
1. En [Identifiers](https://developer.apple.com/account/resources/identifiers/list): **+ > App IDs > App**.
   - *Description:* `Mealtum`
   - *Bundle ID:* **Explicit**, `com.mealtum.app`
   - Marca **HealthKit** en la lista. Luego *Continue* y *Register*.
2. En App Store Connect: **Apps > + > Nueva app**.
   - Plataforma iOS, nombre `Mealtum: menú semanal`, idioma español (España), el Bundle ID anterior y SKU `mealtum`.

Si el nombre o el Bundle ID están cogidos, para aquí: hay que cambiarlos también en el proyecto.

## 3. Crear la clave
En App Store Connect: **Usuarios y acceso > Integraciones > API de App Store Connect > Claves de equipo**.
1. La primera vez, pulsa *Solicitar acceso*.
2. Genera una clave con nombre `GitHub` y acceso **Administrador**. Con menos permisos, Apple no deja firmar en la nube.
3. Descarga el archivo `.p8`. **Solo se puede descargar una vez.**

## 4. Guardarla en GitHub
En el repositorio: **Settings > Secrets and variables > Actions > New repository secret**. Crea estos cuatro:

| Nombre | Qué es | Dónde está |
|---|---|---|
| `ASC_ISSUER_ID` | Issuer ID (36 caracteres) | Encima de la lista de claves |
| `ASC_KEY_ID` | ID de la clave | En la fila de la clave |
| `ASC_KEY_P8` | Todo el contenido del `.p8` | Ábrelo con el Bloc de notas y cópialo entero |
| `APPLE_TEAM_ID` | Team ID (10 caracteres) | [developer.apple.com/account](https://developer.apple.com/account), *Membership details* |

## 5. Subirla
En el repositorio: **Actions > Subir a TestFlight > Run workflow**. Si algo falla, el error sale en rojo en esa misma página.

## 6. Instalarla
1. En App Store Connect, abre la app y entra en **TestFlight**. Espera a que Apple termine de procesarla.
2. Crea un grupo de **pruebas internas** y añádete. No necesita revisión de Apple.
3. En el iPhone, instala [TestFlight](https://apps.apple.com/app/testflight/id899247664) y acepta la invitación del correo.

Cada versión caduca a los 90 días. Para una nueva, repite solo el paso 5. La lista de lo que hay que probar está en [LEEME.md](LEEME.md).

Si alguna vez crees que alguien ha visto la clave, revócala en la misma pantalla del paso 3 y crea otra.
