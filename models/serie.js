class Serie {
    constructor(nombre, anio, temporadas) {
        this.nombre = nombre;
        this.anio = Number(anio);
        this.temporadas = Number(temporadas);
    }

    toString() {
        return `${this.nombre}, ${this.anio}, ${this.temporadas}`;
    }
}

module.exports = Serie;