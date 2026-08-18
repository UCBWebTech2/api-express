// controllers/film.controller.js
const { validationResult } = require('express-validator');
const FilmService = require('../services/film.service');
const FilmDTO = require('../dto/film.dto');

// GET /api/films
exports.getAllFilms = async (req, res) => {
    try {
        const films = await FilmService.getAllFilms(); //Llamamos al Services

        // Convertimos a DTO antes de enviar al cliente
        const filmDTOs = films.map(film => new FilmDTO(film));
        res.json(filmDTOs);
    } catch (error) {
        res.status(500).json({ error: error.message }); //error 500
    }
};

// GET /api/films/:id
exports.getFilmById = async (req, res) => {
    try {
        const film = await FilmService.getFilmById(req.params.id);
        if (!film)
            return res.status(404).json({ error: 'Pelicula no encontrada' });

        // Convertimos a DTO antes de enviar
        const filmDTO = new FilmDTO(film);
        res.json(filmDTO);
    } catch (error) {
        res.status(500).json({ error: error.message }); //error 500
    }
};

// POST /api/films
exports.createFilm = async (req, res) => {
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
};

// PUT /api/films/:id
exports.updateFilm = async (req, res) => {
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
};

// DELETE /api/films/:id
exports.deleteFilm = async (req, res) => {
    try {
        const deleted = await FilmService.deleteFilm(req.params.id);
        if (!deleted)
            return res.status(404).json({ error: 'Pelicula no encontrada' });
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ error: error.message }); //error 500
    }
};
