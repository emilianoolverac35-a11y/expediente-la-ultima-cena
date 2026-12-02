/* ============================================================
   EXPEDIENTES DE INVESTIGACIÓN
   Lógica principal de los 7 minijuegos
   Tecnologías: JavaScript nativo + HTML + CSS
   ============================================================ */

'use strict';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const SECRET_CODE = 'EL ASESINO';
const TOTAL_SECONDS = 15 * 60;

const elements = {
    identityForm: $('#identity-form'),
    name: $('#player-name'),
    surname: $('#player-surname'),
    codeForm: $('#code-form'),
    accessCode: $('#access-code'),
    codeFeedback: $('#code-feedback'),
    briefingName: $('#briefing-player-name'),
    startButton: $('#start-game-button'),
    timer: $('#timer-display'),
    caseCounter: $('#case-counter'),
    caseNumber: $('#case-number-label'),
    caseTitle: $('#case-title'),
    caseIntroduction: $('#case-introduction'),
    caseContent: $('#case-content'),
    feedback: $('#game-feedback'),
    correctCount: $('#correct-count'),
    incorrectCount: $('#incorrect-count'),
    progressText: $('#progress-text'),
    progressBar: $('#progress-bar'),
    progressContainer: $('#progress-bar-container'),
    sessionBadge: $('#session-badge'),
    audioToggle: $('#audio-toggle'),
    audioLabel: $('#audio-label'),
    resultName: $('#result-player-name'),
    resultCorrect: $('#result-correct'),
    resultTime: $('#result-time'),
    resultHearts: $('#result-hearts'),
    resultSkulls: $('#result-skulls'),
    resultStatus: $('#result-status'),
    resultCaseList: $('#result-case-list'),
    modal: $('#evidence-modal'),
    modalTitle: $('#evidence-modal-title'),
    modalContent: $('#evidence-modal-content'),
    closeModal: $('#close-evidence-modal'),
    toastContainer: $('#toast-container'),
    backToCase: $('#back-to-case-button')
};

const state = {
    playerName: '',
    playerSurname: '',
    currentCase: 0,
    timeRemaining: TOTAL_SECONDS,
    timerId: null,
    gameStarted: false,
    gameFinished: false,
    correct: 0,
    incorrect: 0,
    caseResults: Array(7).fill('pending'),
    attempts: Array(7).fill(0),
    signalBits: [0, 0, 0, 0],
    audioEnabled: false,
    audioContext: null
};

/* ------------------------------------------------------------
   DATOS DE LOS SIETE EXPEDIENTES
   Las conclusiones se limitan a lo que demuestran las pruebas.
   ------------------------------------------------------------ */

