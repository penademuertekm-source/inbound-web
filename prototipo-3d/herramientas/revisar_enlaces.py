"""Revisa los enlaces de la web antes de publicar.

Uso (desde la carpeta del proyecto):
    python prototipo-3d/herramientas/revisar_enlaces.py           # todo, también los enlaces de afuera
    python prototipo-3d/herramientas/revisar_enlaces.py --local   # sin internet

Revisa:
1. Que existan los archivos que enlazan las páginas (fotos, modelos 3D, páginas legales) y los #anclas.
2. Que no haya enlaces a servicios que ya fallaron o que dependen de terceros (ig.me, acortadores).
3. Que el WhatsApp, el Instagram y el correo sean los mismos en la portada, el carrito y las páginas legales.
4. Que los enlaces de afuera respondan. Instagram y WhatsApp bloquean las pruebas automáticas:
   esos se marcan para revisar a mano en el celular.
5. Cuántos datos en amarillo (pendientes) quedan en las páginas legales.

Sale con código 1 si hay errores, para que no se publique así.
"""
import argparse
import re
import sys
import urllib.error
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

PAGINAS = ['index.html', 'prototipo-3d/index.html', 'legal/terminos.html', 'legal/privacidad.html', 'legal/cambios-y-garantia.html']
SCRIPTS = ['carrito.js', 'prototipo-3d/visor.js', 'prototipo-3d/taller.js', 'prototipo-3d/carga.js']
# servicios que ya fallaron o que la marca no controla: si se caen, se cae la venta
PROHIBIDOS = {
    'ig.me': 'ig.me falló el 05-12-2026 (error 429) y Meta no lo admite en la web; usa https://www.instagram.com/<usuario>/',
    'bit.ly': 'acortador de terceros', 'linktr.ee': 'servicio de terceros', 'tinyurl.com': 'acortador de terceros',
    'api.whatsapp.com': 'usa https://wa.me/<número>',
}
BLOQUEAN_ROBOTS = ('instagram.com', 'wa.me', 'whatsapp.com', 'facebook.com', 'threads.net')
SIN_COMENTARIOS = re.compile(r'/\*.*?\*/|<!--.*?-->', re.S)


def no_se_publica(ruta):
    """Lo que firebase.json deja fuera: en local abre, publicado da 404."""
    partes = ruta.split('/')
    return any(x.startswith(('.', '_')) and x not in ('.', '..') for x in partes) or ruta.endswith(('.md', '.pdf')) or 'herramientas/' in ruta


ASSET = re.compile(r"""['"`]((?:\.\./|\./)?[\w./-]+\.(?:glb|gltf|hdr|ktx2|webp|png|jpe?g|svg|woff2?|mp4|webm|pdf|html|css|js))['"`]""")


