import 'reflect-metadata';
import {
    Param,
    Body,
    Get,
    Post,
    Patch,
    Controller,
    Delete,
    HttpCode,
    UseBefore,
    Req
} from 'routing-controllers';


import { IMessageService } from '../services/interfaces/IMessageService';
import { MessageService } from '../services/MessageService';
import authMiddleware, { RequestWithUserId } from '../middlewares/auth';
import { CreateMessageDto } from '../dtos/createMessageDto';
import { IRollService } from '../services/interfaces/IRollService';
import { RollService } from '../services/RollService';
import { CreateRollDto } from '../dtos/createRollDto';


@Controller('/rolls')
export class RollController{

    _service: IRollService

    constructor()
    {
        this._service = new RollService()
    }

    @UseBefore(authMiddleware)
    @Post("/create")
    @HttpCode(201)
    async createMessage(@Req() request: RequestWithUserId, @Body() message: CreateRollDto)
    {
        return await this._service.post(request.userId, message, request.token)
    }

    @UseBefore(authMiddleware)
    @Get("/")
    async getAllMessage()
    {
        return await this._service.getAll()
    }

    @UseBefore(authMiddleware)
    @Get("/:charId/:limit")
    async getAllByCharId(@Param('charId') charId: number, @Param('limit') limit: number)
    {
        return await this._service.getAllByCharId(charId, limit)
    }
}
