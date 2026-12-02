# Caos Voxel — 32sosayon

Juego/animación de caos en 3D: ciudad infinita, destrucción, coches, mods (Segador, Dragón del Vacío…).

**Descarga el APK:** pestaña *Releases* de este repositorio (cada versión se compila sola).

## Sígueme
- ▶ YouTube: https://www.youtube.com/@32sosayon
- ♪ TikTok: https://www.tiktok.com/@32sosayon

Hecho por **32sosayon**.

## Jugar en Android
Descarga el APK directo desde el repo: [apk/caos.apk](apk/caos.apk) (botón *Download raw file*) o desde [Releases](../../releases/latest). Instálalo permitiendo "orígenes desconocidos".

## Jugar en PC
Doble clic en `jugar.bat`.

## Jugar en Linux

Necesitas Node.js y un navegador con WebGL. No hace falta instalar npm ni Android Studio para ejecutar los archivos web incluidos.

```sh
sh jugar.sh --check       # comprueba los archivos y la sintaxis del servidor
sh jugar.sh               # abre http://127.0.0.1:8080 en el navegador
PORT=8090 sh jugar.sh     # otro puerto, si 8080 está en uso
```

El servidor solo escucha en este equipo y conserva las grabaciones en `videos/`. Ejecuta el proyecto desde una carpeta con permiso de escritura si vas a grabar. Detén el servidor con Ctrl+C. No abras `www/index.html` por `file://`: el juego usa peticiones HTTP.
