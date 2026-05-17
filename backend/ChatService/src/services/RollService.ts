import 'reflect-metadata';
import { Repository, ObjectLiteral, DeepPartial } from 'typeorm';

import dataSource from '../config/data-source';
import { Message } from '../models/Message';
import { IMessageService } from './interfaces/IMessageService';
import { ChatEventType, ChatHistory } from '../models/ChatHistory';
import { CreateChatHistoryDto } from '../dtos/createChatHistoryDto';
import { HttpError } from 'routing-controllers';
import { CreateMessageDto } from '../dtos/createMessageDto';
import { UserService } from './UserService';
import { IRollService } from './interfaces/IRollService';
import { Roll } from '../models/Roll';
import { CreateRollDto } from '../dtos/createRollDto';

export class RollService implements IRollService {

    _repository: Repository<ObjectLiteral>
    _chatHistoryRepository: Repository<ObjectLiteral>
    _userService: UserService
    constructor()
    {
        this._repository = dataSource.getRepository(Roll)
        this._chatHistoryRepository = dataSource.getRepository(ChatHistory)
        this._userService = new UserService()
    }

    async post(autherId: number, dto: CreateRollDto, authToken: string): Promise<ObjectLiteral> {
        const userIs = await this._userService.getUser(authToken, autherId)
        console.log(userIs)
        if (userIs != 200) {
            throw new HttpError(userIs);
        }

        const createdRoll = this._repository.create({
            diceResult: dto.diceResult,
            WildDiceResult: dto.WildDiceResult,
            ability: dto.ability,
            authorId: dto.authorId,
            characterId: dto.characterId
        });
        const savedRoll = await this._repository.save(createdRoll);

        const chatHistoryEntry = this._chatHistoryRepository.create({
            eventType: ChatEventType.ROLL,
            roll: savedRoll
        });

        return await this._chatHistoryRepository.save(chatHistoryEntry);

    }

    async getAll(): Promise<ChatHistory[]> {
        return await this._chatHistoryRepository.find({
            where: {
                eventType: ChatEventType.ROLL
            },
            relations: {
                roll: true
            },
            order: {
                createDate: 'ASC'
            }
        }) as ChatHistory[];
    }

    async getAllByCharId(charId: number, limit: number): Promise<ChatHistory[]> {
        return await this._chatHistoryRepository.find({
            where: {
                eventType: ChatEventType.ROLL,
                roll: {
                    characterId: charId
                }
            },
            relations: {
                roll: true
            },
            order: {
                createDate: 'DESC'
            },
            take: limit
        }) as ChatHistory[];
    }

}