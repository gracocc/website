# Dirección visual de Inicio

## Referencia

En la grabación, alrededor de 8 s se aísla el objeto iluminado sobre un fondo oscuro. Hacia 10–11 s, el acercamiento deja que la textura enmarque la tipografía. Desde 13 s, la composición cambia de escala y alterna superficies claras y oscuras. Cerca de 24–25 s vuelve el objeto inicial. La temática, el material y la interfaz de esa grabación no se incorporaron al sitio.

## Storyboard

1. **Horizonte.** Un disco de acreción mira hacia el nombre del grupo. La imagen inicial deja espacio a la izquierda para la identificación, la descripción y los enlaces.
2. **Aproximación.** El desplazamiento mueve la cámara dentro de una escena WebGL y mezcla la imagen de apertura con el disco calculado. El cursor añade una desviación leve. El plano de acreción se muestrea con una textura local.
3. **Campos y modelos.** Una misma nube de vértices y una cámara continua recorren seis composiciones conceptuales. Estructura a gran escala, órbitas, expansión, desvío de la luz, modos de campo y curvas paramétricas. Matemáticas permanece como línea institucional. La secuencia presenta ilustraciones conceptuales, sin pretensión de reproducir simulaciones científicas.
4. **Registro académico.** Agenda, equipo, publicaciones y proyectos se organizan con columnas asimétricas, una fotografía de archivo y divisores. El contorno del último fondo oscuro da paso al papel claro.
5. **Cierre.** El material de acreción reaparece como fondo oscuro alrededor del nombre del grupo y su enlace de contacto.

## Recursos y comportamiento

- `public/assets/observatory/acrecion.webp` es una textura original generada para GRACOCC. El shader la usa para la emisión del disco.
- Los pósteres transparentes singularidad-desktop.webp y singularidad-movil.webp proceden del primer fotograma del shader. El cielo reutiliza la imagen de referencia proporcionada para GRACOCC en las variantes cielo-1600.webp y cielo-800.webp. Las estrellas adicionales se dibujan en una capa independiente.
- Ambas ilustraciones se generaron para este proyecto. La grabación se analizó únicamente como referencia. No se redistribuye en el sitio.
- El equipo, la agenda, las publicaciones y los proyectos reutilizan las fuentes y activos del proyecto documentados en el registro de migración.
- Se conserva el desplazamiento nativo. El shader WebGL y el lienzo de vértices se renderizan en respuesta al desplazamiento o a cambios de tamaño y puntero. El WebGL limita su resolución interna según el tamaño de pantalla. Con movimiento reducido se mantiene la portada estática y la secuencia se convierte en texto navegable. Si WebGL no está disponible, se muestra la imagen de respaldo.


- El panel de Conexiones usa una ilustración original generada para GRACOCC en `public/assets/conexiones/firmamento.webp`. La textura terrestre y sus créditos conservan sus fuentes propias.
