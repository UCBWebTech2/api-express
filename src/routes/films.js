const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const FilmService = require('../services/film.service');
const FilmDTO = require('../dto/film.dto'); //* agregar dto
const authenticateToken = require('../middlewares/auth.middleware'); //middleware

const filmValidators = [
    body('title').notEmpty().withMessage('El título es obligatorio'),
    body('language_id').notEmpty().withMessage('language_id es obligatorio').isInt().withMessage('language_id debe ser un número entero'),
    body('description').optional({ nullable: true }).isString().withMessage('La descripción debe ser texto'),
    body('release_year').optional({ nullable: true }).isInt({ min: 1901, max: 2155 }).withMessage('release_year debe estar entre 1901 y 2155'),
    body('rental_duration').optional({ nullable: true }).isInt({ min: 1 }).withMessage('rental_duration debe ser un entero positivo'),
    body('rental_rate').optional({ nullable: true }).isFloat({ min: 0 }).withMessage('rental_rate debe ser un número positivo'),
    body('length').optional({ nullable: true }).isInt({ min: 0 }).withMessage('length debe ser un entero positivo'),
    body('rating').optional({ nullable: true }).isIn(['G', 'PG', 'PG-13', 'R', 'NC-17']).withMessage('rating inválido'),
];

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     BearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *
 * tags:
 *   - name: Películas
 *     description: Endpoints para gestionar películas
 */

/**
 * @swagger
 * /api/films:
 *   get:
 *     summary: Obtiene la lista de películas (requiere autenticación)
 *     tags: [Películas]
 *     description: Retorna una lista de todas las películas disponibles en la base de datos.
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de películas obtenida con éxito
 *       401:
 *         description: Acceso no autorizado, token inválido o no proporcionado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', authenticateToken, async(req, res) =>{ // GET asincrona listar las peliculas
    try {
        const films = await FilmService.getAllFilms(); //Llamamos al Services

        // Convertimos a DTO antes de enviar al cliente
        const filmDTOs = films.map(film => new FilmDTO(film));
        res.json(filmDTOs);
    } catch (error) {
        res.status(500).json({error: error.message }); //error 500
    }
});

/**
 * @swagger
 * /api/films/{id}:
 *   get:
 *     summary: Obtiene una película por ID (requiere autenticación)
 *     tags: [Películas]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de la película a obtener
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Película obtenida con éxito
 *       401:
 *         description: Acceso no autorizado, token inválido o no proporcionado
 *       404:
 *         description: Película no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', authenticateToken, async(req, res) =>{ // GET asincrona con ID cargar pelicula por ID
    try {
        const film = await FilmService.getFilmById(req.params.id);
        if(!film)
            return res.status(404).json({error:'Pelicula no encontrada'});

        // Convertimos a DTO antes de enviar
        const filmDTO = new FilmDTO(film);
        res.json(filmDTO);
    } catch (error) {
        res.status(500).json({error: error.message }); //error 500
    }
});

/**
 * @swagger
 * /api/films:
 *   post:
 *     summary: Crea una nueva película (requiere autenticación)
 *     tags: [Películas]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, language_id]
 *             properties:
 *               title:
 *                 type: string
 *                 example: Mi Película
 *               description:
 *                 type: string
 *                 example: Una gran historia
 *               release_year:
 *                 type: integer
 *                 example: 2024
 *               language_id:
 *                 type: integer
 *                 example: 1
 *               rental_duration:
 *                 type: integer
 *                 example: 3
 *               rental_rate:
 *                 type: number
 *                 example: 4.99
 *               length:
 *                 type: integer
 *                 example: 120
 *               rating:
 *                 type: string
 *                 example: PG-13
 *     responses:
 *       201:
 *         description: Película creada con éxito
 *       400:
 *         description: Error en los datos de entrada
 *       401:
 *         description: Acceso no autorizado, token inválido o no proporcionado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticateToken, filmValidators, async (req, res) => { // POST crear una película
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const film = await FilmService.createFilm(req.body);
        const filmDTO = new FilmDTO(film);
        res.status(201).json(filmDTO);
    } catch (error) {
        res.status(500).json({ error: error.message }); //error 500
    }
});

/**
 * @swagger
 * /api/films/{id}:
 *   put:
 *     summary: Actualiza una película existente (requiere autenticación)
 *     tags: [Películas]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de la película a actualizar
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, language_id]
 *             properties:
 *               title:
 *                 type: string
 *                 example: Mi Película Actualizada
 *               description:
 *                 type: string
 *                 example: Una gran historia
 *               release_year:
 *                 type: integer
 *                 example: 2024
 *               language_id:
 *                 type: integer
 *                 example: 1
 *               rental_duration:
 *                 type: integer
 *                 example: 3
 *               rental_rate:
 *                 type: number
 *                 example: 4.99
 *               length:
 *                 type: integer
 *                 example: 120
 *               rating:
 *                 type: string
 *                 example: PG-13
 *     responses:
 *       200:
 *         description: Película actualizada con éxito
 *       400:
 *         description: Error en los datos de entrada
 *       401:
 *         description: Acceso no autorizado, token inválido o no proporcionado
 *       404:
 *         description: Película no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', authenticateToken, filmValidators, async (req, res) => { // PUT actualizar una película
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const film = await FilmService.updateFilm(req.params.id, req.body);
        if (!film)
            return res.status(404).json({ error: 'Pelicula no encontrada' });
        const filmDTO = new FilmDTO(film);
        res.json(filmDTO);
    } catch (error) {
        res.status(500).json({ error: error.message }); //error 500
    }
});

/**
 * @swagger
 * /api/films/{id}:
 *   delete:
 *     summary: Elimina una película (requiere autenticación)
 *     tags: [Películas]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de la película a eliminar
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       204:
 *         description: Película eliminada con éxito
 *       401:
 *         description: Acceso no autorizado, token inválido o no proporcionado
 *       404:
 *         description: Película no encontrada
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', authenticateToken, async (req, res) => { // DELETE eliminar una película
    try {
        const deleted = await FilmService.deleteFilm(req.params.id);
        if (!deleted)
            return res.status(404).json({ error: 'Pelicula no encontrada' });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message }); //error 500
    }
});

module.exports = router;