const cases = [
    {
        id: '01',
        title: 'LA ÚLTIMA LLAMADA',
        subtitle: 'La hora que no pudo haber visto',
        setting: 'MANSIÓN MONTENEGRO · 23:20',
        sceneIcon: '⌚',
        story: 'Durante una noche de tormenta, el empresario Adrián Montenegro, de 56 años, es encontrado sin vida en su despacho a las 23:20. Cuatro personas cercanas a él son interrogadas. Sus declaraciones contienen detalles sobre llamadas, visitas y horarios. Tu objetivo es detectar la afirmación imposible comparándola con los registros.',
        people: [
            { name: 'Valeria Montenegro', role: '27 · Hija', statement: 'Después de las 22:00 no volvió a entrar al despacho. Estuvo hablando por teléfono en la sala.' },
            { name: 'Nicolás Ferrer', role: '43 · Socio', statement: 'Se despidió de Adrián a las 22:05. Afirma que estaba perfectamente bien cuando salió.' },
            { name: 'Elena Duarte', role: '35 · Asistente', statement: 'Escuchó el teléfono del despacho sonar varias veces, pero no entró porque Adrián le pidió que no lo interrumpiera.' },
            { name: 'Gabriel Salvatierra', role: '51 · Amigo', statement: 'Se marchó a las 22:15 y recuerda perfectamente haber visto el reloj del despacho marcando esa misma hora.' }
        ],
        evidence: [
            { title: 'A · Registro telefónico', content: 'Llamada recibida y contestada a las 22:08. Duración: 47 segundos.', reading: 'Confirma actividad telefónica en el despacho, pero no identifica por sí sola quién estaba allí.' },
            { title: 'B · Cámara del despacho', content: 'Una persona entra al despacho a las 22:12. El rostro no es visible.', reading: 'Acredita una entrada, pero no permite identificar a la persona.' },
            { title: 'C · Reloj del despacho', content: 'El reloj estaba detenido a las 21:50. El personal de mantenimiento confirmó un fallo de batería.', reading: 'Hace imposible que el reloj mostrara las 22:15.' }
        ],
        question: '¿Qué persona miente sobre la hora que vio en el reloj del despacho?',
        options: [
            { key: 'A', text: 'Valeria Montenegro' },
            { key: 'B', text: 'Nicolás Ferrer' },
            { key: 'C', text: 'Elena Duarte' },
            { key: 'D', text: 'Gabriel Salvatierra' }
        ],
        answer: 'D',
        explanation: 'Gabriel Salvatierra afirma que vio el reloj marcando las 22:15. Sin embargo, el reloj estaba detenido a las 21:50 por un fallo de batería. La contradicción demuestra que Gabriel miente sobre ese detalle. No demuestra que haya causado la muerte ni que la persona captada por la cámara fuera Gabriel.',
        retryMessage: 'Esa declaración todavía no queda contradicha por la evidencia que revisaste. Compara cada afirmación con el registro del reloj.'
    },
    {
        id: '02',
        title: 'LA HABITACIÓN CERRADA',
        subtitle: 'El misterio de la habitación 407',
        setting: 'HOTEL BELLAVISTA · HABITACIÓN 407',
        sceneIcon: '▣',
        story: 'En el Hotel Bellavista, durante una noche lluviosa, Esteban Rivas, escritor, es encontrado inconsciente en la habitación 407 a las 23:40. La puerta parece cerrada desde dentro y la ventana está asegurada. Debes reconstruir cómo pudo quedar la habitación aparentemente sellada.',
        people: [{ name: 'Esteban Rivas', role: 'Víctima · Escritor', statement: 'Fue encontrado inconsciente dentro de la habitación 407 a las 23:40. Los materiales no identifican a un autor; la investigación se centra en cómo pudo cerrarse la habitación.' }],
        evidence: [
            { title: 'A · Puerta y cerradura', content: 'La cerradura no presenta daños. El registro electrónico muestra una última apertura a las 23:18. El hotel utiliza un mecanismo de cierre automático cuando la puerta se cierra.', reading: 'La puerta puede cerrarse después de que alguien salga, sin que otra persona la bloquee desde dentro.' },
            { title: 'B · Ventana', content: 'La ventana estaba asegurada desde dentro. El polvo del marco no presenta marcas recientes.', reading: 'Descarta razonablemente una salida por la ventana.' },
            { title: 'C · Escritorio', content: 'Hay un vaso derramado y una llave pequeña de un antiguo armario del hotel. La llave no corresponde a la habitación 407.', reading: 'La llave es un elemento distractor; no abre la puerta de la habitación.' },
            { title: 'D · Alfombra y tarjeta', content: 'Se encontró una tarjeta magnética bajo la alfombra. El sistema registra que la tarjeta abrió la habitación 407 a las 23:18.', reading: 'Confirma el uso de una tarjeta, pero no identifica por sí sola a quien la portaba.' }
        ],
        question: '¿Qué explicación encaja con todos los registros?',
        options: [
            { key: 'A', text: 'Escapó por la ventana usando una cuerda.' },
            { key: 'B', text: 'Salió usando una copia de llave.' },
            { key: 'C', text: 'Nunca estuvo dentro de la habitación.' },
            { key: 'D', text: 'Salió por la puerta antes de que se cerrara automáticamente.' },
            { key: 'E', text: 'Usó una entrada de servicio oculta detrás del mueble.' },
            { key: 'F', text: 'Alguien manipuló la cerradura desde fuera.' }
        ],
        answer: 'D',
        explanation: 'La tarjeta abrió la habitación a las 23:18. La cerradura no estaba dañada y la puerta se cierra automáticamente cuando se deja de empujar. La explicación compatible es que alguien salió por la puerta y esta se cerró después. Las pruebas no identifican quién salió ni demuestran quién causó el incidente.',
        retryMessage: 'Revisa la ventana, la cerradura y el registro de la tarjeta. La explicación debe funcionar sin inventar una entrada secreta ni una llave duplicada.'
    },
    {
        id: '03',
        title: 'CINCO MINUTOS DE DIFERENCIA',
        subtitle: 'El reloj adelantado de Blackwood',
        setting: 'ESTACIÓN BLACKWOOD · 21:00',
        sceneIcon: '◷',
        story: 'En la estación ferroviaria antigua de Blackwood desaparece un maletín con documentos confidenciales durante un viaje nocturno. Cinco personas describen lo que hicieron. El reloj de la estación estaba adelantado exactamente cinco minutos y esa diferencia es la clave para reconstruir la cronología.',
        people: [
            { name: 'Marcos Vidal', role: '46 · Conductor', statement: 'El tren llegó a Blackwood exactamente a las 21:30. No abandonó la cabina hasta que se detuvo completamente.' },
            { name: 'Laura Méndez', role: '29 · Pasajera', statement: 'Vio el maletín junto a la puerta del último vagón a las 21:10, hora oficial.' },
            { name: 'Daniel Cruz', role: '34 · Revisor', statement: 'A las 21:25, según el reloj de la estación, revisaba boletos del segundo vagón. Todavía no habían llegado.' },
            { name: 'Sergio Molina', role: '39 · Encargado de equipaje', statement: 'Recibió a las 21:15, hora oficial, una notificación de traslado del maletín al compartimento de equipaje.' },
            { name: 'Andrés Vega', role: '51 · Guardia', statement: 'Según el reloj de la estación, eran las 21:28 cuando vio a una persona bajar del último vagón con un maletín negro.' }
        ],
        evidence: [
            { title: 'A · Registro oficial', content: 'Llegada oficial del tren: 21:30. Apertura de puertas: 21:31.', reading: 'Es la referencia de hora oficial.' },
            { title: 'B · Cámara del andén', content: 'A las 21:28 oficiales, el tren todavía estaba en movimiento.', reading: 'Impide que alguien hubiera bajado del tren en ese instante.' },
            { title: 'C · Registro de equipaje', content: 'El traslado del maletín al compartimento de equipaje se registra a las 21:15 oficiales.', reading: 'Debe compararse con la observación de Laura, fijada en la versión final a las 21:10 oficiales.' },
            { title: 'D · Reloj de estación', content: 'El reloj de la estación estaba adelantado exactamente cinco minutos.', reading: 'Toda hora leída en ese reloj debe convertirse restando cinco minutos.' }
        ],
        question: '¿Qué declaración es imposible después de corregir el reloj?',
        options: [
            { key: 'A', text: 'Marcos Vidal' },
            { key: 'B', text: 'Laura Méndez' },
            { key: 'C', text: 'Daniel Cruz' },
            { key: 'D', text: 'Sergio Molina' },
            { key: 'E', text: 'Andrés Vega' },
            { key: 'F', text: 'Ninguno de ellos' }
        ],
        answer: 'E',
        explanation: 'Andrés afirma que vio bajar a una persona cuando el reloj de la estación marcaba 21:28. Como el reloj estaba adelantado cinco minutos, la hora oficial era 21:23. La cámara demuestra que a las 21:28 oficiales el tren todavía estaba en movimiento; por tanto, también lo estaba a las 21:23. La declaración de Andrés es imposible. Esto no demuestra que haya robado el maletín.',
        retryMessage: 'No olvides corregir cinco minutos a cada lectura del reloj de la estación. Compara la hora convertida con el registro de la cámara.',
        clockTable: [
            ['21:15', '21:10'], ['21:20', '21:15'], ['21:25', '21:20'],
            ['21:28', '21:23'], ['21:30', '21:25'], ['21:35', '21:30']
        ]
    },
    {
        id: '04',
        title: 'EL SECRETO DEL FARO',
        subtitle: 'Una señal en medio de la tormenta',
        setting: 'ISLA DE SAN TELMO · FARO ANTIGUO',
        sceneIcon: '☼',
        story: 'En la isla de San Telmo, durante una tormenta, el faro antiguo deja de emitir su señal habitual durante siete minutos. Cuando vuelve a funcionar, el mecanismo emite una secuencia inusual de destellos. Cuatro personas relacionadas con el faro ayudan a reconstruir el significado de la señal.',
        people: [
            { name: 'Tomás Aranda', role: 'Encargado del faro', statement: 'Conoce el funcionamiento habitual del mecanismo de iluminación.' },
            { name: 'Clara Montes', role: 'Investigadora marítima', statement: 'Participa en la reconstrucción de la señal observada.' },
            { name: 'Julián Rivas', role: 'Técnico eléctrico', statement: 'Revisa el mecanismo después de la interrupción.' },
            { name: 'Elena Vidal', role: 'Historiadora', statement: 'Aporta el registro antiguo que explica el sistema de señales.' }
        ],
        evidence: [
            { title: 'A · Mecanismo', content: 'El faro emite destellos largos y cortos.', reading: 'La señal se compone de dos tipos de destello.' },
            { title: 'B · Registro antiguo', content: 'El registro explica que los destellos representan valores binarios.', reading: 'La secuencia debe traducirse a una serie de 1 y 0.' },
            { title: 'C · Libreta de señales', content: 'Largo = 1. Corto = 0. La lectura se realiza de izquierda a derecha.', reading: 'Se debe conservar el orden original de los cuatro destellos.' },
            { title: 'D · Secuencia reconstruida', content: 'Largo – Corto – Corto – Largo.', reading: 'Con las reglas documentadas, la conversión produce cuatro bits.' }
        ],
        question: '¿Qué secuencia binaria corresponde a los cuatro destellos?',
        options: [
            { key: 'A', text: '1001' },
            { key: 'B', text: '1010' },
            { key: 'C', text: '0110' },
            { key: 'D', text: '1100' },
            { key: 'E', text: '0011' },
            { key: 'F', text: '0101' }
        ],
        answer: 'A',
        explanation: 'La libreta establece que un destello largo equivale a 1 y uno corto equivale a 0. La secuencia largo–corto–corto–largo se convierte, de izquierda a derecha, en 1–0–0–1. El resultado es 1001. No hay que atribuirle otro significado secreto.',
        retryMessage: 'Consulta la libreta: largo equivale a 1 y corto equivale a 0. Conserva el orden de izquierda a derecha.'
    },
    {
        id: '05',
        title: 'LA ÚLTIMA NOTA',
        subtitle: 'El camerino del Teatro Imperial',
        setting: 'TEATRO IMPERIAL · NOCHE DE ESTRENO',
        sceneIcon: '♫',
        story: 'Durante la noche de estreno en el Teatro Imperial, el cantante de ópera Alejandro Santoro, de 42 años, es encontrado sin vida en su camerino a las 23:05. El informe ficticio establece una ventana relevante entre las 20:10 y las 20:25. Debes comparar las declaraciones de seis personas con los registros del teatro.',
        people: [
            { name: 'Ricardo Valmont', role: '48 · Representante', statement: 'Discutió con Alejandro por un contrato. Dice que se marchó antes de la función y que no volvió al camerino.' },
            { name: 'Isabella Moretti', role: '31 · Cantante rival', statement: 'Tenía rivalidad profesional. Afirma que estuvo preparándose para su presentación.' },
            { name: 'Thomas Bellini', role: '55 · Pianista', statement: 'Su amistad con Alejandro se había deteriorado. Dice que no tenía razones para hacerle daño.' },
            { name: 'Victoria Laurent', role: '29 · Asistente', statement: 'Organizaba documentos de la presentación y afirma que apenas habló con Alejandro.' },
            { name: 'Charles Beaumont', role: '61 · Director', statement: 'Tenía presión económica. Afirma que permaneció en la sala de control durante los preparativos.' },
            { name: 'Daniel Foster', role: '38 · Periodista', statement: 'Buscaba una entrevista. Afirma que esperó una oportunidad para hablar con Alejandro.' }
        ],
        evidence: [
            { title: 'A · Oficina administrativa', content: 'Victoria permanece en una revisión supervisada entre las 20:08 y las 20:27.', reading: 'La sitúa fuera del camerino durante la ventana relevante.' },
            { title: 'B · Registro de salida', content: 'Daniel sale del teatro a las 20:09. El registro y la cámara exterior coinciden.', reading: 'No estaba en el teatro entre las 20:10 y las 20:25.' },
            { title: 'C · Grabación del escenario', content: 'Isabella y Thomas aparecen en el escenario o área de presentación durante toda la ventana 20:10–20:25.', reading: 'Sus ubicaciones quedan corroboradas durante ese intervalo.' },
            { title: 'D · Registro de control', content: 'Charles permanece en la sala de control entre las 20:10 y las 20:25.', reading: 'No contradice su declaración para la ventana relevante.' },
            { title: 'E · Tarjeta de acceso', content: 'La tarjeta de Ricardo registra una entrada al camerino a las 20:18.', reading: 'Contradice su afirmación de que ya se había marchado y no volvió.' },
            { title: 'F · Fotografía del corredor', content: 'Una fotografía de las 20:19 muestra a Ricardo dirigiéndose al camerino.', reading: 'Corrobora que Ricardo estaba en el corredor.' },
            { title: 'G · Fotografía interior autenticada', content: 'Una imagen interior de las 20:20 muestra a Ricardo dejando un estuche identificable sobre el escritorio.', reading: 'Lo vincula directamente con el objeto investigado.' },
            { title: 'H · Estuche recuperado', content: 'El estuche recuperado presenta el mismo número de serie y una marca singular que aparecen en la fotografía.', reading: 'Autentica que el objeto fotografiado es el mismo que se recuperó.' },
            { title: 'I · Informe ficticio', content: 'El informe indica que el contenido del estuche recuperado estaba relacionado con el caso. No se incluyen sustancias, cantidades ni procedimientos.', reading: 'La evidencia material autentificada conecta a Ricardo con el objeto investigado.' }
        ],
        question: '¿Quién es el responsable señalado por la cadena de evidencias?',
        options: [
            { key: 'A', text: 'Ricardo Valmont' },
            { key: 'B', text: 'Isabella Moretti' },
            { key: 'C', text: 'Thomas Bellini' },
            { key: 'D', text: 'Victoria Laurent' },
            { key: 'E', text: 'Charles Beaumont' },
            { key: 'F', text: 'Daniel Foster' }
        ],
        answer: 'A',
        explanation: 'Ricardo declaró que se marchó antes de la función y que no volvió al camerino. Sin embargo, su tarjeta registra una entrada a las 20:18, una fotografía lo sitúa en el corredor a las 20:19 y una imagen interior autenticada lo muestra dejando el estuche a las 20:20. El estuche recuperado coincide por número de serie y marca singular, y el informe ficticio vincula su contenido con el caso. La conclusión se apoya en esa cadena de evidencias, sin describir sustancias ni procedimientos.',
        retryMessage: 'Compara las declaraciones con la ventana 20:10–20:25. Busca quién contradice su propia coartada y aparece relacionado con el estuche autenticado.'
    },
    {
        id: '06',
        title: 'LA COARTADA IMPOSIBLE',
        subtitle: 'El diamante del Museo Bellmont',
        setting: 'MUSEO BELLMONT · 21:30',
        sceneIcon: '◇',
        story: 'A las 21:30 se reporta el robo de un valioso diamante durante una exposición privada en el Museo Bellmont. Cinco empleados aseguran haber permanecido en distintas zonas del edificio. Compara sus declaraciones con cámaras, accesos y el intervalo estimado del robo: 21:25–21:35.',
        people: [
            { name: 'Alejandro Torres', role: '34 · Guardia', statement: 'Dice vigilar la entrada principal de 21:15 a 21:45. El registro lo muestra entrando a la zona de vigilancia a las 21:12.' },
            { name: 'Camila Ríos', role: '29 · Restauradora', statement: 'Afirma que estuvo en el laboratorio de 21:10 a 21:35 sin salir. Las cámaras la muestran entrando a las 21:16, saliendo a las 21:24 y en el corredor público a las 21:29.' },
            { name: 'Martín Salcedo', role: '41 · Técnico', statement: 'Dice revisar el sistema eléctrico en el sótano desde las 21:10. Su tarjeta registra acceso a las 21:11 y un sensor confirma su presencia durante el intervalo crítico.' },
            { name: 'Valeria Montes', role: '26 · Recepcionista', statement: 'Dice atender una llamada en recepción de 21:20 a 21:40. El registro telefónico y la cámara la ubican allí.' },
            { name: 'Diego Fuentes', role: '38 · Inventario', statement: 'Dice organizar documentos en el almacén de 21:10 a 21:35. El acceso y la cámara interior lo muestran allí durante el intervalo crítico.' }
        ],
        evidence: [
            { title: 'A · Registro de cámaras', content: 'Alejandro entra a vigilancia a las 21:12. Camila entra al laboratorio a las 21:16, sale a las 21:24 y aparece en el corredor público a las 21:29. Martín, Valeria y Diego aparecen en sus áreas respectivas durante el intervalo.', reading: 'La salida de Camila y su aparición en el corredor contradicen su afirmación de permanencia continua.' },
            { title: 'B · Registro de accesos', content: 'El sistema de tarjetas funcionó correctamente, sin fallos ni accesos duplicados. Martín accede al sótano a las 21:11 y Diego al almacén a las 21:13.', reading: 'Los registros corroboran las ubicaciones de Martín y Diego.' },
            { title: 'C · Informe de investigación', content: 'El robo ocurrió entre las 21:25 y las 21:35. El diamante se detectó desaparecido a las 21:30.', reading: 'La contradicción debe ocurrir dentro de esta ventana temporal.' }
        ],
        question: '¿Qué empleado ofrece una coartada incompatible con los registros?',
        options: [
            { key: 'A', text: 'Alejandro Torres' },
            { key: 'B', text: 'Camila Ríos' },
            { key: 'C', text: 'Martín Salcedo' },
            { key: 'D', text: 'Valeria Montes' },
            { key: 'E', text: 'Diego Fuentes' }
        ],
        answer: 'B',
        maxAttempts: 3,
        hints: [
            'Primera pista: revisa con atención el intervalo del robo, entre las 21:25 y las 21:35.',
            'Segunda pista: compara la afirmación de permanencia continua en el laboratorio con las cámaras.'
        ],
        explanation: 'Camila afirma que no salió del laboratorio entre las 21:10 y las 21:35. Sin embargo, la cámara registra su salida a las 21:24 y su presencia en el corredor público a las 21:29, dentro del intervalo del robo. La evidencia identifica a quien miente sobre su ubicación; no demuestra automáticamente que Camila haya sustraído el diamante.',
        retryMessage: 'La coartada que elegiste no contradice los registros disponibles. Revisa las cámaras durante el intervalo crítico.'
    },
    {
        id: '07',
        title: 'EL INVENTARIO PERDIDO',
        subtitle: 'El objeto sustituido del Museo Bellmont',
        setting: 'MUSEO BELLMONT · COLECCIÓN PRIVADA',
        sceneIcon: '▤',
        story: 'Durante una inspección en el Museo Bellmont, las autoridades descubren que varios objetos de una colección privada pudieron ser manipulados. Los códigos y nombres coinciden con el inventario original, pero una comparación física revela que uno de los objetos no es el original.',
        people: [{ name: 'Encargado del inventario', role: 'Responsable del registro', statement: 'Afirma que todos los objetos permanecen en su lugar y que los códigos y nombres coinciden con el inventario.' }],
        evidence: [
            { title: 'A · Fotografía anterior', content: 'Una fotografía previa muestra los cinco objetos. Al ampliar el medallón, se aprecia una pequeña estrella grabada en la parte posterior.', reading: 'Confirma un detalle visual del medallón original.' },
            { title: 'B · Informe de restauración', content: 'El medallón original tenía tres rasgos: una estrella grabada, un pequeño rasguño en el borde izquierdo y una marca de fabricación posterior. El rasguño era una marca de identificación que no debía repararse.', reading: 'Define tres rasgos identificadores del objeto original.' },
            { title: 'C · Inspección actual', content: 'El medallón actual conserva la estrella y la misma marca de fabricación, pero no presenta el rasguño izquierdo.', reading: 'El objeto actual no coincide completamente con el original.' },
            { title: 'D · Registro de conservación', content: 'El registro posterior a la fotografía confirma que el medallón no fue restaurado ni pulido y que no hubo intervención autorizada.', reading: 'Descarta que el rasguño haya desaparecido por una restauración legítima.' }
        ],
        inventory: [
            { code: 'A-104', name: 'Reloj antiguo', description: 'Reloj de bolsillo dorado.' },
            { code: 'B-208', name: 'Cámara fotográfica', description: 'Cámara negra de colección.' },
            { code: 'C-315', name: 'Pluma estilográfica', description: 'Pluma plateada.' },
            { code: 'D-421', name: 'Brújula antigua', description: 'Brújula de latón.' },
            { code: 'E-509', name: 'Medallón', description: 'Medallón de plata.' }
        ],
        question: '¿Qué objeto fue sustituido?',
        options: [
            { key: 'A', text: 'A-104 · Reloj antiguo' },
            { key: 'B', text: 'B-208 · Cámara fotográfica' },
            { key: 'C', text: 'C-315 · Pluma estilográfica' },
            { key: 'D', text: 'D-421 · Brújula antigua' },
            { key: 'E', text: 'E-509 · Medallón' }
        ],
        answer: 'E',
        maxAttempts: 3,
        hints: [
            'Primera pista: no te fijes únicamente en el nombre y el código; compara las características físicas.',
            'Segunda pista: busca el detalle del medallón original que ya no aparece en el ejemplar actual.'
        ],
        explanation: 'El medallón original tenía tres rasgos documentados: estrella, rasguño izquierdo y marca de fabricación. El ejemplar actual conserva dos, pero carece del rasguño. El registro de conservación confirma que no fue restaurado ni pulido. Por eso, aunque conserva el código y la apariencia general, el medallón actual no es el original.',
        retryMessage: 'Los códigos y nombres coinciden. La solución está en comparar los rasgos físicos documentados.'
    }
];
/* ------------------------------------------------------------
   ESTILOS COMPLEMENTARIOS PARA LOS COMPONENTES DINÁMICOS
   El estilo general continúa en css/style.css.
   ------------------------------------------------------------ */

