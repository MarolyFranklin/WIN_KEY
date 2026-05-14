-- Textos del acordeón (características, diseño, paquete, software). Ejecutar sobre winkey_db.
USE winkey_db;

-- Si ya existen las columnas, comenta el bloque ALTER o ignora el error 1060.
ALTER TABLE productos
  ADD COLUMN texto_caracteristicas MEDIUMTEXT NULL,
  ADD COLUMN texto_diseno MEDIUMTEXT NULL,
  ADD COLUMN texto_paquete MEDIUMTEXT NULL,
  ADD COLUMN texto_software MEDIUMTEXT NULL;

UPDATE productos SET
  texto_caracteristicas = 'Configuración híbrida de 7 controladores (2 dinámicos + 4 armadura balanceada + 1 planar micro) pensada para escucha crítica y gaming. Respuesta en frecuencia amplia (10 Hz – 35 kHz) con baja distorsión armónica. Impedancia y sensibilidad compatibles con DAP, dongles y amplificadores portátiles de uso común. Cable reemplazable con terminales balanceados 4,4 mm y single-ended 3,5 mm según versión elegida.',
  texto_diseno = 'Carcasa de resina y metal con acabado mate; ergonomía tipo IEM para uso prolongado. Canal acústico 3D que mejora la imagen estéreo y la separación instrumental. Incluye varias tallas de puntas de espuma y silicona para sellado personalizado.',
  texto_paquete = 'Par de auriculares Aful Performer 5+2, cable de stock, juego de puntas (espuma y silicona), pinza de limpieza, manual de usuario y caja rígida de almacenamiento.',
  texto_software = 'No requiere drivers obligatorios. Para EQ avanzado puede usarse software del fabricante del DAC o apps como Wavelet / sistema (según dispositivo). Actualizaciones de firmware del cable/DAC, si aplica, consultar web oficial Aful.'
WHERE id = 'performer';

UPDATE productos SET
  texto_caracteristicas = 'Sensor óptico con tecnología Light Strike para respuesta ultrarrápida; hasta 6200 CPI ajustables por software. Switches con actuación por infrarrojo y durabilidad declarada en decenas de millones de clics. Superficie antideslizante y cable trenzado flexible.',
  texto_diseno = 'Forma simétrica pensada para agarre de palma y garra; peso contenido para sesiones largas. Iluminación RGB configurable en zonas según software de marca.',
  texto_paquete = 'Mouse Bloody A60, cable USB de conexión, manual rápido y adhesivos de patines (según lote).',
  texto_software = 'Descarga Bloody / A4tech software oficial para perfiles de DPI, macros e iluminación. Compatible con Windows (versiones recientes).'
WHERE id = 'a60';

UPDATE productos SET
  texto_caracteristicas = 'Teclado mecánico 75% con perilla multimedia; montaje tipo gasket para tacto amortiguado. Conectividad triple: Bluetooth 5.0, receptor 2,4 GHz y USB-C. Retroiluminación RGB con efectos predefinidos.',
  texto_diseno = 'Chasis compacto que libera espacio en el escritorio; keycaps de perfil OEM. Patas ajustables y almohadillas antideslizante en la base.',
  texto_paquete = 'Teclado AK820 MAX, cable USB-C, receptor 2,4 GHz, extractor de keycaps, manual y guía de emparejamiento.',
  texto_software = 'Utilidad del fabricante (según versión) para capas, macros e iluminación; también puede mapearse con software genérico de teclado en algunos modos.'
WHERE id = 'ak820';

UPDATE productos SET
  texto_caracteristicas = 'Monitor OLED con negros profundos y contraste extremo; tiempo de respuesta competitivo y frecuencia alta (según panel). Compatible con tecnologías de sincronización de imagen para gaming fluido. Entradas DisplayPort y HDMI según especificación de la serie.',
  texto_diseno = 'Base ajustable en inclinación, altura y pivote (según modelo); marco delgado y estética ROG. Disipación pensada para uso prolongado en HDR.',
  texto_paquete = 'Monitor Strix OLED, base y brazo, cable de alimentación, cable de video (según caja), manual, CD/documentación (según región) y accesorios de gestión de cables.',
  texto_software = 'MyASUS / Armoury Crate para ajustes de color, GameVisual y actualización de firmware del monitor (según modelo y región).'
WHERE id = 'strix';

UPDATE productos SET
  texto_caracteristicas = 'Sensor HERO 25K DPI con seguimiento preciso sobre múltiples superficies. Interruptores híbridos Lightforce (clic rápido y durabilidad elevada). Hasta 11 botones programables y rueda con modo hiperdesplazamiento (según versión).',
  texto_diseno = 'Silueta ergonómica derecha con apoyo para pulgar; peso ajustable con masas opcionales en versiones compatibles. Materiales resistentes al brillo por uso.',
  texto_paquete = 'Mouse G502 X, receptor USB (según versión), masas opcionales si aplica, cable de carga/conexión, manual rápido.',
  texto_software = 'Logitech G HUB: perfiles, DPI, macros, iluminación y sincronización con otros dispositivos Logitech G.'
