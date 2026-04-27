import 'reflect-metadata';
import { createExpressServer, useContainer as routingUseContainer } from 'routing-controllers';
import { Container } from 'typedi';
import { GraphController } from './controllers/GraphController';

routingUseContainer(Container);

const app = createExpressServer({
    routePrefix: "/mod/api",
    cors: true,
    controllers: [GraphController],
    defaults: {
        paramOptions: {
            required: true,
        },
    },
});


const PORT = 3005;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log('GraphStore is initialized and living in DI container');
});