function installDynamicStyles() {
    if ($('#dynamic-case-styles')) return;

    const style = document.createElement('style');
    style.id = 'dynamic-case-styles';
    style.textContent = `
        .case-scene-banner{position:relative;min-height:145px;margin-bottom:27px;padding:24px;display:flex;align-items:center;gap:20px;overflow:hidden;border:1px solid rgba(255,255,255,.09);background:radial-gradient(circle at 80% 50%,rgba(165,28,43,.2),transparent 40%),linear-gradient(110deg,#151519,#080809)}
        .case-scene-symbol{width:76px;height:76px;flex:0 0 76px;display:grid;place-items:center;border:1px solid rgba(177,38,54,.48);background:rgba(115,18,31,.14);font-family:Georgia,serif;font-size:42px;color:#d3a9a9;box-shadow:0 0 35px rgba(165,28,43,.12)}
        .case-scene-meta{font-size:9px;letter-spacing:2px;color:#bc626c;margin-bottom:9px}.case-scene-title{font-family:Georgia,serif;font-size:clamp(19px,3vw,27px);font-weight:normal;letter-spacing:1px}.case-story-card,.case-section-card{margin:22px 0;padding:22px;background:rgba(255,255,255,.025);border:1px solid rgba(255,255,255,.085)}
        .case-section-title{display:flex;align-items:center;gap:12px;margin:27px 0 14px;font-size:10px;letter-spacing:2px;color:#d7caca}.case-section-title:before{content:'';width:23px;height:1px;background:#a51c2b}.case-story-card p,.case-section-card p{font-size:12px;line-height:1.85;color:#c0b9ba}
        .profile-grid,.evidence-grid,.answer-grid,.inventory-grid,.hotspot-grid,.timeline-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.profile-card,.evidence-card,.inventory-card,.timeline-card{min-width:0;padding:17px;background:linear-gradient(145deg,rgba(255,255,255,.045),rgba(255,255,255,.012));border:1px solid rgba(255,255,255,.09)}
        .profile-top,.evidence-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px}.profile-index,.evidence-index{color:#bd5866;font-size:9px;letter-spacing:1px}.profile-card h4,.inventory-card h4{font-family:Georgia,serif;font-size:17px;font-weight:normal;margin:4px 0 6px;color:#f0e9e8}.profile-role{font-size:9px;color:#b46a72;letter-spacing:1px}.profile-card p,.evidence-card p,.inventory-card p,.timeline-card p{font-size:11px;line-height:1.7;color:#bcb5b5}
        .evidence-card{display:flex;flex-direction:column;gap:11px}.evidence-card h4{font-size:11px;letter-spacing:.6px;color:#eee}.evidence-card button,.small-action{margin-top:auto;align-self:flex-start;padding:9px 12px;background:#171316;border:1px solid rgba(165,28,43,.5);color:#e3cfd1;font-size:9px;letter-spacing:1px}.evidence-card button:hover,.small-action:hover{background:#4c111b;border-color:#a51c2b}
        .answer-grid{grid-template-columns:repeat(2,minmax(0,1fr));margin-top:17px}.answer-button{display:flex;gap:12px;align-items:center;text-align:left;min-height:55px;padding:13px;background:#141316;border:1px solid rgba(255,255,255,.1);color:#ded7d7;font-size:11px;line-height:1.5}.answer-button .answer-key{width:26px;height:26px;flex:0 0 26px;display:grid;place-items:center;background:#281016;color:#e9a5ad;border:1px solid rgba(165,28,43,.5);font-size:10px}.answer-button:hover{background:#281116;border-color:#a51c2b}.answer-button:disabled{opacity:.45}
        .case-question{margin:30px 0 10px;font-family:Georgia,serif;font-size:clamp(19px,3vw,25px);font-weight:normal;line-height:1.45;color:#f0e9e8}.case-instruction{font-size:11px;color:#9e9698;line-height:1.7}.case-note{margin-top:15px;padding:13px 15px;border-left:2px solid #8c2634;background:rgba(165,28,43,.07);font-size:10px;line-height:1.7;color:#c9babb}
        .room-map{position:relative;min-height:210px;padding:18px;display:grid;grid-template-columns:1fr 1fr;gap:12px;border:1px solid rgba(255,255,255,.1);background:linear-gradient(135deg,#18191c,#0b0b0d)}.hotspot-button{min-height:74px;border:1px solid rgba(177,38,54,.35);background:rgba(7,7,8,.72);color:#ddd;display:flex;flex-direction:column;justify-content:center;gap:7px;font-size:10px;letter-spacing:1px}.hotspot-button span{font-family:Georgia,serif;font-size:22px;color:#c86a75}.hotspot-button:hover{background:rgba(125,20,36,.2);border-color:#b72a3e}
        .clock-converter{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:14px 0;padding:16px;background:#09090b;border:1px solid rgba(255,255,255,.08)}.clock-converter input{width:100px;padding:10px;background:#151518;border:1px solid #554047;color:white}.clock-result{font-family:Georgia,serif;font-size:22px;color:#e2b2b7}.conversion-table{width:100%;border-collapse:collapse;margin-top:15px;font-size:11px}.conversion-table th,.conversion-table td{text-align:left;padding:10px;border-bottom:1px solid rgba(255,255,255,.08)}.conversion-table th{color:#bd6974;font-size:9px;letter-spacing:1px}
        .signal-panel{padding:18px;background:#090a0d;border:1px solid rgba(255,255,255,.1)}.signal-slots{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:15px 0}.signal-slot{min-height:94px;background:#151518;border:1px solid rgba(255,255,255,.12);color:#eee;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}.signal-slot .signal-light{width:12px;height:36px;border-radius:8px;background:#59616d;box-shadow:0 0 8px rgba(255,255,255,.1)}.signal-slot.is-long .signal-light{height:56px;background:#f0d18a;box-shadow:0 0 20px rgba(240,209,138,.55)}.signal-slot small{font-size:8px;letter-spacing:1px;color:#c9c0c0}.signal-binary{font-family:monospace;font-size:25px;letter-spacing:9px;color:#e0c4c7;text-align:center;padding:10px}.signal-controls{display:flex;gap:10px;flex-wrap:wrap}.signal-pulse{animation:signalFlash .8s ease 2}@keyframes signalFlash{50%{filter:brightness(2.2);box-shadow:0 0 25px rgba(230,205,140,.5)}}
        .timeline-track{position:relative;margin:15px 0;padding:15px;border:1px solid rgba(255,255,255,.09);background:#101014}.timeline-event{display:flex;gap:14px;align-items:flex-start;padding:12px 5px;border-bottom:1px solid rgba(255,255,255,.07)}.timeline-event:last-child{border-bottom:0}.timeline-time{min-width:66px;color:#d28b93;font-family:Georgia,serif;font-size:15px}.timeline-event p{font-size:10px;line-height:1.6;color:#c4bdbd}.timeline-window{margin:12px 0;padding:12px;border:1px dashed rgba(190,48,65,.5);color:#d9a9ae;font-size:10px;letter-spacing:1px}
        .inventory-card{text-align:left}.inventory-card .object-mark{height:75px;display:grid;place-items:center;margin-bottom:12px;background:radial-gradient(circle,rgba(174,47,65,.18),transparent 68%);font-family:Georgia,serif;font-size:31px;color:#d8c4c5}.inventory-code{font-family:monospace;font-size:9px;letter-spacing:1px;color:#c46b76}.inventory-comparison{display:grid;grid-template-columns:1fr 1fr;gap:12px}.inventory-column h4{font-size:10px;letter-spacing:1px;color:#cb7b84;margin-bottom:10px}.inventory-row{padding:10px;margin:7px 0;background:#111115;border:1px solid rgba(255,255,255,.07);font-size:10px;color:#d3caca}.inventory-row strong{display:block;color:#d88a94;margin-bottom:4px;font-family:monospace}.reveal-panel{margin-top:23px;padding:20px;border:1px solid rgba(165,28,43,.38);background:rgba(165,28,43,.07);animation:revealIn .5s ease}.reveal-panel h3{font-family:Georgia,serif;font-size:22px;font-weight:normal;margin-bottom:12px}.reveal-panel p{font-size:11px;line-height:1.8;color:#d4c7c8}.reveal-panel .result-symbol{font-size:27px;margin-bottom:7px}.case-complete-actions{margin-top:18px;display:flex;justify-content:flex-end}.case-complete-actions button{min-width:200px;padding:14px 18px;background:#741826;border:1px solid #ad2c3d;color:white;font-size:10px;letter-spacing:1.3px}
        .attempt-note{margin-top:12px;font-size:10px;color:#b99b9e}.attempt-note strong{color:#e6c7ca}.result-pill{padding:7px 10px;border:1px solid rgba(255,255,255,.1);font-size:9px;color:#c9c0c0}.result-pill.correct{border-color:rgba(203,69,92,.55);color:#f09aaa}.result-pill.failed{border-color:rgba(160,160,160,.3);color:#aaa}
        @media(max-width:650px){.profile-grid,.evidence-grid,.answer-grid{grid-template-columns:1fr}.case-scene-banner{min-height:115px;padding:16px}.case-scene-symbol{width:55px;height:55px;flex-basis:55px;font-size:30px}.room-map{gap:8px;padding:10px}.hotspot-button{min-height:65px;font-size:9px}.inventory-comparison{grid-template-columns:1fr}.signal-slots{gap:6px}.signal-slot{min-height:82px}.signal-binary{letter-spacing:5px}.clock-converter{align-items:stretch}.clock-converter input{flex:1}.case-complete-actions button{width:100%}}
    `;
    document.head.appendChild(style);
}

