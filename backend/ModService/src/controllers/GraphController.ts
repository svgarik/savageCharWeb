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
import { GraphService } from '../services/GraphService'; // Путь к вашему сервису
import { CalculateUpdateDto } from '../dtos/CalculateUpdateDto';
import { diContainer } from '../di/DiСontainer';

@Controller('/graphs')
export class GraphController {

    graphService: GraphService
    constructor() {
        this.graphService = new GraphService(diContainer.graphStore)
    }

    /**
     * Инициализация графа для персонажа
     * POST /graphs/1/create
     */
    @Post('/:charId/create')
    async create(@Req() request: Request, @Param('charId') charId: number) {
        const authToken = request.headers['authorization'] as string;
        
        const calculatedStats = await this.graphService.createGraph(authToken, charId);

        return {
            charId,
            stats: calculatedStats
        };
    }

    /**
     * Пересчет графа при изменении узла
     * PATCH /graphs/1/calculate/some-node-id
     */
    @Patch('/:charId/calculate')
    async calculate(
        @Req() request: Request,
        @Param('charId') charId: number,
        @Body() updateDto: CalculateUpdateDto
    ) {
        console.log(this.graphService)
        const authToken = request.headers['authorization'] as string;

        const calculatedStats = await this.graphService.calculateGraph(
            authToken, 
            charId, 
            updateDto.changer,
            updateDto.value
        );

        return {
            charId,
            stats: calculatedStats
        };
    }
}