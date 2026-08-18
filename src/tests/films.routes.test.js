const request = require('supertest');
const FilmService = require('../services/film.service');
const FilmDTO = require('../dto/film.dto');

jest.mock('../config/db');
jest.mock('../services/film.service');
jest.mock('../dto/film.dto');
jest.mock('../middlewares/auth.middleware', () => (req, res, next) => next()); // simula usuario autenticado

const app = require('../server'); // Asegúrate de que server.js exporte la app

describe('Film Routes', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /api/films', () => {
        it('debería listar todas las películas con DTO aplicado', async () => {
            const mockFilms = [
                { id: 1, title: 'Film 1', description: 'Descripción 1' },
                { id: 2, title: 'Film 2', description: 'Descripción 2' },
            ];
            const mockFilmDTOs = [
                { id: 1, title: 'Film 1', description: 'Descripción 1' },
                { id: 2, title: 'Film 2', description: 'Descripción 2' },
            ];
            FilmService.getAllFilms.mockResolvedValue(mockFilms);
            FilmDTO.mockImplementation((film) => film);

            const response = await request(app).get('/api/films').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(200);
            expect(FilmService.getAllFilms).toHaveBeenCalled();
            expect(response.body).toEqual(mockFilmDTOs);
        });

        it('debería manejar errores en el servidor', async () => {
            FilmService.getAllFilms.mockRejectedValue(new Error('Database error'));
            const response = await request(app).get('/api/films').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ error: 'Database error' });
        });
    });

    describe('GET /api/films/:id', () => {
        it('debería devolver una película específica con DTO aplicado', async () => {
            const mockFilm = { id: 1, title: 'Film 1', description: 'Descripción 1' };
            const mockFilmDTO = { id: 1, title: 'Film 1', description: 'Descripción 1' };
            FilmService.getFilmById.mockResolvedValue(mockFilm);
            FilmDTO.mockImplementation((film) => film);
            const response = await request(app).get('/api/films/1').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(200);
            expect(FilmService.getFilmById).toHaveBeenCalledWith('1');
            expect(response.body).toEqual(mockFilmDTO);
        });

        it('debería devolver 404 si la película no se encuentra', async () => {
            FilmService.getFilmById.mockResolvedValue(null);
            const response = await request(app).get('/api/films/999').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(404);
            expect(response.body).toEqual({ error: 'Pelicula no encontrada' });
        });

        it('debería manejar errores en el servidor', async () => {
            FilmService.getFilmById.mockRejectedValue(new Error('Database error'));
            const response = await request(app).get('/api/films/1').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ error: 'Database error' });
        });
    });

    describe('POST /api/films', () => {
        const validFilm = { title: 'Nueva Película', language_id: 1 };

        it('debería crear una película con DTO aplicado', async () => {
            const mockFilm = { id: 1, title: 'Nueva Película', description: null, releaseYear: null };
            FilmService.createFilm.mockResolvedValue(mockFilm);
            FilmDTO.mockImplementation((film) => film);

            const response = await request(app)
                .post('/api/films')
                .set('Authorization', 'Bearer mockToken')
                .send(validFilm);

            expect(response.status).toBe(201);
            expect(FilmService.createFilm).toHaveBeenCalledWith(validFilm);
            expect(response.body).toEqual(mockFilm);
        });

        it('debería devolver 400 si faltan campos obligatorios', async () => {
            const response = await request(app)
                .post('/api/films')
                .set('Authorization', 'Bearer mockToken')
                .send({ description: 'Sin título ni idioma' });

            expect(response.status).toBe(400);
            expect(FilmService.createFilm).not.toHaveBeenCalled();
        });

        it('debería manejar errores en el servidor', async () => {
            FilmService.createFilm.mockRejectedValue(new Error('Database error'));
            const response = await request(app)
                .post('/api/films')
                .set('Authorization', 'Bearer mockToken')
                .send(validFilm);

            expect(response.status).toBe(500);
            expect(response.body).toEqual({ error: 'Database error' });
        });
    });

    describe('PUT /api/films/:id', () => {
        const validFilm = { title: 'Película Actualizada', language_id: 1 };

        it('debería actualizar una película con DTO aplicado', async () => {
            const mockFilm = { id: 1, title: 'Película Actualizada', description: null, releaseYear: null };
            FilmService.updateFilm.mockResolvedValue(mockFilm);
            FilmDTO.mockImplementation((film) => film);

            const response = await request(app)
                .put('/api/films/1')
                .set('Authorization', 'Bearer mockToken')
                .send(validFilm);

            expect(response.status).toBe(200);
            expect(FilmService.updateFilm).toHaveBeenCalledWith('1', validFilm);
            expect(response.body).toEqual(mockFilm);
        });

        it('debería devolver 404 si la película no existe', async () => {
            FilmService.updateFilm.mockResolvedValue(null);
            const response = await request(app)
                .put('/api/films/999')
                .set('Authorization', 'Bearer mockToken')
                .send(validFilm);

            expect(response.status).toBe(404);
            expect(response.body).toEqual({ error: 'Pelicula no encontrada' });
        });

        it('debería devolver 400 si faltan campos obligatorios', async () => {
            const response = await request(app)
                .put('/api/films/1')
                .set('Authorization', 'Bearer mockToken')
                .send({ description: 'Sin título ni idioma' });

            expect(response.status).toBe(400);
            expect(FilmService.updateFilm).not.toHaveBeenCalled();
        });

        it('debería manejar errores en el servidor', async () => {
            FilmService.updateFilm.mockRejectedValue(new Error('Database error'));
            const response = await request(app)
                .put('/api/films/1')
                .set('Authorization', 'Bearer mockToken')
                .send(validFilm);

            expect(response.status).toBe(500);
            expect(response.body).toEqual({ error: 'Database error' });
        });
    });

    describe('DELETE /api/films/:id', () => {
        it('debería eliminar una película', async () => {
            FilmService.deleteFilm.mockResolvedValue(true);
            const response = await request(app).delete('/api/films/1').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(204);
            expect(FilmService.deleteFilm).toHaveBeenCalledWith('1');
        });

        it('debería devolver 404 si la película no existe', async () => {
            FilmService.deleteFilm.mockResolvedValue(false);
            const response = await request(app).delete('/api/films/999').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(404);
            expect(response.body).toEqual({ error: 'Pelicula no encontrada' });
        });

        it('debería manejar errores en el servidor', async () => {
            FilmService.deleteFilm.mockRejectedValue(new Error('Database error'));
            const response = await request(app).delete('/api/films/1').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ error: 'Database error' });
        });
    });
});