/* ------------------------------------------------------------
   UTILIDADES
   ------------------------------------------------------------ */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
}

function showScreen(screenName) {
    $$('.screen').forEach((screen) => {
        const active = screen.dataset.screen === screenName;
        screen.classList.toggle('is-active', active);
        screen.hidden = !active;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function formatTime(seconds) {
    const safe = Math.max(0, seconds);
    const minutes = Math.floor(safe / 60);
    const remainder = safe % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.textContent = message;
    elements.toastContainer.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3500);
}

function updateScoreboard() {
    elements.correctCount.textContent = state.correct;
    elements.incorrectCount.textContent = state.incorrect;

    const completed = state.caseResults.filter((result) => result !== 'pending').length;
    elements.progressText.textContent = `${completed} DE 7 COMPLETADOS`;
    elements.progressBar.style.width = `${(completed / 7) * 100}%`;
    elements.progressContainer.setAttribute('aria-valuenow', String(completed));
}

function getCurrentCase() {
    return cases[state.currentCase];
}

function getCaseAttemptsLeft() {
    const current = getCurrentCase();
    if (!current.maxAttempts) return null;
    return Math.max(0, current.maxAttempts - state.attempts[state.currentCase]);
}

/* ------------------------------------------------------------
   AUDIO SENCILLO CON WEB AUDIO API
   El audio solo se reproduce tras activar el botón de sonido.
   ------------------------------------------------------------ */

function getAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!state.audioContext) state.audioContext = new AudioContextClass();
    if (state.audioContext.state === 'suspended') state.audioContext.resume();
    return state.audioContext;
}