WHERE id = 'g502x';

UPDATE productos SET
  texto_caracteristicas = 'Sensor Focus Pro 30K, tracking en superficies incluyendo cristal (según especificación). Switches ópticos Gen-3 con alta vida útil. Peso ultraligero orientado a esports.',
  texto_diseno = 'Ergonomía derecha icónica DeathAdder; PTFE de serie y mejor agarre lateral. Cable Speedflex flexible.',
  texto_paquete = 'Mouse DeathAdder V3, cable Speedflex, documentación y adhesivos de patines extra (según lote).',
  texto_software = 'Razer Synapse 4: DPI, perfiles por juego, iluminación Chroma (si aplica) y actualizaciones de firmware.'
WHERE id = 'deathadder-v3';

UPDATE productos SET
  texto_caracteristicas = 'Carcasa perforada tipo honeycomb para peso mínimo. Sensor Pixart de gama alta con DPI ajustable. Cable ascended paracord y patines de PTFE.',
  texto_diseno = 'Simétrica ambidiestra; buen control en agarre de garras y puntas de dedos. RGB lateral según versión.',
  texto_paquete = 'Model O, cable extraíble/integrado según versión, manual, pegatinas opcionales de patines.',
  texto_software = 'Glorious Core para firmware del mouse, DPI y efectos de iluminación.'
WHERE id = 'glorious-model-o';

UPDATE productos SET
  texto_caracteristicas = 'Sensor sin aceleración forzada, enfoque en consistencia para FPS. Tasa de sondeo y DPI en pasos claros. Sin software obligatorio para competición.',
  texto_diseno = 'Forma EC reducida (C) para manos medianas; acabado mate antideslizante. Cable paracord de serie en revisiones recientes.',
  texto_paquete = 'Mouse EC3-C, cable, manual de usuario.',
  texto_software = 'No requiere software para funcionamiento básico. Ajustes finos vía botones y combinaciones según manual.'
WHERE id = 'zowie-ec3';

UPDATE productos SET
  texto_caracteristicas = 'Layout 98 teclas con teclado numérico compacto. Switches mecánicos hot-swap (según lote). Triple modo: cable, 2,4 GHz y Bluetooth. Batería de gran capacidad para uso inalámbrico prolongado.',
  texto_diseno = 'Perfil bajo frontal, buena estabilidad; amortiguación interna para sonido más seco. Keycaps de doble inyección en muchas variantes.',
  texto_paquete = 'Teclado, cable USB-C, dongle 2,4 GHz, extractor de keycaps, manual.',
  texto_software = 'Software opcional del fabricante para capas y macros; en modo estándar funciona plug-and-play.'
WHERE id = 'vgn-v98pro';

UPDATE productos SET
  texto_caracteristicas = 'Formato TKL (sin teclado numérico). Conexión Bluetooth multipunto y USB-C. Compatible con macOS y Windows (keycaps extra según versión). Iluminación RGB o blanca según SKU.',
  texto_diseno = 'Chasis de aluminio en versiones Pro; patas plegables. Altura orientada a escritura prolongada.',
  texto_paquete = 'Keychron K8, cable USB-C, herramienta switch/keycap, manual, teclas mac extra si aplica.',
  texto_software = 'Firmware vía QMK/VIA en versiones compatibles; en otras, utilidad Keychron para iluminación y teclas.'
WHERE id = 'keychron-k8';

UPDATE productos SET
  texto_caracteristicas = 'Arquitectura multi-driver híbrida por lado para graves, medios y agudos. Cable de 2 pines reemplazable; cuerpo en resina y cara metálica.',
  texto_diseno = 'IEM con ergonomía universal; buen sellado con puntas adecuadas. Ligeros para transporte diario.',
  texto_paquete = 'Par KZ ZS10 Pro, cable de stock, juego de puntas, manual.',
  texto_software = 'No aplica software específico. Reproducción vía cualquier fuente compatible; EQ recomendado según preferencia.'
WHERE id = 'kz-zs10pro';

UPDATE productos SET
  texto_caracteristicas = 'Drivers duales para separar graves y medios/agudos; sonido cerrado para inmersión. Micrófono desmontable con cancelación de ruido básica. Compatible con PC, consolas y móvil (según cable).',
  texto_diseno = 'Diadema acolchada y copas de espuma viscoelástica. Estructura de aluminio para durabilidad.',
  texto_paquete = 'Auriculares Cloud Alpha, micrófono desmontable, cable extensión/divisor PC, bolsa de transporte (según lote), manual.',
  texto_software = 'HyperX NGENUITY para ecualización y controles en modelos compatibles; otros funcionan como audio estándar del sistema.'
WHERE id = 'hyperx-cloud-alpha';

UPDATE productos SET
  texto_caracteristicas = 'Panel curvo 1000R, alta frecuencia de refresco y tiempo de respuesta bajo. HDR con buen pico de brillo (según certificación). Compatible FreeSync/G-Sync según versión.',
  texto_diseno = 'Base ajustable robusta; estética Odyssey con iluminación trasera opcional. Ventilación para OLED/panel según modelo.',
  texto_paquete = 'Monitor Odyssey G7, base, cables de alimentación y video, manual, guía rápida.',
  texto_software = 'Samsung Smart Monitor / Easy Setting Box según modelo; actualizaciones de firmware vía menú o USB.'
