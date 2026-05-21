import 'reflect-metadata';
import {  ObjectLiteral } from 'typeorm';


import axios from 'axios';
import { EffectType } from '../dtos/CalculatedEffectDto';

export class CharacterService
{
    API_URL: string;
    constructor()
    {
        this.API_URL = 'http://characters:3003/characters/api/characters'
    }

    async getCharacter(authToken: string, id: number): Promise<ObjectLiteral> {
        console.log(`${this.API_URL}/${id}`)
        return (await axios.get(`${this.API_URL}/${id}/withskills`, {
            headers: {
              'Authorization': `${authToken}`
            }
        })).data
    }

    async getCharEffects(authToken: string, charId: number, type: EffectType): Promise<ObjectLiteral[]> {
        console.log(`${this.API_URL}/${charId}/effects/${type}`)
        return (await axios.get(`${this.API_URL}/${charId}/effects/${type}`, {
            headers: {
              'Authorization': `${authToken}`
            }
        })).data
    }
}