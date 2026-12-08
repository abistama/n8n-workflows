# Workflows de n8n de herramient.as

[English](README.md) · **Español**

Plantillas de workflows de [n8n](https://n8n.io) listas para importar que usan la API de [herramient.as](https://herramient.as). Cada workflow es un JSON exportado que puedes importar en tu propia instancia de n8n, conectar con tu API key y ejecutar.

## Qué es herramient.as

[herramient.as](https://herramient.as) es una plataforma de herramientas online y APIs para profesionales y desarrolladores. Algunos productos, como los códigos QR dinámicos, se pagan con pagos únicos y créditos en lugar de suscripciones. La API está documentada en [herramient.as/api-docs](https://herramient.as/api-docs).

Los workflows de este repositorio son de código abierto. La API de herramient.as a la que llaman es un servicio independiente con sus propias condiciones, cuotas y precios.

## Workflows disponibles

| Workflow | Categoría | Qué hace | Idioma | Documentación | JSON |
| --- | --- | --- | --- | --- | --- |
| Crear un QR dinámico editable | QR | Crea un QR dinámico con la API y lo descarga como PNG de 1024 px | Español | [ES](workflows/qr/create-dynamic-qr/README.es.md) · [EN](workflows/qr/create-dynamic-qr/README.md) | [workflow.es.json](workflows/qr/create-dynamic-qr/workflow.es.json) ([raw](https://raw.githubusercontent.com/abistama/n8n-workflows/main/workflows/qr/create-dynamic-qr/workflow.es.json)) |

La columna de idioma se refiere a los nombres de los nodos y las notas del workflow. La documentación está en español e inglés.

## Inicio rápido

1. Descarga el JSON del workflow desde la tabla anterior.
2. En n8n, abre **Workflows**, crea un workflow nuevo y elige **Import from File…** en el menú del workflow. También puedes pegar el JSON directamente en el lienzo o usar **Import from URL…** con el enlace raw.
3. Configura la credencial de la API (ver abajo) y selecciónala en todos los nodos HTTP Request.
4. Lee la nota adhesiva del workflow y su README, edita los datos de entrada y ejecútalo.

Los workflows se importan inactivos y sin credenciales.

## API key y credenciales

Los workflows usan la credencial nativa **Bearer Auth** de n8n. No hace falta instalar nodos personalizados.

1. Entra en [herramient.as](https://herramient.as) y crea una API key en el [panel](https://herramient.as/dashboard). Consulta [la documentación de la API](https://herramient.as/api-docs) para más detalles.
2. En n8n, crea una credencial de tipo **Bearer Auth**.
3. Pega la API key en el campo **Bearer Token** sin el prefijo `Bearer `. n8n lo añade.
4. Abre cada nodo HTTP Request del workflow y selecciona esa credencial.

La API key se guarda en tu instancia de n8n. No la pegues nunca en un parámetro de un nodo, en una nota adhesiva ni en un workflow que compartas.

Las peticiones a la API consumen cuota. Cada endpoint tiene un coste documentado en unidades de cuota y, si superas un límite de frecuencia, la API responde con HTTP 429 y una cabecera `Retry-After`. Consulta los límites vigentes en la [documentación de la API](https://herramient.as/api-docs).

## Enlaces

- Documentación de la API: <https://herramient.as/api-docs>
- Especificación OpenAPI: <https://herramient.as/api/v1/openapi.json>
- QR dinámicos: <https://herramient.as/qr-dinamico>
- Guías:
  - [¿QR dinámico o estático?](https://herramient.as/guias/qr-dinamico-o-estatico)
  - [Cambiar el enlace de un QR impreso](https://herramient.as/guias/cambiar-enlace-qr-impreso)
  - [Cuántas veces se escanea un QR](https://herramient.as/guias/cuantas-veces-se-escanea-un-qr)
  - [QR para la carta de un restaurante](https://herramient.as/guias/carta-restaurante-qr)

## Estructura del repositorio

```text
workflows/<categoría>/<nombre-del-workflow>/
├── README.md           Documentación en inglés
├── README.es.md        Documentación en español
└── workflow.<idioma>.json
scripts/validate-workflows.mjs   Comprobaciones estáticas de los workflows
```

Los nombres de directorios y archivos están en inglés. El nombre del JSON incluye su idioma, por ejemplo `workflow.es.json`. Una variante traducida de un workflow va en el mismo directorio como `workflow.en.json`.

## Validación

Cada workflow se comprueba con un script de Node.js sin dependencias, en local y en GitHub Actions:

```sh
node scripts/validate-workflows.mjs
```

Comprueba la sintaxis JSON, los campos obligatorios, que los IDs y nombres de los nodos sean únicos, las conexiones, los metadatos de la instancia, las credenciales incrustadas y formatos habituales de secretos, los datos fijados (pinData), que el workflow esté inactivo y que las llamadas a la API de herramient.as usen HTTPS. Es una comprobación estática: no ejecuta workflows, no llama a la API y no garantiza detectar todos los secretos.

## Contribuir

Las contribuciones son bienvenidas. Lee [CONTRIBUTING.md](CONTRIBUTING.md) (en inglés) para conocer las convenciones de los workflows nuevos y [SECURITY.md](SECURITY.md) para informar de problemas de seguridad.

## Licencia

Los workflows, scripts y documentación de este repositorio se publican bajo la [licencia MIT](LICENSE). La licencia no cubre el acceso a la API de herramient.as ni a ningún otro servicio externo.
