import { MathNode, } from "mathjs"
import { Stat } from "./Stat"

export class ModifierFunction {
    stat: Stat = new Stat()
    operand: String = ''
    formula: MathNode | undefined

    /**
     * name
     */
    public evaluateFormula(node: any, stats: Map<String, Stat>): number {

        switch (node.type) {

            case 'OperatorNode':
                const args = node.args.map((arg: any) => this.evaluateFormula(arg, stats)) as number[];
                
                switch (node.op) {
                    case '+': return args.reduce((a, b) => a + b);
                    case '-': return args.reduce((a, b) => a - b);
                    case '*': return args.reduce((a, b) => a * b);
                    case '/': return Math.floor(args[0] / args[1]);
                    default: throw new Error(`Неизвестная операция: ${node.op}`);
                }

            case 'ConstantNode':
                return node.value;

            case "AccessorNode":
                if (node.object.isSymbolNode && node.object.name === 'scope')
                {
                    const val = stats.get(node.index.dimensions[0].value)
                    if (val === undefined) {
                        console.warn(`Стат ${node.name} не найден, используем 0`);
                        return 0;
                    }
                    return val.value as number;
                }
                throw new Error(`Неизвестный Accessor: ${node.object.name}`);

            case 'SymbolNode':
                const val = stats.get(node.name);
                if (val === undefined) {
                    console.warn(`Стат ${node.name} не найден, используем 0`);
                    return 0;
                }
                return val.value as number;

            case 'ParenthesisNode':
                return this.evaluateFormula(node.content, stats)

            default:
                return 0;
        }
    }
}