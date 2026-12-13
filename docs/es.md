# NX584 (Caddx)

Supervisa y arma centrales de alarma GE/Caddx desde Gladys, mediante un servidor NX584 en tu red local.

## Requisitos

Una central GE/Caddx (NX-4, NX-6, NX-8, NX-8E...) con interfaz serie (NX-584 o la integrada), conectada a un ordenador que ejecute el servidor [pynx584](https://github.com/kk7ds/pynx584) (`nx584_server`, puerto 5007 por defecto). El servidor NX584 no tiene autenticación: manténgalo en su red local y nunca lo exponga a Internet.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **NX584 (Caddx)** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

- **Dirección del servidor** y **Puerto**: dónde responde el servidor NX584.
- **Código maestro** (opcional): solo necesario para desarmar. Se guarda como secreto y nunca se escribe en los registros.
- **Intervalo de actualización**: segundos entre dos lecturas de la central (10 por defecto). Define la rapidez de los disparadores.

Use el botón **Probar la conexión** y luego la pestaña **Descubrimiento**: cada partición y cada zona de la central se ofrece como dispositivo.

## Dispositivos

- **Zona**: un sensor de apertura, a 1 mientras la zona está abierta (puerta, ventana, movimiento...). Las zonas se identifican por su número en la central.
- **Partición de alarma**: un interruptor **Armada** (encendido = armada ausente, apagado = desarmada con el código maestro) y un sensor **Sirena** de solo lectura.

## Escenas y paneles

Disparadores: **Zona abierta**, **Sirena activada**, **Alarma armada o desarmada** (un evento por cambio, ninguno por lo que ya está abierto al arrancar).

Acciones: **Armar la alarma** (ausente o en casa), **Desarmar la alarma** (requiere el código maestro), **Leer la central ahora**.

Widget **Estado de la alarma**: estado de la alarma, zonas abiertas y anuladas, y accesos para armar. A propósito no hay botón de desarmado en el panel.

## Límites

Los comandos de armado y desarmado se aplican a toda la central, sea cual sea la partición. La anulación de zonas y los botones de pánico aún no son compatibles.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-nx584-caddx/issues).
