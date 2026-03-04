const http = require('http');
const fs = require('fs').promises;
const url = require('url');

const Pelicula = require('./models/pelicula');
const Serie = require('./models/serie');

const PORT = 3000;

const server = http.createServer(async (req, res) => {

    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const query = parsedUrl.query;

    // SERVIR HTML
    if (req.method === 'GET' && pathname === '/') {
        const html = await fs.readFile('./public/index.html', 'utf8');
        res.writeHead(200, { 'Content-Type': 'text/html' });
        return res.end(html);
    }

    if (req.method === 'GET' && pathname === '/app.js') {
        const js = await fs.readFile('./public/app.js', 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/javascript' });
        return res.end(js);
    }

    // =====================
    // GET CATALOGO
    // =====================

    if (req.method === 'GET' && pathname === '/catalogo') {

        if (!query.tipo) {
            res.writeHead(400);
            return res.end(JSON.stringify({ error: "Debe indicar tipo" }));
        }

        const archivo = query.tipo === 'peliculas'
            ? 'peliculas.txt'
            : 'series.txt';

        try {
            const data = await fs.readFile(archivo, 'utf8');
            const lineas = data.trim().split('\n');

            let resultado = [];

            if (query.tipo === 'peliculas') {
                resultado = lineas.map(linea => {
                    const [nombre, director, anio] = linea.split(',').map(x => x.trim());
                    return new Pelicula(nombre, director, anio);
                });
            } else {
                resultado = lineas.map(linea => {
                    const [nombre, anio, temporadas] = linea.split(',').map(x => x.trim());
                    return new Serie(nombre, anio, temporadas);
                });
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify(resultado));

        } catch (error) {
            res.writeHead(500);
            return res.end(JSON.stringify({ error: "Error leyendo archivo" }));
        }
    }

    // =====================
    // POST
    // =====================

    if (req.method === 'POST' && pathname === '/catalogo') {

        let body = '';

        req.on('data', chunk => body += chunk);

        req.on('end', async () => {

            try {
                const datos = JSON.parse(body);

                const archivo = datos.tipo === 'pelicula'
                    ? 'peliculas.txt'
                    : 'series.txt';

                let objeto;

                if (datos.tipo === 'pelicula') {
                    objeto = new Pelicula(datos.nombre, datos.director, datos.anio);
                } else {
                    objeto = new Serie(datos.nombre, datos.anio, datos.temporadas);
                }

                await fs.appendFile(archivo, '\n' + objeto.toString());

                res.writeHead(201);
                res.end(JSON.stringify({ mensaje: "Agregado correctamente" }));

            } catch (error) {
                res.writeHead(400);
                res.end(JSON.stringify({ error: "Error en JSON" }));
            }
        });

        return;
    }

    // =====================
    // DELETE
    // =====================

    if (req.method === 'DELETE' && pathname === '/catalogo') {

        if (!query.tipo || !query.nombre) {
            res.writeHead(400);
            return res.end(JSON.stringify({ error: "Debe indicar tipo y nombre" }));
        }

        const archivo = query.tipo === 'peliculas'
            ? 'peliculas.txt'
            : 'series.txt';

        try {
            const data = await fs.readFile(archivo, 'utf8');
            let lineas = data.trim().split('\n');

            lineas = lineas.filter(linea => !linea.startsWith(query.nombre));

            await fs.writeFile(archivo, lineas.join('\n'));

            res.writeHead(200);
            res.end(JSON.stringify({ mensaje: "Eliminado correctamente" }));

        } catch (error) {
            res.writeHead(500);
            res.end(JSON.stringify({ error: "Error eliminando" }));
        }

        return;
    }

    // MÉTODO NO PERMITIDO
    res.writeHead(405);
    res.end(JSON.stringify({ error: "Método no permitido" }));
});

server.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});