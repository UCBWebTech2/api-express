const path = require('path');
const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const fs = require('fs');

const routesPath = path.join(__dirname, '..', 'routes');
const routeFiles = fs
    .readdirSync(routesPath)
    .filter(file => file.endsWith('.js'))
    .map(file => path.join(routesPath, file));


const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API de Gestión de Películas - Sakila (PostgreSQL)',
            version: '1.0.0',
            description: 'Documentación de la API de películas',
        },
        servers: [
        {
           url: 'http://localhost:3000',
           description: 'Servidor local',
        },
        ],
    },
    apis: routeFiles, // Rutas donde están los endpoints
};

const swaggerSpec = swaggerJSDoc(options);
const swaggerDocs = (app) => {
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};

module.exports = swaggerDocs;