WHERE id = 'odyssey-g7';

UPDATE productos SET
  texto_caracteristicas = 'Panel IPS rápido para gaming; 180 Hz (según modelo) y 1 ms GtG declarado. Compatible Adaptive-Sync. Modos de imagen para FPS/RTS.',
  texto_diseno = 'Base ajustable con clip para cables; bisel fino. Compatible VESA.',
  texto_paquete = 'Monitor UltraGear, base, DisplayPort, alimentación, manual.',
  texto_software = 'OnScreen Control de LG para partición de pantalla y ajustes; drivers del sistema para color.'
WHERE id = 'lg-ultragear-27';

UPDATE productos SET
  texto_caracteristicas = 'Captura hasta 4K30 HDR / 1080p60 HDR passthrough (según especificación). Baja latencia para streaming y grabación. Entradas HDMI compatibles con consolas y PC.',
  texto_diseno = 'Chasis compacto para colocar junto al setup; LED de estado. Alimentación por USB.',
  texto_paquete = 'HD60 X, cable USB-C, manual, pegatina Elgato.',
  texto_software = 'Elgato 4K Capture Utility / OBS plugin; firmware vía app.'
WHERE id = 'elgato-hd60x';

UPDATE productos SET
  texto_caracteristicas = 'Patrón supercardioide para voz frente al micrófono; reduce ruido lateral. Cápsula de condensador plug-and-play USB.',
  texto_diseno = 'Formato ultra compacto para escritorios pequeños; soporte inclinable con rosca estándar.',
  texto_paquete = 'Seiren Mini, cable USB, base de sobremesa, manual.',
  texto_software = 'Razer Synapse para niveles, monitorización latencia cero (si aplica) y actualizaciones.'
WHERE id = 'razer-seiren-mini';

UPDATE productos SET
  texto_caracteristicas = 'Torre media ATX con flujo de aire frontal alto; soporte radiadores y múltiples ventiladores. Filtros de polvo removibles.',
  texto_diseno = 'Estética HAF con rejilla; gestión de cables y espacio GPU larga.',
  texto_paquete = 'Gabinete HAF 500, tornillería, manual, cubiertas laterales.',
  texto_software = 'No aplica software. Control de ventiladores vía placa base o hub RGB según montaje.'
WHERE id = 'cm-haf500';

UPDATE productos SET
  texto_caracteristicas = 'Fuente 750 W 80+ Gold, eficiencia alta a carga media. Totalmente modular para cableado limpio. Protecciones OVP/UVP/OCP/OPP/OTP/SCP.',
  texto_diseno = 'Formato ATX compacto; ventilador con modo híbrido en muchas revisiones. Acabado negro mate.',
  texto_paquete = 'PSU Seasonic Focus GX-750, juego de cables modulares, tornillos, manual, pegatinas.',
  texto_software = 'No aplica. Actualización de BIOS de GPU/placa no relacionada con la fuente.'
WHERE id = 'seasonic-focus-750';

UPDATE productos SET
  texto_caracteristicas = 'Disipador de torre doble con 6 heatpipes y contacto directo con CPU. Ventiladores PWM de 120 mm incluidos. TDP alto para CPUs de gama media/alta.',
  texto_diseno = 'Altura compatible con muchos gabinetes ATX; recubrimiento negro en versiones Dark. RAM clearance según orientación.',
  texto_paquete = 'AK620, dos ventiladores, pasta térmica (según lote), soportes Intel/AMD, manual.',
  texto_software = 'No aplica. Control de ventiladores desde BIOS o software de placa base.'
WHERE id = 'deepcool-ak620';

UPDATE productos SET
  texto_caracteristicas = 'Superficie híbrida entre velocidad y control; base antideslizante. Borde cosido para durabilidad. Formato XXL para teclado + mouse.',
  texto_diseno = 'Perfil bajo; fácil de limpiar. Logo Razer discreto.',
  texto_paquete = 'Alfombrilla Strider XXL enrollada en tubo (según embalaje), manual.',
  texto_software = 'No aplica software. Uso inmediato sobre el escritorio.'
WHERE id = 'razer-strider-xxl';

UPDATE productos SET
  texto_caracteristicas = 'Mando Xbox con palancas ajustables, gatillos de recorrido corto y sticks intercambiables. Batería recargable integrada + base/case de carga (según edición). Bluetooth y Xbox Wireless.',
  texto_diseno = 'Grip de goma en la parte trasera; peso equilibrado. Estuche rígido de transporte en bundle Elite.',
  texto_paquete = 'Mando Elite Series 2, estuche de carga, sticks/palas extra, cable USB-C, manual.',
  texto_software = 'Xbox Accessories app en consola/Windows para perfiles, sensibilidad y mapeo de botones traseros.'
WHERE id = 'xbox-elite-s2';
