# Crear un QR dinámico editable con n8n

[English](README.md) · **Español**

Workflow de n8n que crea un código QR dinámico con la [API de herramient.as](https://herramient.as/api-docs) y lo descarga como PNG en alta resolución.

Un QR dinámico apunta a una dirección corta en lugar de directamente a tu destino, así que puedes cambiar el destino después de imprimirlo. El QR impreso sigue funcionando. Más información en [QR dinámico en herramient.as](https://herramient.as/qr-dinamico).

- **Descarga:** [workflow.es.json](workflow.es.json) ([archivo raw](https://raw.githubusercontent.com/abistama/n8n-workflows/main/workflows/qr/create-dynamic-qr/workflow.es.json))
- **Idioma del workflow:** español (nombres de nodos y nota adhesiva)
- **Credenciales:** Bearer Auth de n8n con una API key de herramient.as

> [!IMPORTANT]
> Este workflow crea un QR en estado de **prueba**. No lo activa de forma permanente ni gasta créditos de activación. Al terminar la prueba, el QR deja de redirigir hasta que lo actives. No lo imprimas para un uso duradero hasta haberlo activado.

## Qué hace

| Nodo | Tipo | Función |
| --- | --- | --- |
| Inicio manual | Manual Trigger | Inicia el workflow al pulsar **Execute workflow**. |
| Datos del QR | Edit Fields (Set) | Define `title` y `url` del QR. |
| Crear QR dinámico | HTTP Request | `POST https://herramient.as/api/v1/qr/dinamicos` con `kind: "website"`, el título, la URL de destino y un diseño cuadrado en negro. |
| Descargar PNG | HTTP Request | `GET https://herramient.as/api/v1/qr/dinamicos/{code}/imagen?format=png&size=1024`; devuelve la imagen como archivo binario. |
| Instrucciones | Sticky Note | Notas de configuración en el lienzo. |

## Casos de uso

Un QR dinámico es útil cuando el destino puede cambiar después de imprimir:

- **Material de marketing impreso:** folletos, carteles y catálogos que apuntan a una página de campaña que quizá sustituyas más adelante.
- **Envases de producto:** enlaces a manuales, recetas o páginas de soporte que cambian entre versiones del producto.
- **Cartas de restaurante:** un QR en la mesa que abre la carta actual aunque cambie su URL. Consulta la [guía de la carta con QR](https://herramient.as/guias/carta-restaurante-qr).
- **Tarjetas de visita:** enlace a un perfil o página de contacto que puedes actualizar sin reimprimir.
- **Carteles inmobiliarios:** el cartel apunta al anuncio actual y puedes reutilizarlo para el siguiente inmueble.
- **Cualquier impreso con una URL que pueda cambiar:** consulta [cómo cambiar el enlace de un QR impreso](https://herramient.as/guias/cambiar-enlace-qr-impreso).

Este workflow es un punto de partida. Sustituye el Manual Trigger y el nodo Edit Fields por tu propia fuente de datos (una fila de una hoja de cálculo, un formulario o un evento de un CMS) para crear QR desde otros sistemas. Ten en cuenta los límites de cuota y de prueba descritos abajo antes de crear QR de forma masiva.

## Requisitos

- Una instancia de n8n en la que puedas importar workflows y crear credenciales.
- Una API key de herramient.as. Créala en el [panel](https://herramient.as/dashboard) después de iniciar sesión. Consulta la [documentación de la API](https://herramient.as/api-docs).

El workflow usa el nodo HTTP Request (versión de tipo 4.2) y el nodo Edit Fields (versión de tipo 3.4). No se ha probado con una lista concreta de versiones de n8n.

## Importar

1. Descarga [workflow.es.json](workflow.es.json).
2. En n8n, crea un workflow nuevo y elige **Import from File…** en el menú del workflow. También puedes pegar el JSON en el lienzo o usar **Import from URL…** con la [URL del archivo raw](https://raw.githubusercontent.com/abistama/n8n-workflows/main/workflows/qr/create-dynamic-qr/workflow.es.json).

## Configurar

1. **Crea la credencial.** En n8n, crea una credencial **Bearer Auth** y pega tu API key en **Bearer Token** sin el prefijo `Bearer `.
2. **Selecciona la credencial** en los dos nodos HTTP Request: **Crear QR dinámico** y **Descargar PNG**. Los nodos ya están configurados como *Generic Credential Type → Bearer Auth*; solo falta elegir la credencial.
3. **Edita los datos del QR** en **Datos del QR**:
   - `title`: nombre interno del QR (máximo 120 caracteres, según la documentación de la API).
   - `url`: la URL de destino. La plantilla usa `https://example.com`.
4. **Opcional: cambia el diseño.** El objeto `design` de **Crear QR dinámico** define `style: "square"` y `color: "#000000"`. Las demás opciones de diseño (estilo, ojos, colores, icono, logotipo) están en la [documentación de la API](https://herramient.as/api-docs).

## Ejecutar

Pulsa **Execute workflow**. Cada ejecución crea **un QR nuevo**. Si lo ejecutas dos veces con los mismos datos, se crean dos QR distintos.

## Resultado

- **Crear QR dinámico** devuelve la respuesta JSON de la API. Según la documentación, incluye el `code` del QR, la `short_url` que contiene la imagen, el `status` (`trial` hasta activarlo), `trial_ends_at` y una `manage_url`. Guarda `code` o `short_url` si quieres actualizar o activar el QR más adelante.
- **Descargar PNG** devuelve la imagen del QR como datos binarios: un PNG de 1024 píxeles de ancho. Abre la salida del nodo, ve a la pestaña **Binary** y descarga el archivo, o conecta otro nodo para guardarlo (por ejemplo, en un almacenamiento en la nube o como adjunto de un correo).

## Limitaciones y costes

- **Periodo de prueba.** Los QR dinámicos nuevos se pueden probar gratis durante **3 días**. Después, al escanear el QR se muestra una página de pausa hasta que se active.
- **La activación no está automatizada.** La activación permanente es un pago único por QR, sin suscripción. Este workflow nunca activa un QR. Puedes activarlo en herramient.as o, si lo decides tú, con el endpoint de activación descrito en la documentación de la API, que gasta un crédito comprado. Consulta los precios vigentes en [herramient.as/qr-dinamico](https://herramient.as/qr-dinamico).
- **Cuota de la API.** Cada petición consume cuota. En el momento de escribir esto, la documentación indica 1 unidad de cuota por crear un QR y 3 por descargar su imagen, así que cada ejecución de este workflow usa 4 unidades. Los límites de frecuencia y la cuota por periodo están en la [documentación de la API](https://herramient.as/api-docs); si los superas, la API responde con HTTP 429.
- **Un QR por ejecución.** No hay deduplicación. Si adaptas el workflow para procesar muchas filas, cada fila crea un QR nuevo.
- **Sin paso de edición.** El workflow crea el QR pero no cambia su destino después. La API tiene un endpoint de actualización para eso; consulta la documentación.
- **Gestión de errores.** El workflow no tiene reintentos ni rama de error. Un campo no válido devuelve HTTP 422, una clave no válida devuelve 401 y un límite de frecuencia devuelve 429.

## Referencia de la API

- [Documentación de la API](https://herramient.as/api-docs)
- [Especificación OpenAPI](https://herramient.as/api/v1/openapi.json)
- Endpoints usados: `POST /api/v1/qr/dinamicos` y `GET /api/v1/qr/dinamicos/{code}/imagen`

## Más información

- [¿QR dinámico o estático?](https://herramient.as/guias/qr-dinamico-o-estatico)
- [Cambiar el enlace de un QR impreso](https://herramient.as/guias/cambiar-enlace-qr-impreso)
- [Cuántas veces se escanea un QR](https://herramient.as/guias/cuantas-veces-se-escanea-un-qr)
- [QR para la carta de un restaurante](https://herramient.as/guias/carta-restaurante-qr)
