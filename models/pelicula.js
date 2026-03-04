class Pelicula {
    constructor(nombre, director, anio) {
        this.nombre = nombre;
        this.director = director;
        this.anio = Number(anio);
    }

    toString() {
        return `${this.nombre}, ${this.director}, ${this.anio}`;
    }
}

module.exports = Pelicula;