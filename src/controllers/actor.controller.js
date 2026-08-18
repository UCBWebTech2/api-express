// controllers/actor.controller.js
const { validationResult } = require('express-validator');
const ActorService = require('../services/actor.service');
const ActorDTO = require('../dto/actor.dto');

// GET /api/actors
exports.getAllActors = async (req, res) => {
    try {
        const actors = await ActorService.getAllActors(); //Llamamos al Service

        // Convertimos a DTO antes de enviar al cliente
        const actorDTOs = actors.map(actor => new ActorDTO(actor));
        res.json(actorDTOs);
    } catch (error) {
        res.status(500).json({ error: error.message }); //error 500
    }
};

// GET /api/actors/:id
exports.getActorById = async (req, res) => {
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
};

// POST /api/actors
exports.createActor = async (req, res) => {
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
};

// PUT /api/actors/:id
exports.updateActor = async (req, res) => {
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
};

// DELETE /api/actors/:id
exports.deleteActor = async (req, res) => {
    try {
        const deleted = await ActorService.deleteActor(req.params.id);
        if (!deleted)
            return res.status(404).json({ error: 'Actor no encontrado' });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message }); //error 500
    }
};
