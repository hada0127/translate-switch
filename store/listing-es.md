# Translate Switch - Interruptor de traducción — ficha de Chrome Web Store (español)

## Summary (≤132 chars)
Traduce solo el idioma elegido con el traductor local de Chrome. ⌘K / Ctrl+K activa/desactiva; pase el cursor para ver el original.

## Description
Translate Switch sustituye por su idioma solo las frases en idioma extranjero de una página y deja todo lo demás intacto. No recarga ni vuelve a generar la página: puede usar el traductor integrado de Chrome en el dispositivo o un motor CLI Claude o Codex opcional.

Pulse ⌘K (Mac) / Ctrl+K (Windows) para activar o desactivar la traducción de la página que está leyendo. Una vez que el interruptor está en la página, no hace falta hacer clic en el icono de la barra de herramientas.

Funciones
- El atajo ⌘K (Mac) / Ctrl+K (Windows) activa y desactiva la traducción al instante; funciona con cualquier distribución de teclado.
- (motor integrado) Traducción en el dispositivo (API Translator integrada en Chrome). No se envía ningún contenido de la página a ningún servidor.
- Con el motor CLI Claude o Codex, el texto de las páginas que traduce se envía a Anthropic u OpenAI mediante la CLI instalada en este ordenador, bajo las condiciones de ese proveedor. La conservación y el uso se rigen por sus condiciones y su política de privacidad.
- El texto traducido se resalta con un fondo claro y un subrayado de puntos; pase el cursor por encima para ver el original y el idioma detectado.
- Idioma de origen: detección automática o un idioma fijo. Idioma de destino: cualquiera de los 39 idiomas que admite Chrome (por defecto, el idioma de su navegador).
- Actívelo sitio por sitio o permita todos los sitios de una vez. La traducción automática al abrir una página solo se aplica a los sitios en los que la haya configurado; en un sitio nuevo aparece el interruptor y usted lo activa con ⌘K / Ctrl+K o con el propio interruptor.
- Botón interruptor que se puede mover y ocultar; color de resaltado configurable.
- Interfaz disponible en 40 idiomas.

Primer uso (motor integrado)
1. Haga clic en el icono y descargue el modelo de traducción una sola vez («Descargar modelo»; una vez por par de idiomas, compartido en todo Chrome).
2. Haga clic en «Activar» (o pulse ⌘K / Ctrl+K) para traducir la página actual. Permita el acceso al sitio si quiere que el interruptor aparezca automáticamente en su próxima visita.
3. En cada sitio nuevo, Chrome exige un clic dentro de la página antes de la primera traducción; pulse el interruptor cuando indique «Haga clic para traducir».

Configuración CLI opcional (Mac y Windows)
Instale su propia CLI Claude Code o Codex, inicie sesión y selecciónela en Opciones. Permita el permiso opcional nativeMessaging y descargue y ejecute el instalador del host que aparece allí. La extensión no distribuye una CLI ni requiere una clave API. Volver al motor integrado elimina el permiso. Para desinstalar el host, ejecute el instalador de Mac con --uninstall o el de Windows con -Uninstall.
Verificado con Claude Code 2.1.336 y Codex CLI 0.172.0. Otras versiones pueden comportarse de forma distinta; compruebe de nuevo el funcionamiento y el aislamiento tras cambiar de versión. Los registros del host solo guardan la hora, el motor, el código de salida y un tipo de error fijo, sin la salida de la CLI.

Permisos
- storage: guarda su configuración.
- activeTab, scripting: añade el interruptor a la pestaña en la que hizo clic en el icono.
- Acceso opcional a sitios: solo para los sitios que usted permita expresamente, para que el interruptor aparezca automáticamente la próxima vez.
- nativeMessaging opcional: se solicita solo al elegir un motor CLI para comunicarse con el host local instalado.

Requiere Chrome 138 o posterior. La calidad de la traducción depende del motor seleccionado.