function playTone(type = 'click') {
    if (!state.audioEnabled) return;
    const context = getAudioContext();
    if (!context) return;

    const settings = {
        click: { frequency: 440, duration: 0.055, wave: 'sine', volume: 0.035 },
        success: { frequency: 660, duration: 0.18, wave: 'triangle', volume: 0.06 },
        error: { frequency: 155, duration: 0.22, wave: 'sawtooth', volume: 0.035 },
        unlock: { frequency: 520, duration: 0.28, wave: 'sine', volume: 0.05 }
    }[type];

    if (!settings) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = settings.wave;
    oscillator.frequency.setValueAtTime(settings.frequency, context.currentTime);
    gain.gain.setValueAtTime(settings.volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + settings.duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + settings.duration);
}

function toggleAudio() {
    state.audioEnabled = !state.audioEnabled;
    elements.audioToggle.setAttribute('aria-pressed', String(state.audioEnabled));
    elements.audioLabel.textContent = state.audioEnabled ? 'SONIDO ACTIVADO' : 'SONIDO DESACTIVADO';
    elements.audioToggle.classList.toggle('is-enabled', state.audioEnabled);
    if (state.audioEnabled) {
        getAudioContext();
        playTone('unlock');
    }
}

/* ------------------------------------------------------------
   REGISTRO Y CÓDIGO SECRETO
   ------------------------------------------------------------ */

