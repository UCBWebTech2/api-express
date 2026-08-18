// services/actor.service.js
const db = require('../config/db');
const Actor = require('../models/actor.entity');

class ActorService {
    // Obtener todos los actores
    static async getAllActors() {
        try {
            const { rows } = await db.query('SELECT * FROM actor');
            return rows.map(row => new Actor(row)); // Convertimos a entidad Actor
        } catch (error) {
            throw new Error('Error al obtener los actores');
        }
    }

    // Obtener un actor por ID
    static async getActorById(id) {
        try {
            const { rows } = await db.query('SELECT * FROM actor WHERE actor_id = $1', [id]);
            if (rows.length === 0) return null;
            return new Actor(rows[0]); // Convertimos a entidad Actor
        } catch (error) {
            throw new Error('Error al obtener el actor');
        }
    }

    // Crear un actor
    static async createActor({ first_name, last_name }) {
        try {
            const { rows } = await db.query(
                'INSERT INTO actor (first_name, last_name) VALUES ($1, $2) RETURNING *',
                [first_name, last_name]
            );
            return new Actor(rows[0]);
        } catch (error) {
            throw new Error('Error al crear el actor');
        }
    }

    // Actualizar un actor existente
    static async updateActor(id, { first_name, last_name }) {
        try {
            const { rows } = await db.query(
                'UPDATE actor SET first_name = $1, last_name = $2 WHERE actor_id = $3 RETURNING *',
                [first_name, last_name, id]
            );
            if (rows.length === 0) return null;
            return new Actor(rows[0]);
        } catch (error) {
            throw new Error('Error al actualizar el actor');
        }
    }

    // Eliminar un actor
    static async deleteActor(id) {
        try {
            const { rows } = await db.query('DELETE FROM actor WHERE actor_id = $1 RETURNING actor_id', [id]);
            return rows.length > 0;
        } catch (error) {
            throw new Error('Error al eliminar el actor');
        }
    }
}

module.exports = ActorService;
