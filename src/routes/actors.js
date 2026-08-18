const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const actorController = require('../controllers/actor.controller');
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
router.get('/', authenticateToken, actorController.getAllActors);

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
router.get('/:id', authenticateToken, actorController.getActorById);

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
router.post('/', authenticateToken, actorValidators, actorController.createActor);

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
router.put('/:id', authenticateToken, actorValidators, actorController.updateActor);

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
router.delete('/:id', authenticateToken, actorController.deleteActor);

module.exports = router;