function handleIdentity(event) {
    event.preventDefault();
    const name = elements.name.value.trim().replace(/\s+/g, ' ');
    const surname = elements.surname.value.trim().replace(/\s+/g, ' ');

    if (name.length < 2 || surname.length < 2) {
        showToast('Escribe un nombre y un apellido válidos.');
        return;
    }

    state.playerName = name;
    state.playerSurname = surname;
    elements.briefingName.textContent = `${name} ${surname}`;
    elements.codeFeedback.textContent = '';
    elements.accessCode.value = '';
    showScreen('access');
    playTone('click');
}

function normalizeCode(value) {
    return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').toUpperCase();
}

function handleSecretCode(event) {
    event.preventDefault();
    const entered = normalizeCode(elements.accessCode.value);

    if (entered === SECRET_CODE) {
        elements.codeFeedback.textContent = 'AUTORIZACIÓN CONFIRMADA';
        elements.codeFeedback.style.color = '#d77c88';
        elements.briefingName.textContent = `${state.playerName} ${state.playerSurname}`;
        showScreen('briefing');
        playTone('success');
    } else {
        elements.codeFeedback.textContent = 'CÓDIGO INCORRECTO. VERIFICA LA PALABRA SECRETA.';
        elements.codeFeedback.style.color = '#db6975';
        elements.accessCode.value = '';
        elements.accessCode.focus();
        playTone('error');
    }
}
/* ------------------------------------------------------------
   TEMPORIZADOR GLOBAL DE 15 MINUTOS
   ------------------------------------------------------------ */

function startGame() {
    if (state.gameStarted || state.gameFinished) return;
    state.gameStarted = true;
    state.timeRemaining = TOTAL_SECONDS;
    state.currentCase = 0;
    elements.sessionBadge.hidden = false;
    showScreen('game');
    renderCurrentCase();
    updateTimerDisplay();
    state.timerId = window.setInterval(() => {
        state.timeRemaining -= 1;
        updateTimerDisplay();
        if (state.timeRemaining <= 0) finishGame('time');
    }, 1000);
    playTone('unlock');
}

function updateTimerDisplay() {
    elements.timer.textContent = formatTime(state.timeRemaining);
    elements.timer.classList.toggle('is-warning', state.timeRemaining <= 60);
}

function stopTimer() {
    if (state.timerId !== null) {
        window.clearInterval(state.timerId);
        state.timerId = null;
    }
}

/* ------------------------------------------------------------
   RENDERIZADO COMÚN DE LOS EXPEDIENTES
   ------------------------------------------------------------ */

function renderPeople(people) {
    return `
        <div class="profile-grid">
            ${people.map((person, index) => `
                <article class="profile-card">
                    <div class="profile-top">
                        <span class="profile-index">PERSONA ${String(index + 1).padStart(2, '0')}</span>
                        <span class="profile-role">${escapeHTML(person.role)}</span>
                    </div>
                    <h4>${escapeHTML(person.name)}</h4>
                    <p>${escapeHTML(person.statement)}</p>
                </article>
            `).join('')}
        </div>
    `;
}

function renderEvidence(evidence) {
    return `
        <div class="evidence-grid">
            ${evidence.map((item, index) => `
                <article class="evidence-card">
                    <div class="evidence-top">
                        <span class="evidence-index">PRUEBA ${String(index + 1).padStart(2, '0')}</span>
                    </div>
                    <h4>${escapeHTML(item.title)}</h4>
                    <p>${escapeHTML(item.content)}</p>
                    <button type="button" data-action="open-evidence" data-evidence-index="${index}">AMPLIAR DOCUMENTO ↗</button>
                </article>
            `).join('')}
        </div>
    `;
}

function renderAnswers(current) {
    return `
        <h3 class="case-question">${escapeHTML(current.question)}</h3>
        <p class="case-instruction">Selecciona una respuesta. Puedes volver a revisar las declaraciones y evidencias antes de decidir.</p>
        <div class="answer-grid">
            ${current.options.map((option) => `
                <button type="button" class="answer-button" data-action="answer" data-answer="${escapeHTML(option.key)}">
                    <span class="answer-key">${escapeHTML(option.key)}</span>
                    <span>${escapeHTML(option.text)}</span>
                </button>
            `).join('')}
        </div>
    `;
}

function renderSceneHeader(current) {
    return `
        <div class="case-scene-banner">
            <div class="case-scene-symbol" aria-hidden="true">${current.sceneIcon || '⌕'}</div>
            <div>
                <div class="case-scene-meta">${escapeHTML(current.setting)}</div>
                <h3 class="case-scene-title">${escapeHTML(current.subtitle)}</h3>
            </div>
        </div>
        <div class="case-story-card">
            <div class="case-section-title">RESUMEN DEL INCIDENTE</div>
            <p>${escapeHTML(current.story)}</p>
        </div>
    `;
}

function renderCommonSections(current) {
    const peopleTitle = current.id === '02' ? 'PERSONA Y ELEMENTOS DEL CASO' : 'PERSONAJES Y DECLARACIONES';
    return `
        <section>
            <div class="case-section-title">${peopleTitle}</div>
            ${renderPeople(current.people)}
        </section>
        <section>
            <div class="case-section-title">MESA DE EVIDENCIAS · ${current.evidence.length} DOCUMENTOS</div>
            ${renderEvidence(current.evidence)}
        </section>
    `;
}

function renderCaseSpecificTools(index, current) {
    if (index === 1) return renderRoomInspection();
    if (index === 2) return renderClockTools(current);
    if (index === 3) return renderLighthouseTools();
    if (index === 4) return renderTheatreTimeline();
    if (index === 5) return renderMuseumTimeline();
    if (index === 6) return renderInventory(current);
    return '';
}

function renderRoomInspection() {
    const items = [
        { icon: '▣', name: 'PUERTA', evidence: 0 },
        { icon: '◇', name: 'VENTANA', evidence: 1 },
        { icon: '▤', name: 'ESCRITORIO', evidence: 2 },
        { icon: '▱', name: 'ALFOMBRA', evidence: 3 }
    ];
    return `
        <section>
            <div class="case-section-title">INSPECCIÓN DE LA HABITACIÓN 407</div>
            <p class="case-instruction">Selecciona cada zona para abrir el informe correspondiente.</p>
            <div class="room-map">
                ${items.map((item) => `
                    <button type="button" class="hotspot-button" data-action="open-evidence" data-evidence-index="${item.evidence}">
                        <span>${item.icon}</span>${item.name}
                    </button>
                `).join('')}
            </div>
            <div class="case-note">La llave pequeña que aparece en el escritorio no corresponde a la puerta 407. No supongas que una pieza de utilería es una prueba concluyente.</div>
        </section>
    `;
}

function renderClockTools(current) {
    return `
        <section>
            <div class="case-section-title">CONVERSOR DEL RELOJ DE BLACKWOOD</div>
            <p class="case-instruction">El reloj de la estación está adelantado cinco minutos. Introduce una hora que se leyó en ese reloj y conviértela a hora oficial.</p>
            <div class="clock-converter">
                <label for="station-time-input" class="case-instruction">HORA DE ESTACIÓN</label>
                <input id="station-time-input" type="time" value="21:28" step="60">
                <button type="button" class="small-action" data-action="convert-time">RESTAR 5 MINUTOS</button>
                <span id="official-time-result" class="clock-result">21:23</span>
            </div>
            <table class="conversion-table">
                <thead><tr><th>RELOJ DE ESTACIÓN</th><th>HORA OFICIAL</th></tr></thead>
                <tbody>
                    ${current.clockTable.map((row) => `<tr><td>${row[0]}</td><td>${row[1]}</td></tr>`).join('')}
                </tbody>
            </table>
            <div class="timeline-window">DATO CLAVE: la cámara registra que el tren todavía estaba en movimiento a las 21:28 oficiales.</div>
        </section>
    `;
}

