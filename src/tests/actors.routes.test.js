const request = require('supertest');
const ActorService = require('../services/actor.service');
const ActorDTO = require('../dto/actor.dto');

jest.mock('../config/db');
jest.mock('../services/actor.service');
jest.mock('../dto/actor.dto');
jest.mock('../middlewares/auth.middleware', () => (req, res, next) => next()); // simula usuario autenticado

const app = require('../server'); // Asegúrate de que server.js exporte la app

describe('Actor Routes', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /api/actors', () => {
        it('debería listar todos los actores con DTO aplicado', async () => {
            const mockActors = [
                { id: 1, firstName: 'John', lastName: 'Doe' },
                { id: 2, firstName: 'Jane', lastName: 'Smith' },
            ];
            const mockActorDTOs = [
                { id: 1, firstName: 'John', lastName: 'Doe' },
                { id: 2, firstName: 'Jane', lastName: 'Smith' },
            ];
            ActorService.getAllActors.mockResolvedValue(mockActors);
            ActorDTO.mockImplementation((actor) => actor);

            const response = await request(app).get('/api/actors').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(200);
            expect(ActorService.getAllActors).toHaveBeenCalled();
            expect(response.body).toEqual(mockActorDTOs);
        });

        it('debería manejar errores en el servidor', async () => {
            ActorService.getAllActors.mockRejectedValue(new Error('Database error'));
            const response = await request(app).get('/api/actors').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ error: 'Database error' });
        });
    });

    describe('GET /api/actors/:id', () => {
        it('debería devolver un actor específico con DTO aplicado', async () => {
            const mockActor = { id: 1, firstName: 'John', lastName: 'Doe' };
            const mockActorDTO = { id: 1, firstName: 'John', lastName: 'Doe' };
            ActorService.getActorById.mockResolvedValue(mockActor);
            ActorDTO.mockImplementation((actor) => actor);
            const response = await request(app).get('/api/actors/1').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(200);
            expect(ActorService.getActorById).toHaveBeenCalledWith('1');
            expect(response.body).toEqual(mockActorDTO);
        });

        it('debería devolver 404 si el actor no se encuentra', async () => {
            ActorService.getActorById.mockResolvedValue(null);
            const response = await request(app).get('/api/actors/999').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(404);
            expect(response.body).toEqual({ error: 'Actor no encontrado' });
        });

        it('debería manejar errores en el servidor', async () => {
            ActorService.getActorById.mockRejectedValue(new Error('Database error'));
            const response = await request(app).get('/api/actors/1').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ error: 'Database error' });
        });
    });

    describe('POST /api/actors', () => {
        const validActor = { first_name: 'John', last_name: 'Doe' };

        it('debería crear un actor con DTO aplicado', async () => {
            const mockActor = { id: 1, firstName: 'John', lastName: 'Doe' };
            ActorService.createActor.mockResolvedValue(mockActor);
            ActorDTO.mockImplementation((actor) => actor);

            const response = await request(app)
                .post('/api/actors')
                .set('Authorization', 'Bearer mockToken')
                .send(validActor);

            expect(response.status).toBe(201);
            expect(ActorService.createActor).toHaveBeenCalledWith(validActor);
            expect(response.body).toEqual(mockActor);
        });

        it('debería devolver 400 si faltan campos obligatorios', async () => {
            const response = await request(app)
                .post('/api/actors')
                .set('Authorization', 'Bearer mockToken')
                .send({ first_name: 'John' });

            expect(response.status).toBe(400);
            expect(ActorService.createActor).not.toHaveBeenCalled();
        });

        it('debería manejar errores en el servidor', async () => {
            ActorService.createActor.mockRejectedValue(new Error('Database error'));
            const response = await request(app)
                .post('/api/actors')
                .set('Authorization', 'Bearer mockToken')
                .send(validActor);

            expect(response.status).toBe(500);
            expect(response.body).toEqual({ error: 'Database error' });
        });
    });

    describe('PUT /api/actors/:id', () => {
        const validActor = { first_name: 'John', last_name: 'Updated' };

        it('debería actualizar un actor con DTO aplicado', async () => {
            const mockActor = { id: 1, firstName: 'John', lastName: 'Updated' };
            ActorService.updateActor.mockResolvedValue(mockActor);
            ActorDTO.mockImplementation((actor) => actor);

            const response = await request(app)
                .put('/api/actors/1')
                .set('Authorization', 'Bearer mockToken')
                .send(validActor);

            expect(response.status).toBe(200);
            expect(ActorService.updateActor).toHaveBeenCalledWith('1', validActor);
            expect(response.body).toEqual(mockActor);
        });

        it('debería devolver 404 si el actor no existe', async () => {
            ActorService.updateActor.mockResolvedValue(null);
            const response = await request(app)
                .put('/api/actors/999')
                .set('Authorization', 'Bearer mockToken')
                .send(validActor);

            expect(response.status).toBe(404);
            expect(response.body).toEqual({ error: 'Actor no encontrado' });
        });

        it('debería devolver 400 si faltan campos obligatorios', async () => {
            const response = await request(app)
                .put('/api/actors/1')
                .set('Authorization', 'Bearer mockToken')
                .send({});

            expect(response.status).toBe(400);
            expect(ActorService.updateActor).not.toHaveBeenCalled();
        });

        it('debería manejar errores en el servidor', async () => {
            ActorService.updateActor.mockRejectedValue(new Error('Database error'));
            const response = await request(app)
                .put('/api/actors/1')
                .set('Authorization', 'Bearer mockToken')
                .send(validActor);

            expect(response.status).toBe(500);
            expect(response.body).toEqual({ error: 'Database error' });
        });
    });

    describe('DELETE /api/actors/:id', () => {
        it('debería eliminar un actor', async () => {
            ActorService.deleteActor.mockResolvedValue(true);
            const response = await request(app).delete('/api/actors/1').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(204);
            expect(ActorService.deleteActor).toHaveBeenCalledWith('1');
        });

        it('debería devolver 404 si el actor no existe', async () => {
            ActorService.deleteActor.mockResolvedValue(false);
            const response = await request(app).delete('/api/actors/999').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(404);
            expect(response.body).toEqual({ error: 'Actor no encontrado' });
        });

        it('debería manejar errores en el servidor', async () => {
            ActorService.deleteActor.mockRejectedValue(new Error('Database error'));
            const response = await request(app).delete('/api/actors/1').set('Authorization', 'Bearer mockToken');
            expect(response.status).toBe(500);
            expect(response.body).toEqual({ error: 'Database error' });
        });
    });
});
