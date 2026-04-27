import {
    Param,
    Patch,
    Controller,
    Req,
    Get,
    Post,
    Body,
    Authorized // Если вы используете встроенную проверку ролей
} from 'routing-controllers';
import { Request } from 'express';
import { Service } from 'typedi';
import { GraphService } from '../services/GraphService'; // Путь к вашему сервису

@Service()
@Controller('/graphs')
export class GraphController {
    // Внедряем сервис через конструктор (предполагается использование typedi)
    constructor(private graphService: GraphService) {}

    /**
     * Инициализация графа для персонажа
     * POST /graphs/1/create
     */
    @Post('/:charId/create')
    async create(@Req() request: Request, @Param('charId') charId: number) {
        const authToken = request.headers['authorization'] as string;
        
        await this.graphService.createGraph(authToken, charId);
        
        return { message: 'Graph created and stored successfully', charId };
    }

    /**
     * Пересчет графа при изменении узла
     * PATCH /graphs/1/calculate/some-node-id
     */
    @Patch('/:charId/calculate/:changer')
    async calculate(
        @Req() request: Request,
        @Param('charId') charId: number,
        @Param('changer') changer: string 
    ) {
        const authToken = request.headers['authorization'] as string;

        const changerValue = isNaN(Number(changer)) ? changer : Number(changer);

        const calculatedStats = await this.graphService.calculateGraph(
            authToken, 
            charId, 
            changerValue
        );

        return {
            charId,
            stats: calculatedStats
        };
    }
}