function renderLighthouseTools() {
    state.signalBits = [0, 0, 0, 0];
    return `
        <section>
            <div class="case-section-title">PANEL DE CONVERSIÓN BINARIA</div>
            <p class="case-instruction">La señal observada fue: LARGO – CORTO – CORTO – LARGO. Pulsa cada casilla para alternar entre corto (0) y largo (1), respetando el orden de izquierda a derecha.</p>
            <div class="signal-panel">
                <div class="signal-slots" id="signal-slots">
                    ${state.signalBits.map((bit, index) => signalSlotHTML(bit, index)).join('')}
                </div>
                <div class="case-instruction" style="text-align:center">SECUENCIA BINARIA</div>
                <div id="signal-binary" class="signal-binary">0000</div>
                <div class="signal-controls">
                    <button type="button" class="small-action" data-action="play-signal">REPETIR SEÑAL</button>
                    <button type="button" class="small-action" data-action="reset-signal">REINICIAR CASILLAS</button>
                </div>
            </div>
        </section>
    `;
}

function signalSlotHTML(bit, index) {
    const isLong = bit === 1;
    return `
        <button type="button" class="signal-slot ${isLong ? 'is-long' : ''}" data-action="toggle-signal" data-signal-index="${index}" aria-label="Casilla ${index + 1}: ${isLong ? 'largo' : 'corto'}">
            <span class="signal-light"></span>
            <small>${isLong ? 'LARGO · 1' : 'CORTO · 0'}</small>
        </button>
    `;
}

function renderTheatreTimeline() {
    const events = [
        ['20:08–20:27', 'Victoria permanece en oficina administrativa bajo revisión supervisada.'],
        ['20:09', 'Daniel sale del teatro; registro de salida y cámara exterior coinciden.'],
        ['20:10–20:25', 'Isabella y Thomas aparecen en el área de presentación. Charles permanece en sala de control.'],
        ['20:18', 'La tarjeta de Ricardo registra entrada al camerino.'],
        ['20:19', 'Una fotografía muestra a Ricardo en el corredor dirigiéndose al camerino.'],
        ['20:20', 'Una fotografía interior autenticada lo muestra dejando un estuche sobre el escritorio.']
    ];
    return `
        <section>
            <div class="case-section-title">LÍNEA TEMPORAL · TEATRO IMPERIAL</div>
            <div class="timeline-window">VENTANA RELEVANTE DEL INFORME: 20:10–20:25</div>
            <div class="timeline-track">
                ${events.map((event) => `<div class="timeline-event"><span class="timeline-time">${event[0]}</span><p>${event[1]}</p></div>`).join('')}
            </div>
            <div class="case-note">Compara las horas con la afirmación de cada persona. El estuche recuperado tiene un número de serie y una marca singular que coinciden con la fotografía interior.</div>
        </section>
    `;
}

function renderMuseumTimeline() {
    const events = [
        ['21:10', 'Inicio del intervalo declarado por Camila.'],
        ['21:16', 'Camila entra al laboratorio.'],
        ['21:24', 'La cámara registra que Camila sale del laboratorio.'],
        ['21:25–21:35', 'Intervalo estimado del robo del diamante.'],
        ['21:29', 'Otra cámara registra a Camila en el corredor público.'],
        ['21:30', 'Se detecta la desaparición del diamante.']
    ];
    return `
        <section>
            <div class="case-section-title">COMPARACIÓN DE LA LÍNEA TEMPORAL</div>
            <div class="timeline-window">INTERVALO CRÍTICO: 21:25–21:35</div>
            <div class="timeline-track">
                ${events.map((event) => `<div class="timeline-event"><span class="timeline-time">${event[0]}</span><p>${event[1]}</p></div>`).join('')}
            </div>
            <div class="case-note">La declaración de Camila sostiene que permaneció en el laboratorio sin salir entre las 21:10 y las 21:35. Contrasta esa afirmación con los registros de cámara.</div>
        </section>
    `;
}

function renderInventory(current) {
    const symbols = ['◷', '▣', '✒', '◉', '◇'];
    return `
        <section>
            <div class="case-section-title">INVENTARIO ORIGINAL</div>
            <div class="inventory-grid">
                ${current.inventory.map((item, index) => `
                    <article class="inventory-card">
                        <div class="object-mark">${symbols[index]}</div>
                        <span class="inventory-code">${item.code}</span>
                        <h4>${item.name}</h4>
                        <p>${item.description}</p>
                    </article>
                `).join('')}
            </div>
        </section>
        <section>
            <div class="case-section-title">INVENTARIO ACTUAL · COMPARACIÓN</div>
            <div class="inventory-comparison">
                <div class="inventory-column">
                    <h4>REGISTRO ORIGINAL</h4>
                    ${current.inventory.map((item) => `<div class="inventory-row"><strong>${item.code}</strong>${item.name}<br>${item.description}</div>`).join('')}
                </div>
                <div class="inventory-column">
                    <h4>REGISTRO ACTUAL</h4>
                    ${current.inventory.map((item) => `<div class="inventory-row"><strong>${item.code}</strong>${item.name}<br>${item.description}</div>`).join('')}
                </div>
            </div>
            <div class="case-note">Los nombres, códigos y descripciones generales coinciden. La diferencia está en los rasgos físicos documentados, no en el nombre del objeto.</div>
        </section>
    `;
}
function renderCurrentCase() {
    const current = getCurrentCase();
    state.signalBits = [0, 0, 0, 0];
    elements.caseCounter.textContent = `${String(state.currentCase + 1).padStart(2, '0')} / 07`;
    elements.caseNumber.textContent = `ACERTIJO ${current.id}`;
    elements.caseTitle.textContent = current.title;
    elements.caseIntroduction.textContent = current.subtitle;
    elements.feedback.textContent = '';
    elements.feedback.className = 'game-feedback';

    const tools = renderCaseSpecificTools(state.currentCase, current);
    const attemptText = current.maxAttempts
        ? `<p class="attempt-note">INTENTOS DISPONIBLES: <strong id="attempts-left">${current.maxAttempts}</strong></p>`
        : '';

    elements.caseContent.innerHTML = `
        ${renderSceneHeader(current)}
        ${renderCommonSections(current)}
        ${tools}
        <section class="answer-section">
            <div class="case-section-title">TU DEDUCCIÓN</div>
            ${renderAnswers(current)}
            ${attemptText}
        </section>
    `;
    updateScoreboard();
}

/* ------------------------------------------------------------
   MODAL DE EVIDENCIAS
   ------------------------------------------------------------ */

function openEvidence(index) {
    const current = getCurrentCase();
    const item = current.evidence[index];
    if (!item) return;

    elements.modalTitle.textContent = item.title;
    elements.modalContent.innerHTML = `
        <p style="font-size:13px;line-height:1.9;color:#eee">${escapeHTML(item.content)}</p>
        <div style="margin-top:22px;padding:16px;border-left:2px solid #a51c2b;background:rgba(165,28,43,.07)">
            <span style="display:block;font-size:9px;letter-spacing:1.5px;color:#c47b84;margin-bottom:8px">VALOR PARA LA INVESTIGACIÓN</span>
            <p style="font-size:12px;line-height:1.8;color:#d0c4c5">${escapeHTML(item.reading)}</p>
        </div>
    `;
    elements.modal.hidden = false;
    elements.closeModal.focus();
    playTone('click');
}

function closeEvidence() {
    elements.modal.hidden = true;
}

/* ------------------------------------------------------------
   INTERACCIONES DE LOS MINI JUEGOS
   ------------------------------------------------------------ */

function updateSignalPanel() {
    const slots = $('#signal-slots');
    const binary = $('#signal-binary');
    if (!slots || !binary) return;
    slots.innerHTML = state.signalBits.map((bit, index) => signalSlotHTML(bit, index)).join('');
    binary.textContent = state.signalBits.join('');
}

function convertStationTime() {
    const input = $('#station-time-input');
    const output = $('#official-time-result');
    if (!input || !output || !input.value) return;
    const [hours, minutes] = input.value.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes - 5;
    const normalized = (totalMinutes + 24 * 60) % (24 * 60);
    const resultHours = Math.floor(normalized / 60);
    const resultMinutes = normalized % 60;
    output.textContent = `${String(resultHours).padStart(2, '0')}:${String(resultMinutes).padStart(2, '0')}`;
    playTone('click');
}

