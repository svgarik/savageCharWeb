import 'reflect-metadata';
import { Repository, ObjectLiteral, EntityTarget, DeepPartial, Not } from 'typeorm';


import axios from 'axios';
import { EffectType } from '../dtos/Effect';

export class CharacterService
{
    API_URL: string;
    constructor()
    {
        this.API_URL = 'http://characters:3003/characters/api/characters'
    }

    async getCharacter(authToken: string, id: number): Promise<ObjectLiteral> {
        console.log(`${this.API_URL}/${id}`)
        return (await axios.get(`${this.API_URL}/${id}`, {
            headers: {
              'Authorization': `Bearer ${authToken}`
            }
        })).data
    }

    async getCharEffects(authToken: string, charId: number, type: EffectType): Promise<ObjectLiteral[]> {
        console.log(`${this.API_URL}/${charId}/effects/${type}`)
        return (await axios.get(`${this.API_URL}/${charId}/effects/${type}`, {
            headers: {
              'Authorization': `Bearer ${authToken}`
            }
        })).data
    }
}