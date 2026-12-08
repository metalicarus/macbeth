# Manual de Macbeth

[Português](pt-BR.md) · [English](en.md)

Macbeth es un editor de texto hecho para el teatro. La obra se guarda como estructura (actos, escenas, acotaciones, parlamentos y personajes), y el formato se aplica solo mientras escribes. Del mismo archivo salen el texto para leer, el PDF para imprimir, la tabla de escenas y el ensayo.

- [Primeros pasos](#primeros-pasos)
- [La pantalla](#la-pantalla)
- [Escribir](#escribir)
- [Personajes](#personajes)
- [Formato e idioma de la obra](#formato-e-idioma-de-la-obra)
- [Dirigir: cortes, notas y revisiones](#dirigir-cortes-notas-y-revisiones)
- [Estructura](#estructura)
- [Ensayar](#ensayar)
- [Archivos](#archivos)
- [PDF](#pdf)
- [Aspecto, idioma y actualizaciones](#aspecto-idioma-y-actualizaciones)
- [Atajos](#atajos)

## Primeros pasos

Para instalar, consulta [Como instalar](../../README.md#como-instalar) en el README (en portugués; la tabla indica un archivo por sistema).

La primera vez, Macbeth abre la **obra de ejemplo**, Macbeth completa en inglés, y muestra una guía rápida de la pantalla. Cambia el ejemplo a tu gusto: no se guarda a menos que lo pidas. Para verlo de nuevo, usa el menú **?** → **Abrir obra de ejemplo**; para repetir la guía, **?** → **Guía de bienvenida**.

Para empezar tu obra, haz clic en **Nuevo** (Ctrl+N). La obra nueva ya trae un acto y una escena.

## La pantalla

- **Barra superior:** los modos (**Escribir**, **Estructura**, **Ensayar**), los archivos (**Nuevo**, **Abrir**, **Importar**, **Exportar PDF**, **Guardar**), el aspecto (**Papel** o **Bambalinas**), los botones que muestran u ocultan el **Índice** y el panel **Obra**, el idioma de la interfaz y el menú **?**.
- **Índice**, a la izquierda: los actos y escenas de la obra, con cuántos parlamentos hay en cada escena. Haz clic en una escena para ir a ella. Debajo, **En esta escena** muestra quién habla en la escena donde está el cursor.
- **Página**, en el centro: el texto de la obra.
- **Panel Obra**, a la derecha: portada, idioma y formato, revisiones, notas, personajes y el diccionario de la obra.

**Zoom.** Para leer más grande o ver más texto a la vez, usa el control **− 100% +** sobre la página, **Ctrl+=** y **Ctrl+−**, o Ctrl + rueda del ratón. Haz clic en el número, o pulsa **Ctrl+0**, para volver al 100%. El zoom va del 50% al 200%, solo cambia la pantalla (el PDF sigue igual) y se guarda en este ordenador.

## Escribir

La obra está hecha de **elementos**: acto, escena, acotación y parlamento. El parlamento tiene tres partes: el nombre del personaje, la acotación breve opcional (como "aparte" o "a Banquo") y el texto.

No necesitas elegir el elemento: **Enter** y **Tab** lo hacen por ti.

- **Enter** al final de un elemento crea el siguiente, en el orden natural: acto → escena → acotación → parlamento → otro parlamento.
- **Enter** en el nombre del personaje o en la acotación breve pasa al texto del parlamento.
- **Tab** avanza dentro del parlamento: personaje → acotación breve → texto. En una acotación, **Tab** la convierte en parlamento, y lo escrito pasa a ser el nombre del personaje.
- **Shift+Tab** vuelve al nombre del personaje; en un parlamento vacío, vuelve a ser acotación.
- **Shift+Enter** corta el verso sin salir del parlamento.
- **(** en el nombre vacío convierte el parlamento en acotación; en el texto vacío del parlamento, abre la acotación breve.

Atajos al estilo Fountain: en una acotación, escribe "Acto II", "Escena 3" o un nombre en mayúsculas, como "MACBETH", y pulsa Enter. La acotación se convierte en acto, escena o parlamento.

Al escribir el nombre del personaje, Macbeth sugiere los que ya existen. Usa ↑ y ↓ para elegir, Enter para aceptar e ir al texto, o Tab para aceptar e ir a la acotación breve.

**Corrector ortográfico.** Las palabras desconocidas quedan subrayadas, en el idioma de la obra. Haz clic derecho en una para ver sugerencias, ignorarla hasta cerrar la aplicación o añadirla al **diccionario de la obra**. Ese diccionario está en el panel Obra y viaja con el archivo. Los nombres de los personajes se aceptan automáticamente.

## Personajes

Al escribir un nombre nuevo en un parlamento, el personaje se registra solo. En el panel Obra, en **Personajes**, puedes:

- registrar personajes antes de escribir;
- cambiar el nombre: cambia en todos los parlamentos;
- cambiar el color, usado en la tabla de escenas y en el ensayo;
- escribir una descripción breve, que aparece en la página de personajes del PDF;
- quitar a quien no tiene parlamentos.

## Formato e idioma de la obra

En el panel Obra:

- **Formato:** **En línea**, el estándar de las ediciones brasileñas (nombre, raya y parlamento en la misma línea), o **Centrado**, el estándar en inglés (nombre centrado sobre el parlamento). Vale para la pantalla y para el PDF.
- **Idioma del texto:** el idioma en que está escrita la obra. Define el corrector ortográfico y cómo los nombres pasan a mayúsculas. Es independiente del idioma de la interfaz.
- **Portada:** título, subtítulo y autoría. Con título, el PDF lleva portada y página de personajes.

## Dirigir: cortes, notas y revisiones

**Cortes.** Selecciona un fragmento y pulsa **Ctrl+Shift+X** (o el botón **Cortar**). Sin selección, corta el parlamento o la acotación entera. El fragmento queda tachado en rojo, pero el texto se conserva: repite el atajo para deshacer el corte. **Mostrar cortes** oculta o muestra los fragmentos cortados en pantalla.

**Notas.** Con el cursor en un parlamento o una acotación, pulsa **Ctrl+Alt+M** (o **Nueva nota** en el panel). La nota aparece como un alfiler numerado en el margen y queda en la lista del panel, donde se puede editar, marcar como resuelta o borrar. Las notas no van al PDF.

**Revisiones de colores.** Después de repartir la obra, abre **Revisiones** en el panel y haz clic en **Nueva revisión**. A partir de ahí, lo que cambies queda marcado con el color de la revisión, con una barra en el margen. Los colores siguen la secuencia usada en teatro y cine: azul, rosa, amarilla, verde, dorada, beige, salmón y cereza. En el PDF, las líneas cambiadas llevan un asterisco en el margen, cada página muestra la revisión arriba y la portada las lista todas.

- Solo se marca la revisión actual. Al empezar la siguiente, las marcas de la anterior salen del texto y queda en el historial.
- Deshacer un cambio quita su marca.
- Los cortes y las notas no cuentan como cambios.

## Estructura

El modo **Estructura** muestra una tabla: un personaje por fila, una escena por columna y un cuadrado donde el personaje habla. Haz clic en un nombre para destacarlo, o en un cuadrado para ir a la escena en el texto. Sirve para ver quién está en escena, cuánto habla cada uno y qué papeles nunca se cruzan.

## Ensayar

En el modo **Ensayar**, elige el personaje en **Estoy ensayando** y el fragmento (una escena o la obra entera). Tus parlamentos aparecen **Ocultos**, solo con las **Primeras letras** o **Visibles**. El pie (el final del parlamento anterior, o el parlamento entero) aparece destacado.

En **Tamaño del texto**, amplía o reduce la letra del ensayo (también con Ctrl+= y Ctrl+−), independiente del zoom de Escribir.

Di tu parlamento y compruébalo: haz clic en él o pulsa **Espacio** (o Enter) para mostrarlo. El contador indica cuántos parlamentos ya comprobaste; **Empezar de nuevo** vuelve al principio.

## Archivos

- **Guardar** (Ctrl+S) graba la obra en un archivo `.mbth`. **Guardar como** (Ctrl+Shift+S) la graba con otro nombre.
- **Abrir** (Ctrl+O) abre un `.mbth`. En el ordenador, también puedes abrirlo con doble clic en el archivo. La flecha junto a **Abrir** muestra los **abiertos recientemente**.
- **Importar** (Ctrl+I) trae una obra de `.docx` (Word), `.odt` (LibreOffice) o Fountain. Macbeth intenta reconocer actos, escenas, personajes y parlamentos; revisa el resultado y guárdalo como `.mbth`.
- **Copia de seguridad:** mientras haya cambios sin guardar, Macbeth guarda una copia cada pocos segundos. Si la aplicación o el ordenador se cae, ofrece recuperar el trabajo la próxima vez que se abra. Tu archivo no se toca.

El archivo `.mbth` lo guarda todo: texto, personajes, cortes, notas, revisiones y el diccionario de la obra.

## PDF

**Exportar PDF** (Ctrl+P) genera el PDF en A4, con la fuente Courier Prime y páginas numeradas. Con título, empieza con la portada y la página de personajes, en el orden en que cada uno entra en escena.

Si la obra tiene cortes, hay dos versiones:

- **PDF del espectáculo** (Ctrl+P): sin los fragmentos cortados.
- **PDF de la dirección** (Ctrl+Shift+P): con los cortes tachados.

## Aspecto, idioma y actualizaciones

- **Papel** es el aspecto claro, para escribir de día; **Bambalinas** es el oscuro, para la sala de ensayo.
- El idioma de la interfaz (portugués, inglés o español) está en el botón junto al menú **?**. Por defecto, sigue el del sistema.
- En el ordenador, Macbeth busca versiones nuevas al abrirse y pregunta antes de instalar. El trabajo sin guardar va a la copia de seguridad y vuelve después de la actualización.

## Atajos

El menú **?** → **Atajos de teclado** (o Ctrl+/ o F1) muestra la lista completa. En macOS, usa ⌘ en lugar de Ctrl.

| Atajo | Qué hace |
|---|---|
| Ctrl+N | Obra nueva |
| Ctrl+O | Abrir |
| Ctrl+I | Importar `.docx`, `.odt` o Fountain |
| Ctrl+S / Ctrl+Shift+S | Guardar / Guardar como |
| Ctrl+P / Ctrl+Shift+P | PDF del espectáculo / PDF de la dirección |
| Enter | Siguiente elemento |
| Tab / Shift+Tab | Avanza / vuelve dentro del parlamento |
| Shift+Enter | Corta el verso |
| Ctrl+Z / Ctrl+Shift+Z | Deshacer / Rehacer |
| Ctrl+Shift+X | Cortar o deshacer el corte |
| Ctrl+Alt+M | Nueva nota |
| Ctrl+= / Ctrl+− / Ctrl+0 | Amplía / reduce / vuelve al 100% |
| Espacio | En el ensayo, muestra tu siguiente parlamento |
| Ctrl+/ o F1 | Atajos de teclado |