function playSignalAnimation() {
    const slots = $('#signal-slots');
    if (!slots) return;
    slots.classList.remove('signal-pulse');
    void slots.offsetWidth;
    slots.classList.add('signal-pulse');
    playTone('click');
}

/* ------------------------------------------------------------
   RESPUESTAS, INTENTOS Y EXPLICACIONES
   ------------------------------------------------------------ */

function updateAttemptCounter() {
    const current = getCurrentCase();
    const leftElement = $('#attempts-left');
    if (leftElement && current.maxAttempts) {
        leftElement.textContent = String(Math.max(0, current.maxAttempts - state.attempts[state.currentCase]));
    }
}

function setFeedback(message, type = '') {
    elements.feedback.textContent = message;
    elements.feedback.className = `game-feedback ${type}`.trim();
}

function handleWrongAnswer(current) {
    state.incorrect += 1;
    state.attempts[state.currentCase] += 1;
    updateScoreboard();
    updateAttemptCounter();
    playTone('error');

    const attemptNumber = state.attempts[state.currentCase];
    if (current.maxAttempts) {
        const hint = current.hints[Math.min(attemptNumber - 1, current.hints.length - 1)];
        if (attemptNumber >= current.maxAttempts) {
            state.caseResults[state.currentCase] = 'failed';
            updateScoreboard();
            setFeedback(`💀 Has agotado los ${current.maxAttempts} intentos. ${hint}`, 'is-incorrect');
            showCaseCompletion(false, current, true);
            return;
        }
        setFeedback(`💀 Respuesta incorrecta. ${hint} Te quedan ${current.maxAttempts - attemptNumber} intentos.`, 'is-incorrect');
        return;
    }

    setFeedback(`💀 Respuesta incorrecta. ${current.retryMessage || 'Revisa las evidencias y vuelve a intentarlo.'}`, 'is-incorrect');
}

function handleAnswer(answer) {
    if (!state.gameStarted || state.gameFinished) return;
    const current = getCurrentCase();
    if (state.caseResults[state.currentCase] !== 'pending') return;

    if (state.currentCase === 3 && state.signalBits.join('') !== '1001') {
        setFeedback('Antes de elegir, ajusta las cuatro casillas para representar la secuencia de destellos y obtener el valor binario.', 'is-incorrect');
        playTone('error');
        return;
    }

    if (answer === current.answer) {
        state.correct += 1;
        state.caseResults[state.currentCase] = 'correct';
        updateScoreboard();
        playTone('success');
        showCaseCompletion(true, current, false);
    } else {
        handleWrongAnswer(current);
    }
}

function showCaseCompletion(success, current, exhausted) {
    const panel = document.createElement('div');
    panel.className = 'reveal-panel';

    if (success) {
        panel.innerHTML = `
            <div class="result-symbol">❤️</div>
            <h3>DEDUCCIÓN CORRECTA</h3>
            <p>${escapeHTML(current.explanation)}</p>
            <div class="case-complete-actions"><button type="button" data-action="next-case">${state.currentCase === 6 ? 'FINALIZAR INVESTIGACIÓN →' : 'ABRIR SIGUIENTE EXPEDIENTE →'}</button></div>
        `;
    } else {
        panel.innerHTML = `
            <div class="result-symbol">💀</div>
            <h3>EXPEDIENTE SIN RESOLVER</h3>
            <p>${escapeHTML(current.explanation)}</p>
            <div class="case-complete-actions"><button type="button" data-action="next-case">${state.currentCase === 6 ? 'VER RESULTADOS →' : 'CONTINUAR AL SIGUIENTE →'}</button></div>
        `;
    }

    elements.caseContent.querySelector('.answer-section')?.appendChild(panel);
    elements.caseContent.querySelectorAll('[data-action="answer"]').forEach((button) => {
        button.disabled = true;
    });
    if (exhausted) setFeedback('Se registró este expediente como no resuelto.', 'is-incorrect');
    else setFeedback('La investigación de este expediente ha concluido.', success ? 'is-correct' : 'is-incorrect');
}

function nextCase() {
    if (state.currentCase >= cases.length - 1) {
        finishGame('completed');
        return;
    }
    state.currentCase += 1;
    renderCurrentCase();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    playTone('click');
}

/* ------------------------------------------------------------
   INFORME FINAL
   ------------------------------------------------------------ */

function finishGame(reason) {
    if (state.gameFinished) return;
    state.gameFinished = true;
    stopTimer();
    elements.sessionBadge.hidden = true;

    const elapsed = TOTAL_SECONDS - state.timeRemaining;
    const fullName = `${state.playerName} ${state.playerSurname}`.trim();

    elements.resultName.textContent = fullName;
    elements.resultCorrect.textContent = `${state.correct} / 7`;
    elements.resultTime.textContent = formatTime(elapsed);
    elements.resultHearts.textContent = String(state.correct);
    elements.resultSkulls.textContent = String(state.incorrect);

    if (reason === 'time') {
        elements.resultStatus.textContent = 'TIEMPO AGOTADO · INVESTIGACIÓN CERRADA';
    } else if (state.correct === 7 && state.incorrect === 0) {
        elements.resultStatus.textContent = 'INVESTIGACIÓN PERFECTA · 7 DE 7';
    } else if (state.correct === 7) {
        elements.resultStatus.textContent = 'LOS SIETE EXPEDIENTES RESUELTOS';
    } else {
        elements.resultStatus.textContent = 'INVESTIGACIÓN FINALIZADA';
    }

    elements.resultCaseList.innerHTML = cases.map((item, index) => {
        const status = state.caseResults[index];
        const label = status === 'correct' ? 'RESUELTO' : status === 'failed' ? 'NO RESUELTO' : 'INCOMPLETO';
        const className = status === 'correct' ? 'correct' : status === 'failed' ? 'failed' : '';
        return `<span class="result-pill ${className}">${item.id} · ${escapeHTML(item.title)} · ${label}</span>`;
    }).join('');

    showScreen('results');
    playTone(state.correct === 7 ? 'success' : 'click');
}

/* ------------------------------------------------------------
   EVENTOS
   ------------------------------------------------------------ */

function handleDynamicClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const action = button.dataset.action;
    playTone('click');

    if (action === 'open-evidence') {
        openEvidence(Number(button.dataset.evidenceIndex));
    } else if (action === 'answer') {
        handleAnswer(button.dataset.answer);
    } else if (action === 'next-case') {
        nextCase();
    } else if (action === 'convert-time') {
        convertStationTime();
    } else if (action === 'toggle-signal') {
        const index = Number(button.dataset.signalIndex);
        state.signalBits[index] = state.signalBits[index] === 1 ? 0 : 1;
        updateSignalPanel();
    } else if (action === 'reset-signal') {
        state.signalBits = [0, 0, 0, 0];
        updateSignalPanel();
    } else if (action === 'play-signal') {
        playSignalAnimation();
    }
}

function initializeEvents() {
    elements.identityForm.addEventListener('submit', handleIdentity);
    elements.codeForm.addEventListener('submit', handleSecretCode);
    elements.startButton.addEventListener('click', startGame);
    elements.audioToggle.addEventListener('click', toggleAudio);
    elements.caseContent.addEventListener('click', handleDynamicClick);
    elements.closeModal.addEventListener('click', closeEvidence);
    elements.modal.addEventListener('click', (event) => {
        if (event.target === elements.modal) closeEvidence();
    });
    elements.backToCase.addEventListener('click', () => {
        $('.case-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        playTone('click');
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !elements.modal.hidden) closeEvidence();
    });
}

/* ------------------------------------------------------------
   ARRANQUE
   ------------------------------------------------------------ */

function initializeApp() {
    installDynamicStyles();
    initializeEvents();
    showScreen('welcome');
    updateScoreboard();
    elements.timer.textContent = formatTime(TOTAL_SECONDS);
}

document.addEventListener('DOMContentLoaded', initializeApp);