import { ModifierBuilder } from "./builders/ModifierBuilder";
import { ModifierFunctionBuilder } from "./builders/ModifierFunctionBuilder";
import { StatBuilder } from "./builders/StatBuilder";
import { NodeInterface } from "./interfaces/NodeInterface";
import { Modifier } from "./nodes/Modifier";
import { ModifierFunction } from "./nodes/ModifierFunction";
import { Stat } from "./nodes/Stat";
import { parse } from 'mathjs';
import { EffectDto } from "../dtos/Effect"

export class Graphs {
    statsMap: Map<String, Stat> = new Map;

    // Потом сделать интерфейс для Nodes?
    nodes: NodeInterface[] = []

    // Что делаем с графом?
    // Первый обход - в очередь все у кого 0 родителей.
    // Отмечаем кого обошли (ориентир на stats), если есть не обхойденный, то
    // запускаем будто мы их поменяли на базовое значение, пока всех не поситим
    // Далее просто начинаем отвечать на запрос такой-то стат поменялся на такое-то значение
    // Или такой-то модификатор включили

    private addStatNode(key: string, value: number): Stat {
        const statBuilder = new StatBuilder()
        const stat = statBuilder
                .setName(key)
                .setValues(value)
                .build()

        this.nodes.push(stat)

        return stat
    }

    private addModifierNode(effect: EffectDto): Modifier {
        const modBuilder = new ModifierBuilder()
        const conditions: ModifierFunction[] = []
        const operations: ModifierFunction[] = []

        effect.conditions.forEach( (condition) => {
            const builder = new ModifierFunctionBuilder()
            
            const formula = parse(condition.value)

            const statValue = this.statsMap.get(condition.parameter)
            if (statValue !== undefined) {
                builder.setStat(statValue)
            }
            builder
                .setOperand(condition.operand)
                .setFormula(formula)


            switch (condition.type) {
                case "triggering":
                    conditions.push(builder.build());
                    break;
                case "effect":
                    operations.push(builder.build());
                    break;
            }
        })


        const modifier = modBuilder
                .setId(effect.id)
                .setTurnState(true) // кстати, надо тут добавить проброс активен ли эффект или нет сейчас для главного сервиса
                .setConditions(conditions)
                .setOperations(operations)
                .build()

        this.nodes.push(modifier)

        return modifier
    }

    private addToQueue(queue: QueueItem[], newItem: QueueItem) {
        const existingIndex = queue.findIndex(item => item.node === newItem.node);

        if (existingIndex !== -1) {
            queue.splice(existingIndex, 1);
        }

        queue.push(newItem);
    }

    public initlGraph(stats: Map<string, number>, effects: EffectDto[]): Boolean {
        stats.forEach((value, key) => {
            const stat = this.addStatNode(key, value)
            this.statsMap.set(key, stat)
        })

        effects.forEach((effect) => {
            const modifier = this.addModifierNode(effect)
            modifier.fillStat(this.statsMap)
        })

        // А тут первый проход и определение состояния изначального!
        // Вообще противная штука, ибо надо завести карту обойдённых графов
        // Затем сделать тоже, что и recalculateStats, но с логикой отметки обойдённых
        // А затем запускать 
        let visited = new Set<NodeInterface>()

        // Сначала для тех, у кого родители 0
        for (const node of this.nodes) {
            if (node.getCountParents() === 0 && !visited.has(node)) {
                const [allOk, nowVisited] = this.firstCalculateStats(node)

                if (!allOk) {
                    return false
                }

                visited =  new Set([...visited, ...nowVisited])
            }
        }

        // Два обхода, но должно быть стабильние и меньше лищних шагов внутри
        for (const node of this.nodes) {
            if (!visited.has(node)) {
                const [allOk, nowVisited] = this.firstCalculateStats(node)

                if (!allOk) {
                    return false
                }

                visited =  new Set([...visited, ...nowVisited])
            }
        }

        return true
    }

    // Тоже, что и recalculateStats но отмечает посещённые узлы
    private firstCalculateStats(rootNode: NodeInterface): [Boolean, Set<NodeInterface>] {
       
        const queue: QueueItem[] = [{ node: rootNode, path: new Map() }]
        var iterration = 0
        console.log("start")
        while (queue.length > 0 && iterration < 50000) {


            const { node, path } = queue.shift()!

            const [shouldContinue, pathEntry] = node.elevate(this.statsMap, path)

            if (shouldContinue === null) {
                console.log('cycle!', iterration)
                return [false, new Set()]
            } else if (!shouldContinue && iterration > 0) {
                continue
            }

            const newPath = new Map(path);
            if (pathEntry) {
                const [nodeKey, isActive] = pathEntry;
                newPath.set(nodeKey, isActive);
            }
            
            for (const neighbor of node.getNeighbors()) {
                const newNode = {
                    node: neighbor,
                    path: newPath
                }
                this.addToQueue(queue, newNode)
            }

            iterration += 1
        }
        
        if (iterration >= 50000) {
            console.log('cycle!', iterration)
            return [false, new Set()]
        }

        console.log("unstart", iterration)
        return [true, new Set()]
    }

    public recalculateStats(rootNode: NodeInterface): Boolean {
       
        const queue: QueueItem[] = [{ node: rootNode, path: new Map() }]
        var iterration = 0

        while (queue.length > 0 || iterration < 50000) {
            const { node, path } = queue.shift()!

            // Тут вот что: Стат не обновляет путь и возвращает true для продолжения только, если поменялся
            // А вот модификатор всегда хочет обновить очередь, но если найден цикл (т.е. стат после вычисления состояния поменялся и в пути он заканчивал цикл с другим) то он вернёт None
            // При этом стоит помнить, что модификатор в стат будет складывать стек команд как стату поменяться 
            const [shouldContinue, pathEntry] = node.elevate(this.statsMap, path)

            if (shouldContinue === null) {
                return false
            } else if (!shouldContinue && iterration > 0) {
                continue
            }

            const newPath = new Map(path);
            if (pathEntry) {
                const [nodeKey, isActive] = pathEntry;
                newPath.set(nodeKey, isActive);
            }
            
            for (const neighbor of node.getNeighbors()) {
                const newNode = {
                    node: neighbor,
                    path: newPath
                }
                this.addToQueue(queue, newNode)
            }

            iterration += 1
        }
        
        if (iterration >= 50000) {return false}

        return true
    }
}

interface QueueItem {
    node: NodeInterface;
    path: Map<NodeInterface, boolean>;
}