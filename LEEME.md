# Mi Recorrido (Vue + Capacitor) - Etapa 4

## Requisitos
- Node.js 22 o superior
- Android Studio (versión reciente)

## Primera vez
En la terminal de Visual Studio Code, dentro de esta carpeta:

    npm install
    npm run build
    npx cap add android
    npx cap sync android
    npx cap open android

En Android Studio espera "Gradle Sync", conecta el celular (con depuración por USB) y pulsa Run.

## Después de cada cambio

    npm run android

Con `npm run dev` se puede probar en el navegador, pero ahí la ubicación solo se registra con la página abierta. En segundo plano solo funciona en el celular o emulador.

## Organización del código (src)
- `views`: una vista por pantalla.
- `complements`: piezas que se reutilizan en las vistas (mapa, lugar).
- `router`: las rutas y cuándo se puede entrar a cada una.
- `store`: el estado del recorrido y sus acciones.
- `services`: base de datos, ubicación, nombres de lugares, PDF, cálculos y formatos.

## Generar el .aab
Android Studio: Build > Generate Signed App Bundle / APK > Android App Bundle.
Guarda bien el archivo de firma y sus contraseñas.

## Qué probar (etapa 3)
- Haz un recorrido con una detención de 3 minutos, guárdalo y revisa el mapa y los nombres.
- Toca "Editar nombre", cierra la app y comprueba que el nombre se mantiene.
- Sin internet se ven las coordenadas; con internet, al abrir de nuevo el resumen, aparecen los nombres.

## Qué probar (etapa 4)
- Abre un recorrido guardado, toca "Compartir PDF" y envíalo por WhatsApp y por correo.

## Límites
- El mapa necesita internet. Los servidores de OpenStreetMap no permiten descargar mapas para uso sin conexión.
- Los servidores públicos de mapas y nombres tienen límites de uso: sirven para pruebas y pocos usuarios.

## Todavía no incluye
Mapas sin conexión.
