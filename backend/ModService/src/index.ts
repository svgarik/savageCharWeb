import 'reflect-metadata';
import express from "express"
import { useExpressServer } from 'routing-controllers';
import cors from 'cors';

let app = express()
app.use(express.json())
app.use(cors());

const options = {
    routePrefix: "/mod/api",
    controllers: [
        __dirname + "/controllers/*.ts"
    ],
    validation: true,
    classTransformer: true,
    defaultErrorHandler: true,
};

app = useExpressServer(app, options)




const PORT = 3005;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log('GraphStore is initialized and living in DI container');
});