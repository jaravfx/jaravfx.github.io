# Página de JaraVFX

| Quiero cambiar | Archivo |
|---|---|
| WhatsApp, redes, videos, departamentos | `config.js` |
| Cualquier texto (español e inglés) | `i18n.js` |
| Colores, tamaños, espacios | `styles.css` |

Para ver la página en tu computador, abre `index.html` con doble clic. Para revisar un idioma, agrega `?lang=es` o `?lang=en` a la dirección.

## Agregar un video

1. Comprime las dos versiones y la portada. Corre esto en PowerShell, dentro de esta carpeta, cambiando `MI VIDEO.mp4` y `nombre`:

   Versión completa, con sonido:

   ```powershell
   ffmpeg -i "MI VIDEO.mp4" -vf "scale=-2:720" -c:v libx264 -preset slow -crf 23 -maxrate 3M -bufsize 8M -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart assets/video/nombre.mp4
   ```

   Loop de 7 segundos sin sonido. `-ss 3` es el segundo donde empieza:

   ```powershell
   ffmpeg -ss 3 -t 7 -i "MI VIDEO.mp4" -vf "scale=960:-2,fps=24" -an -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart assets/video/nombre-loop.mp4
   ```

   Portada, tomada del segundo 3:

   ```powershell
   ffmpeg -ss 3 -i "MI VIDEO.mp4" -frames:v 1 -vf "scale=1280:-2" -quality 78 assets/img/nombre.webp
   ```

2. En `config.js`, copia un bloque de `videos` y cambia el id, las rutas y la duración.
3. En `i18n.js`, agrega en `videos` una descripción corta, en `es` y en `en`. No se ve en la página: es para lectores de pantalla.

GitHub no acepta archivos de más de 100 MB.

## Agregar un departamento

1. En `config.js`, copia un bloque de `departamentos` y cambia el id, por ejemplo `inmobiliaria`.
2. En `i18n.js`, agrega `inmobiliaria` dentro de `departamentos`, en `es` y en `en`, con los mismos campos que los otros.

El menú, el bloque, el filtro y el mensaje de WhatsApp aparecen solos.

## Publicar en GitHub Pages

La carpeta ya está conectada a `github.com/jaravfx/jaravfx.github.io`, y la página queda en `https://jaravfx.github.io`.

Solo la primera vez: en el repositorio, entra a **Settings > Pages**. En **Source** elige **Deploy from a branch**, rama **main**, carpeta **/ (root)**, y guarda.

Para publicar un cambio, corre uno por uno en PowerShell, dentro de esta carpeta:

```powershell
git add .
```
```powershell
git commit -m "Cambio"
```
```powershell
git push
```

## Conectar jaravfx.com más adelante

1. Compra el dominio en cualquier registrador.
2. En GitHub, **Settings > Pages > Custom domain**, escribe `jaravfx.com` y guarda. Hazlo antes de tocar el DNS, para que nadie más pueda reclamar el dominio. GitHub crea un archivo `CNAME` en el repositorio: corre `git pull` para tenerlo en tu computador.
3. En el DNS del dominio crea estos registros:

   | Tipo | Nombre | Valor |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | jaravfx.github.io |

4. Espera a que GitHub verifique el dominio (puede tardar hasta 24 horas) y activa **Enforce HTTPS**.
5. En `index.html`, cambia `https://jaravfx.github.io` por `https://jaravfx.com` en `canonical`, `og:url` y `og:image`.

## Fuentes

- Chorus: uso comercial permitido según su `readme.txt`.
- Strretch Sans: el archivo gratuito dice "Free For Personal Use". No está incluida. Al tener la licencia, se activa en la variable `--accent` de `styles.css`.
- Space Grotesk y JetBrains Mono: Google Fonts.