class Enlaces(HTMLParser):
    def __init__(self):
        super().__init__()
        self.enlaces, self.ids = [], set()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get('id'):
            self.ids.add(a['id'])
        for k in ('href', 'src', 'poster', 'data-src'):
            if a.get(k):
                self.enlaces.append(a[k])
        for parte in (a.get('srcset') or '').split(','):
            if parte.strip():
                self.enlaces.append(parte.strip().split()[0])
        for url in re.findall(r'url\(["\']?([^"\')]+)', a.get('style') or ''):
            self.enlaces.append(url)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--local', action='store_true', help='no revisa los enlaces de afuera')
    ap.add_argument('--raiz', default='.', help='carpeta del sitio (por defecto, la actual)')
    args = ap.parse_args()
    raiz = Path(args.raiz).resolve()
    errores, avisos, externos = [], [], set()
    whatsapp, instagram, correos = {}, {}, {}
    # los módulos que resuelve el importmap (three/...) no son archivos sueltos
    del_importmap = tuple(k for pg in PAGINAS if (raiz / pg).exists() for k in re.findall(r'"([\w@/.-]+/)"\s*:', ''.join(re.findall(r'<script type="importmap">(.*?)</script>', (raiz / pg).read_text(encoding='utf-8'), re.S))))

    def anotar_contacto(origen, texto):
        for n in re.findall(r'wa\.me/(\d+)', texto):
            whatsapp.setdefault(n, set()).add(origen)
        for u in re.findall(r'instagram\.com/([\w.]+)', texto):
            if u not in ('direct', 'accounts', 'p', 'reel', 'stories'):
                instagram.setdefault(u.lower(), set()).add(origen)
        for c in re.findall(r'mailto:([\w.+-]+@[\w.-]+)', texto):
            correos.setdefault(c.lower(), set()).add(origen)

    def revisar_prohibidos(origen, texto):
        for dominio, por_que in PROHIBIDOS.items():
            if re.search(r'(?<![\w.])' + re.escape(dominio) + '/', texto):   # con barra: un enlace, no un comentario que lo nombra
                errores.append(f'{origen}: enlace a {dominio}. {por_que}')

    def existe(desde, ruta):
        ruta = ruta.split('#')[0].split('?')[0]
        if not ruta:
            return True
        destino = (raiz / ruta.lstrip('/')) if ruta.startswith('/') else (desde / ruta)
        return destino.exists() or destino.with_suffix('.html').exists() or (destino / 'index.html').exists()

    for pagina in PAGINAS:
        archivo = raiz / pagina
        if not archivo.exists():
            errores.append(f'{pagina}: no existe')
            continue
        texto = archivo.read_text(encoding='utf-8')
        p = Enlaces()
        p.feed(texto)
        revisar_prohibidos(pagina, texto)
        anotar_contacto(pagina, texto)
        for e in p.enlaces:
            if e.startswith(('http://', 'https://', '//')):
                externos.add(e)
            elif e.startswith('#'):
                if len(e) > 1 and e[1:] not in p.ids:
                    errores.append(f'{pagina}: el ancla {e} no existe en la página')
            elif e.startswith(('mailto:', 'tel:', 'data:', 'javascript:', 'blob:')) or '${' in e:
                continue
            elif not existe(archivo.parent, e):
                errores.append(f'{pagina}: falta el archivo {e}')
            elif no_se_publica(e):
                errores.append(f'{pagina}: enlaza {e}, que Firebase no publica (daría 404 en la web)')
        # rutas dentro de los <script> de la página (fotos del Drop, posters...)
        for ruta in set(ASSET.findall(SIN_COMENTARIOS.sub('', texto))) - set(p.enlaces):   # las de los atributos ya se revisaron arriba
            if '://' not in ruta and not ruta.startswith(del_importmap) and not existe(archivo.parent, ruta) and not existe(raiz, ruta):
                errores.append(f'{pagina}: un script usa {ruta}, que no existe')
        if pagina.startswith('legal/'):
            n = texto.count('class="pendiente"')
            if n:
                avisos.append(f'{pagina}: quedan {n} datos en amarillo por completar')
            if 'class="borrador"' in texto:
                avisos.append(f'{pagina}: sigue marcada como borrador (falta la revisión del abogado)')

    for script in SCRIPTS:
        archivo = raiz / script
        if not archivo.exists():
            continue
        texto = archivo.read_text(encoding='utf-8')
        revisar_prohibidos(script, texto)
        anotar_contacto(script, texto)
        externos.update(u for u in re.findall(r"""https?://[^\s'"`)<>]+""", texto) if '${' not in u and 'example' not in u)
        for ruta in ASSET.findall(texto):
            # los módulos del visor cargan las rutas relativas a la página, no al archivo
            if '://' not in ruta and not ruta.startswith(del_importmap) and not any(existe(d, ruta) for d in (archivo.parent, raiz, raiz / 'prototipo-3d')):
                errores.append(f'{script}: usa {ruta}, que no existe')
        for pagina_legal in re.findall(r'\$\{LEGAL\}([\w.-]+)', texto):
            if not (raiz / 'legal' / pagina_legal).exists():
                errores.append(f'{script}: enlaza legal/{pagina_legal}, que no existe')
        m = re.search(r"const WHATSAPP = '(\d*)'", texto)
        if m and m.group(1):
            whatsapp.setdefault(m.group(1), set()).add(script)
            if not re.fullmatch(r'57\d{10}', m.group(1)):
                errores.append(f'{script}: el WhatsApp {m.group(1)} no tiene la forma 57 + 10 dígitos')

    for nombre, valores in (('WhatsApp', whatsapp), ('Instagram', instagram), ('correo', correos)):
        if len(valores) > 1:
            detalle = '; '.join(f'{v} en {", ".join(sorted(o))}' for v, o in valores.items())
            errores.append(f'Hay más de un {nombre}: {detalle}')

    manuales = sorted(u for u in externos if any(d in u for d in BLOQUEAN_ROBOTS))
    if not args.local:
        for url in sorted(externos - set(manuales)):
            estado = pedir(url)
            if not (isinstance(estado, int) and estado < 400):
                errores.append(f'{url} responde {estado}')

    print(f'Revisé {len(PAGINAS)} páginas, {len(SCRIPTS)} scripts y {len(externos)} enlaces de afuera.')
    print(f'WhatsApp: {", ".join(whatsapp) or "ninguno"}. Instagram: {", ".join(instagram) or "ninguno"}. Correo: {", ".join(correos) or "ninguno"}.')
    for titulo, lista in (('ERRORES (arreglar antes de publicar)', errores), ('Avisos', avisos)):
        if lista:
            print(f'\n{titulo}:')
            for x in lista:
                print(f'  - {x}')
    if manuales:
        print('\nRevisa estos a mano en el celular (bloquean las pruebas automáticas):')
        for u in manuales:
            print(f'  - {u}')
        print('  - En el carrito: «Enviar por WhatsApp» abre el chat con el pedido; «Enviar por Instagram» abre el perfil y el pedido se pega en «Mensaje».')
    print('\nResultado:', 'HAY ERRORES' if errores else 'todo bien')
    return 1 if errores else 0


def pedir(url):
    pedido = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (revision de enlaces)'})
    for metodo in ('HEAD', 'GET'):
        pedido.method = metodo
        try:
            with urllib.request.urlopen(pedido, timeout=15) as r:
                return r.status
        except urllib.error.HTTPError as e:
            if metodo == 'GET' or e.code not in (403, 405, 501):
                return e.code
        except Exception as e:  # sin red, DNS, certificado...
            return type(e).__name__
    return 'sin respuesta'


if __name__ == '__main__':
    sys.exit(main())
