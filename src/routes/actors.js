const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const ActorService = require('../services/actor.service');
const ActorDTO = require('../dto/actor.dto');
const authenticateToken = require('../middlewares/auth.middleware'); //middleware

const actorValidators = [
    body('first_name').notEmpty().withMessage('El nombre es obligatorio'),
    body('last_name').notEmpty().withMessage('El apellido es obligatorio'),
];

/**
 * @swagger
 * tags:
 *   - name: Actores
 *     description: Endpoints para gestionar actores
 */

/**
 * @swagger
 * /api/actors:
 *   get:
 *     summary: Obtiene la lista de actores (requiere autenticación)
 *     tags: [Actores]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de actores obtenida con éxito
 *       401:
 *         description: Acceso no autorizado, token inválido o no proporcionado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/', authenticateToken, async (req, res) => { // GET asincrona listar los actores
    try {
        const actors = await ActorService.getAllActors(); //Llamamos al Service

        // Convertimos a DTO antes de enviar al cliente
        const actorDTOs = actors.map(actor => new ActorDTO(actor));
        res.json(actorDTOs);
    } catch (error) {
        res.status(500).json({ error: error.message }); //error 500
    }
});

/**
 * @swagger
 * /api/actors/{id}:
 *   get:
 *     summary: Obtiene un actor por ID (requiere autenticación)
 *     tags: [Actores]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del actor a obtener
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Actor obtenido con éxito
 *       401:
 *         description: Acceso no autorizado, token inválido o no proporcionado
 *       404:
 *         description: Actor no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.get('/:id', authenticateToken, async (req, res) => { // GET asincrona con ID cargar actor por ID
    try {
        const actor = await ActorService.getActorById(req.params.id);
        if (!actor)
            return res.status(404).json({ error: 'Actor no encontrado' });

        // Convertimos a DTO antes de enviar
        const actorDTO = new ActorDTO(actor);
        res.json(actorDTO);
    } catch (error) {
        res.status(500).json({ error: error.message }); //error 500
    }
});

/**
 * @swagger
 * /api/actors:
 *   post:
 *     summary: Crea un nuevo actor (requiere autenticación)
 *     tags: [Actores]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [first_name, last_name]
 *             properties:
 *               first_name:
 *                 type: string
 *                 example: John
 *               last_name:
 *                 type: string
 *                 example: Doe
 *     responses:
 *       201:
 *         description: Actor creado con éxito
 *       400:
 *         description: Error en los datos de entrada
 *       401:
 *         description: Acceso no autorizado, token inválido o no proporcionado
 *       500:
 *         description: Error interno del servidor
 */
router.post('/', authenticateToken, actorValidators, async (req, res) => { // POST crear un actor
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const actor = await ActorService.createActor(req.body);
        const actorDTO = new ActorDTO(actor);
        res.status(201).json(actorDTO);
    } catch (error) {
        res.status(500).json({ error: error.message }); //error 500
    }
});

/**
 * @swagger
 * /api/actors/{id}:
 *   put:
 *     summary: Actualiza un actor existente (requiere autenticación)
 *     tags: [Actores]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del actor a actualizar
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [first_name, last_name]
 *             properties:
 *               first_name:
 *                 type: string
 *                 example: John
 *               last_name:
 *                 type: string
 *                 example: Doe
 *     responses:
 *       200:
 *         description: Actor actualizado con éxito
 *       400:
 *         description: Error en los datos de entrada
 *       401:
 *         description: Acceso no autorizado, token inválido o no proporcionado
 *       404:
 *         description: Actor no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.put('/:id', authenticateToken, actorValidators, async (req, res) => { // PUT actualizar un actor
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const actor = await ActorService.updateActor(req.params.id, req.body);
        if (!actor)
            return res.status(404).json({ error: 'Actor no encontrado' });
        const actorDTO = new ActorDTO(actor);
        res.json(actorDTO);
    } catch (error) {
        res.status(500).json({ error: error.message }); //error 500
    }
});

/**
 * @swagger
 * /api/actors/{id}:
 *   delete:
 *     summary: Elimina un actor (requiere autenticación)
 *     tags: [Actores]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del actor a eliminar
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       204:
 *         description: Actor eliminado con éxito
 *       401:
 *         description: Acceso no autorizado, token inválido o no proporcionado
 *       404:
 *         description: Actor no encontrado
 *       500:
 *         description: Error interno del servidor
 */
router.delete('/:id', authenticateToken, async (req, res) => { // DELETE eliminar un actor
    try {
        const deleted = await ActorService.deleteActor(req.params.id);
        if (!deleted)
            return res.status(404).json({ error: 'Actor no encontrado' });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message }); //error 500
    }
});

module.exports = router;
