// services/film.service.js
const db = require('../config/db');
const Film = require('../models/film.entity');

class FilmService {
    // Obtener todas las películas
    static async getAllFilms() {
        try {
            const { rows } = await db.query('SELECT * FROM film');
            return rows.map(row => new Film(row)); // Convertimos a entidad Film
        } catch (error) {
            throw new Error('Error al obtener las películas');
        }
    }

    // Obtener una película por ID
    static async getFilmById(id) {
        try {
            const { rows } = await db.query('SELECT * FROM film WHERE film_id = $1', [id]);
            if (rows.length === 0) return null;
            return new Film(rows[0]); // Convertimos a entidad Film
        } catch (error) {
            throw new Error('Error al obtener la película');
        }
    }

    // Crear una película
    static async createFilm({ title, description, release_year, language_id, rental_duration, rental_rate, length, rating }) {
        try {
            const { rows } = await db.query(
                `INSERT INTO film (title, description, release_year, language_id, rental_duration, rental_rate, length, rating)
                 VALUES ($1, $2, $3, $4, COALESCE($5, 3), COALESCE($6, 4.99), $7, COALESCE($8::mpaa_rating, 'G'))
                 RETURNING *`,
                [title, description, release_year, language_id, rental_duration, rental_rate, length, rating]
            );
            return new Film(rows[0]);
        } catch (error) {
            throw new Error('Error al crear la película');
        }
    }

    // Actualizar una película existente
    static async updateFilm(id, { title, description, release_year, language_id, rental_duration, rental_rate, length, rating }) {
        try {
            const { rows } = await db.query(
                `UPDATE film
                 SET title = $1, description = $2, release_year = $3, language_id = $4,
                     rental_duration = COALESCE($5, 3), rental_rate = COALESCE($6, 4.99),
                     length = $7, rating = COALESCE($8::mpaa_rating, 'G')
                 WHERE film_id = $9
                 RETURNING *`,
                [title, description, release_year, language_id, rental_duration, rental_rate, length, rating, id]
            );
            if (rows.length === 0) return null;
            return new Film(rows[0]);
        } catch (error) {
            throw new Error('Error al actualizar la película');
        }
    }

    // Eliminar una película
    static async deleteFilm(id) {
        try {
            const { rows } = await db.query('DELETE FROM film WHERE film_id = $1 RETURNING film_id', [id]);
            return rows.length > 0;
        } catch (error) {
            throw new Error('Error al eliminar la película');
        }
    }
}

module.exports = FilmService;
