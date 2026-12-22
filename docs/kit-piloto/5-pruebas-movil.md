# Plan de pruebas en móviles reales

Las pruebas automáticas usan un navegador simulado. Antes del primer piloto hay que comprobar a mano en móviles de verdad lo que solo falla ahí: la cámara, la instalación, el modo sin conexión y el arrastre con el dedo.

**Tiempo:** unos 45 minutos por móvil. **Con qué:** al menos un iPhone (Safari) y un Android (Chrome). Si puedes, un móvil viejo o barato también.
**Cómo apuntar:** marca ✅ o ❌ y, si falla, haz una captura y anota el modelo, el sistema (iOS 18, Android 15…) y el navegador.
Si algo falla, la app lo apunta sola: entra en `admin.html` → **Errores de la app** y verás el fallo con su línea.

Prepara antes: imprime 2 etiquetas QR (Ajustes → Organización, contenedores y QR → Imprimir) y ten a mano un producto con código de barras (una lata, un yogur).

## 1. Abrir e instalar
| # | Paso | Resultado esperado | iPhone | Android |
|---|---|---|---|---|
| 1.1 | Abre https://julentellocervantes.github.io/ecopunto/ | Sale la bienvenida y luego el asistente de 3 pasos | | |
| 1.2 | Crea una organización de prueba («Prueba móvil») | Llega al Inicio con su nombre | | |
| 1.3 | Instala: Android → menú ⋮ → «Instalar aplicación». iPhone → Compartir → «Añadir a pantalla de inicio» | Aparece el icono de EcoPunto | | |
| 1.4 | Abre la app desde el icono | Se abre a pantalla completa, sin barra del navegador | | |
| 1.5 | Gira el móvil en horizontal y vuelve | Nada se corta ni se solapa | | |

## 2. Lo esencial
| # | Paso | Resultado esperado | iPhone | Android |
|---|---|---|---|---|
| 2.1 | Mira la barra de abajo | Inicio, Anotar, Carpeta, Balance y Más | | |
| 2.2 | En «Anotar recogida», elige Papel, pulsa + dos veces y Guardar | Sale el aviso de guardado y aparece en «Últimas recogidas» | | |
| 2.3 | Escribe «lata de refresco» en ¿Dónde va? | Sale el contenedor amarillo: Envases | | |
| 2.4 | Carpeta → Informe → descarga el PDF | Se abre o se descarga un PDF legible | | |
| 2.5 | Toca rápido entre pestañas 10 veces | Sin parpadeos ni saltos raros | | |
| 2.6 | Ajustes → Apariencia → Tamaño del texto «Muy grande» | Todo se lee y nada queda cortado | | |
| 2.7 | Cuando lleves una semana anotando, pulsa «Cerrar el día» en Inicio | Trae puesto lo de siempre, se puede corregir y sale en «Últimas recogidas» | | |

## 3. Cámara
| # | Paso | Resultado esperado | iPhone | Android |
|---|---|---|---|---|
| 3.1 | Escanear código de barras o QR → acepta el permiso | Se ve la cámara trasera | | |
| 3.2 | Apunta al código de barras de la lata | Dice el producto y el contenedor | | |
| 3.3 | Apunta a la etiqueta QR impresa de un contenedor | Abre «Anotar» con ese contenedor ya elegido | | |
| 3.4 | Escanea el QR con la cámara normal del móvil (fuera de la app) | Abre EcoPunto en ese contenedor | | |
| 3.5 | «Foto del objeto» → saca una foto a una botella | Propone un contenedor | | |
| 3.6 | Niega el permiso de cámara y vuelve a probar | Explica cómo darlo, sin quedarse en negro | | |

## 4. Sin conexión
| # | Paso | Resultado esperado | iPhone | Android |
|---|---|---|---|---|
| 4.1 | Pon el modo avión y abre la app desde el icono | Se abre igual | | |
| 4.2 | Anota una recogida sin conexión | Se guarda y avisa de que se subirá luego | | |
| 4.3 | Quita el modo avión y espera 1 minuto | En otro dispositivo de la misma organización aparece el registro | | |

## 5. Compartir con el equipo
| # | Paso | Resultado esperado | iPhone | Android |
|---|---|---|---|---|
| 5.1 | Ajustes → Organización → Invita a tu equipo → copia el enlace | Se copia | | |
| 5.2 | Abre el enlace en el otro móvil | Entra directamente en la organización | | |
| 5.3 | Anota en un móvil y mira el Balance del otro | Las cifras coinciden | | |

## 6. Modo avanzado
| # | Paso | Resultado esperado | iPhone | Android |
|---|---|---|---|---|
| 6.1 | Ajustes → Apariencia → Modo avanzado → «Avanzado» | Aparecen Equipos, Liga, Gestores, ESG, Modo pantalla… | | |
| 6.2 | Inicio → Personalizar → arrastra un widget por la luz de arriba a la derecha | Se mueve con el dedo y se queda en su sitio | | |
| 6.3 | Más → Mapa del edificio → maqueta 3D, gírala con un dedo y haz zoom con dos | Se mueve con suavidad | | |
| 6.4 | Equipos → da de alta un portátil y descarga el certificado de borrado | PDF correcto | | |
| 6.5 | Más → Modo pantalla | Pantalla completa con la liga y las cifras | | |
| 6.6 | Vuelve a «Esencial» | Desaparecen otra vez, sin perder nada | | |

## 7. Idiomas y accesibilidad
| # | Paso | Resultado esperado | iPhone | Android |
|---|---|---|---|---|
| 7.1 | Ajustes → Idioma → English, Català, Euskara | Todo traducido, nada cortado | | |
| 7.2 | Activa VoiceOver (iPhone) o TalkBack (Android) y anota una recogida | Se puede hacer solo con el lector | | |

## 8. La web
| # | Paso | Resultado esperado | iPhone | Android |
|---|---|---|---|---|
| 8.1 | Abre https://julentellocervantes.github.io/ecopunto/web/ | Los vídeos se mueven solos | | |
| 8.2 | Precios → cambia a «Anual» | Los importes cambian | | |
| 8.3 | Envía el formulario «Hablemos» con tus datos | Sale «¡Recibido!» (y llega a Supabase → demo_requests) | | |

## Al terminar
- Mira `admin.html` → **Errores de la app** por si algo falló sin que lo vieras.
- Pásanos la lista de ❌ con capturas y lo arreglamos.
- Borra la organización de prueba o sal de ella (Ajustes → Organización → Salir).
