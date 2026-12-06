# Lupita · lupita.site

Tienda de piñatas en HTML estático. No necesita base de datos ni servidor especial: solo un servidor web (Nginx, Apache o Caddy).

## Qué hay en la carpeta

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Portada: piñatas para Peques, Cómo funciona, Envíos y Dudas |
| `adultos.html` | Piñatas para adultos (+18), con aviso de edad al entrar, Envíos y Dudas |
| `personalizada.html` | Pedir presupuesto de una piñata a medida, Envíos y Dudas |
| `aviso-legal.html` | Aviso legal (STB Global Solutions LLC) |
| `terminos.html` | Términos y condiciones de compra, envíos, devoluciones y garantía |
| `privacidad.html` | Política de privacidad |
| `cookies.html` | Política de cookies |
| `legal.html` | Redirige a aviso-legal.html (por enlaces antiguos) |
| `catalogo.json` | **Precios** de cada piñata y de los envíos. Para cambiar un precio, cambia solo el número |
| `gracias.html` | Página que ve el cliente después de pagar |
| `servidor-pagos/worker.js` | Servidor de pagos (Cloudflare Worker). Lee los precios de catalogo.json y crea el pago en Stripe |
| `css/fuentes.css` + `fonts/` | Fuentes Baloo 2 y Nunito alojadas en la web (sin Google) |
| `css/lupita.css` | Colores, letras y diseño de la marca |
| `js/config.js` | **Lo único que se cambia a mano**: WhatsApp, precio, envíos y enlaces de pago |
| `js/tienda.js` | Catálogo de piñatas y funcionamiento de la tienda |
| `img/pinatas/` | Fotos de las piñatas sin fondo (WebP) |
| `img/marca/` | Logos, favicon e icono |

## Cambios frecuentes

- **Número de WhatsApp:** `js/config.js` → `whatsapp: "34612345678"`.
- **Precios de envío:** `js/config.js` → `envios`.
- **Pagos con Stripe:** crea 3 *Payment Links* en Stripe (41 €, 45 € y 35 €) y pégalos en `js/config.js` → `pagos`. La web añade la piñata elegida como `client_reference_id`, así sabrás cuál compró. Mientras estén vacíos, el cliente pide por WhatsApp.
- **Añadir una piñata:** sube la foto sin fondo a `img/pinatas/nombre.webp` y añade una línea en `PEQUES` o `ADULTOS` de `js/tienda.js`.

## Publicar en el VPS (Nginx)

```bash
# 1. Copiar los archivos
sudo mkdir -p /var/www/lupita.site
sudo rsync -av --delete ./ /var/www/lupita.site/ --exclude .git --exclude README.md

# 2. Configurar Nginx: /etc/nginx/sites-available/lupita.site
server {
    listen 80;
    server_name lupita.site www.lupita.site;
    root /var/www/lupita.site;
    index index.html;
    location / { try_files $uri $uri/ =404; }
    location ~* \.(webp|png|svg|css|js)$ { expires 30d; add_header Cache-Control "public"; }
}

# 3. Activar y poner HTTPS gratis
sudo ln -s /etc/nginx/sites-available/lupita.site /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d lupita.site -d www.lupita.site
```

El dominio `lupita.site` debe apuntar (registro A) a la IP del VPS.
